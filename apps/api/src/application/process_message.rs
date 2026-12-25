use std::sync::Arc;
use std::time::Duration;

use chrono::Utc;
use uuid::Uuid;

use crate::application::messages::{
    ai_unavailable_text, back_to_menu_label, build_wa_url, fallback_text, follow_up_prompt,
    handoff_description, handoff_intro, handoff_label, handoff_unavailable, menu_prompt,
    normalize_text, sanitize_phone_digits, unsupported_media_text, welcome_text,
};
use crate::domain::bot::{
    BotEvent, BotReply, Channel, ContactCard, IncomingMessage, Locale, QuickReplyOption,
    ReplyBlock, ReplySource, SessionState,
};
use crate::domain::church::{ChurchProfile, FaqEntry, MenuNode};
use crate::domain::ports::{AiResponderPort, KnowledgeRepository, PortError, SessionStore};

const AI_TIMEOUT_SECS: u64 = 6;
const STATE_ROOT_MENU: &str = "root_menu";
const STATE_HANDOFF: &str = "handoff";

#[derive(Clone)]
pub struct ProcessMessageUseCase {
    knowledge: Arc<dyn KnowledgeRepository>,
    sessions: Arc<dyn SessionStore>,
    ai_responder: Arc<dyn AiResponderPort>,
    secretary_whatsapp_number: String,
    ai_fallback_enabled: bool,
}

impl ProcessMessageUseCase {
    pub fn new(
        knowledge: Arc<dyn KnowledgeRepository>,
        sessions: Arc<dyn SessionStore>,
        ai_responder: Arc<dyn AiResponderPort>,
        secretary_whatsapp_number: String,
        ai_fallback_enabled: bool,
    ) -> Self {
        Self {
            knowledge,
            sessions,
            ai_responder,
            secretary_whatsapp_number,
            ai_fallback_enabled,
        }
    }

    pub async fn build_welcome(
        &self,
        session_id: String,
        channel: Channel,
        locale: Locale,
    ) -> Result<BotReply, PortError> {
        let church = self.knowledge.get_church_profile().await?;
        let nodes = self.knowledge.list_menu_nodes().await?;

        let reply = BotReply {
            session_id: session_id.clone(),
            source: ReplySource::Menu,
            next_state: STATE_ROOT_MENU.to_string(),
            messages: vec![
                ReplyBlock::text(welcome_text(&church.name, locale)),
                ReplyBlock::quick_replies(menu_prompt(locale), build_menu_options(&nodes, locale)),
            ],
        };

        self.persist_state_and_event(&session_id, channel, locale, reply.source, &reply.next_state)
            .await;

        Ok(reply)
    }

    pub async fn build_unsupported_media_reply(
        &self,
        session_id: String,
        channel: Channel,
        locale: Locale,
    ) -> Result<BotReply, PortError> {
        let nodes = self.knowledge.list_menu_nodes().await?;
        let reply = BotReply {
            session_id: session_id.clone(),
            source: ReplySource::Fallback,
            next_state: STATE_ROOT_MENU.to_string(),
            messages: vec![
                ReplyBlock::text(unsupported_media_text(locale)),
                ReplyBlock::quick_replies(menu_prompt(locale), build_menu_options(&nodes, locale)),
            ],
        };

        self.persist_state_and_event(&session_id, channel, locale, reply.source, &reply.next_state)
            .await;

        Ok(reply)
    }

    pub async fn execute(&self, msg: IncomingMessage) -> Result<BotReply, PortError> {
        let church = self.knowledge.get_church_profile().await?;
        let nodes = self.knowledge.list_menu_nodes().await?;
        let faqs = self.knowledge.list_faq_entries().await?;

        let normalized_text = normalize_text(&msg.text);
        let normalized_action = msg
            .action_id
            .as_deref()
            .map(normalize_text)
            .filter(|s| !s.is_empty());

        // 0. Global reset commands
        if is_reset_command(&normalized_text, normalized_action.as_deref()) {
            let reply = BotReply {
                session_id: msg.session_id.clone(),
                source: ReplySource::Menu,
                next_state: STATE_ROOT_MENU.to_string(),
                messages: vec![
                    ReplyBlock::text(welcome_text(&church.name, msg.locale)),
                    ReplyBlock::quick_replies(
                        menu_prompt(msg.locale),
                        build_menu_options(&nodes, msg.locale),
                    ),
                ],
            };
            self.persist_state_and_event(
                &msg.session_id,
                msg.channel,
                msg.locale,
                reply.source,
                &reply.next_state,
            )
            .await;
            return Ok(reply);
        }

        // Layer 1: Deterministic Menu match (action_id, numeric option 1..N, or label match)
        if let Some(node) = match_menu_node(&nodes, &normalized_text, normalized_action.as_deref()) {
            let reply = if node.is_handoff {
                self.build_handoff_reply(&msg.session_id, &church, &nodes, msg.locale)
            } else {
                BotReply {
                    session_id: msg.session_id.clone(),
                    source: ReplySource::Menu,
                    next_state: node.id.clone(),
                    messages: vec![
                        ReplyBlock::text(node.response_for(msg.locale)),
                        ReplyBlock::quick_replies(
                            follow_up_prompt(msg.locale),
                            build_follow_up_options(msg.locale),
                        ),
                    ],
                }
            };
            self.persist_state_and_event(
                &msg.session_id,
                msg.channel,
                msg.locale,
                reply.source,
                &reply.next_state,
            )
            .await;
            return Ok(reply);
        }

        // Layer 2: Direct Handoff trigger
        if is_handoff_trigger(&normalized_text, normalized_action.as_deref()) {
            let reply = self.build_handoff_reply(&msg.session_id, &church, &nodes, msg.locale);
            self.persist_state_and_event(
                &msg.session_id,
                msg.channel,
                msg.locale,
                reply.source,
                &reply.next_state,
            )
            .await;
            return Ok(reply);
        }

        // Layer 3: FAQ keyword / full-text search (no LLM call)
        if let Some(faq) = match_faq(&faqs, &normalized_text) {
            let reply = BotReply {
                session_id: msg.session_id.clone(),
                source: ReplySource::Faq,
                next_state: faq.id.clone(),
                messages: vec![
                    ReplyBlock::text(faq.answer_for(msg.locale)),
                    ReplyBlock::quick_replies(
                        follow_up_prompt(msg.locale),
                        build_follow_up_options(msg.locale),
                    ),
                ],
            };
            self.persist_state_and_event(
                &msg.session_id,
                msg.channel,
                msg.locale,
                reply.source,
                &reply.next_state,
            )
            .await;
            return Ok(reply);
        }

        // Layer 4: AI Fallback (disabled or timeout/error degrades gracefully)
        let reply = if self.ai_fallback_enabled {
            let ai_call = tokio::time::timeout(
                Duration::from_secs(AI_TIMEOUT_SECS),
                self.ai_responder
                    .generate_reply(&msg.text, msg.locale, &church, &faqs),
            )
            .await;

            match ai_call {
                Ok(Ok(Some(answer))) if !answer.trim().is_empty() => BotReply {
                    session_id: msg.session_id.clone(),
                    source: ReplySource::Ai,
                    next_state: STATE_ROOT_MENU.to_string(),
                    messages: vec![
                        ReplyBlock::text(answer),
                        ReplyBlock::quick_replies(
                            follow_up_prompt(msg.locale),
                            build_follow_up_options(msg.locale),
                        ),
                    ],
                },
                Ok(Ok(_)) => BotReply {
                    session_id: msg.session_id.clone(),
                    source: ReplySource::Fallback,
                    next_state: STATE_ROOT_MENU.to_string(),
                    messages: vec![
                        ReplyBlock::text(fallback_text(msg.locale)),
                        ReplyBlock::quick_replies(
                            menu_prompt(msg.locale),
                            build_menu_options(&nodes, msg.locale),
                        ),
                    ],
                },
                Ok(Err(err)) => {
                    tracing::warn!(error = %err, "ai_responder failed; falling back to menu");
                    BotReply {
                        session_id: msg.session_id.clone(),
                        source: ReplySource::Fallback,
                        next_state: STATE_ROOT_MENU.to_string(),
                        messages: vec![
                            ReplyBlock::text(ai_unavailable_text(msg.locale)),
                            ReplyBlock::quick_replies(
                                menu_prompt(msg.locale),
                                build_menu_options(&nodes, msg.locale),
                            ),
                        ],
                    }
                }
                Err(_) => {
                    tracing::warn!(timeout_secs = AI_TIMEOUT_SECS, "ai_responder timed out; falling back to menu");
                    BotReply {
                        session_id: msg.session_id.clone(),
                        source: ReplySource::Fallback,
                        next_state: STATE_ROOT_MENU.to_string(),
                        messages: vec![
                            ReplyBlock::text(ai_unavailable_text(msg.locale)),
                            ReplyBlock::quick_replies(
                                menu_prompt(msg.locale),
                                build_menu_options(&nodes, msg.locale),
                            ),
                        ],
                    }
                }
            }
        } else {
            BotReply {
                session_id: msg.session_id.clone(),
                source: ReplySource::Fallback,
                next_state: STATE_ROOT_MENU.to_string(),
                messages: vec![
                    ReplyBlock::text(fallback_text(msg.locale)),
                    ReplyBlock::quick_replies(
                        menu_prompt(msg.locale),
                        build_menu_options(&nodes, msg.locale),
                    ),
                ],
            }
        };

        self.persist_state_and_event(
            &msg.session_id,
            msg.channel,
            msg.locale,
            reply.source,
            &reply.next_state,
        )
        .await;

        Ok(reply)
    }

    fn build_handoff_reply(
        &self,
        session_id: &str,
        church: &ChurchProfile,
        nodes: &[MenuNode],
        locale: Locale,
    ) -> BotReply {
        let configured_phone = if !self.secretary_whatsapp_number.trim().is_empty() {
            self.secretary_whatsapp_number.trim()
        } else {
            church.secretary.phone.trim()
        };

        let digits = sanitize_phone_digits(configured_phone);
        if digits.is_empty() {
            return BotReply {
                session_id: session_id.to_string(),
                source: ReplySource::Handoff,
                next_state: STATE_HANDOFF.to_string(),
                messages: vec![
                    ReplyBlock::text(handoff_unavailable(locale)),
                    ReplyBlock::quick_replies(
                        follow_up_prompt(locale),
                        vec![QuickReplyOption {
                            id: "menu".to_string(),
                            label: back_to_menu_label(locale).to_string(),
                        }],
                    ),
                ],
            };
        }

        let card = ContactCard {
            name: church.secretary.name.clone(),
            phone: configured_phone.to_string(),
            wa_url: build_wa_url(&digits),
            description: handoff_description(locale).to_string(),
        };

        BotReply {
            session_id: session_id.to_string(),
            source: ReplySource::Handoff,
            next_state: STATE_HANDOFF.to_string(),
            messages: vec![
                ReplyBlock::text(handoff_intro(locale)),
                ReplyBlock::contact_card(card),
                ReplyBlock::quick_replies(
                    follow_up_prompt(locale),
                    build_menu_options(nodes, locale)
                        .into_iter()
                        .take(1)
                        .chain(std::iter::once(QuickReplyOption {
                            id: "menu".to_string(),
                            label: back_to_menu_label(locale).to_string(),
                        }))
                        .collect(),
                ),
            ],
        }
    }

    async fn persist_state_and_event(
        &self,
        session_id: &str,
        channel: Channel,
        locale: Locale,
        source: ReplySource,
        next_state: &str,
    ) {
        let now = Utc::now();
        let state = SessionState {
            session_id: session_id.to_string(),
            channel,
            current_state: next_state.to_string(),
            locale,
            updated_at: now,
        };
        if let Err(err) = self.sessions.save_session(&state).await {
            tracing::warn!(error = %err, "failed to persist session state");
        }

        let event = BotEvent {
            id: Uuid::new_v4(),
            channel,
            session_key: session_id.to_string(),
            source,
            next_state: next_state.to_string(),
            locale,
            created_at: now,
        };
        if let Err(err) = self.knowledge.record_bot_event(&event).await {
            tracing::warn!(error = %err, "failed to record bot event");
        }
    }
}

fn is_reset_command(text: &str, action_id: Option<&str>) -> bool {
    const COMMANDS: &[&str] = &["menu", "inicio", "0", "ajuda", "help", "start"];
    if let Some(action) = action_id {
        if COMMANDS.contains(&action) {
            return true;
        }
    }
    COMMANDS.contains(&text)
}

fn is_handoff_trigger(text: &str, action_id: Option<&str>) -> bool {
    if action_id == Some("handoff") {
        return true;
    }
    const TRIGGERS: &[&str] = &[
        "handoff",
        "secretaria",
        "pastor",
        "atendente",
        "humano",
        "falar com pessoa",
        "falar com alguem",
        "talk to human",
        "hablar con humano",
    ];
    TRIGGERS.iter().any(|trigger| text.contains(trigger))
}

fn match_menu_node<'a>(
    nodes: &'a [MenuNode],
    normalized_text: &str,
    normalized_action: Option<&str>,
) -> Option<&'a MenuNode> {
    if let Some(action) = normalized_action {
        if let Some(node) = nodes.iter().find(|n| normalize_text(&n.id) == action) {
            return Some(node);
        }
    }

    if let Ok(num) = normalized_text.parse::<u8>() {
        if let Some(node) = nodes.iter().find(|n| n.option_number == Some(num)) {
            return Some(node);
        }
    }

    if !normalized_text.is_empty() {
        if let Some(node) = nodes.iter().find(|n| {
            normalize_text(&n.label_pt_br) == normalized_text
                || normalize_text(&n.label_en_us) == normalized_text
                || normalize_text(&n.label_es_es) == normalized_text
                || normalize_text(&n.id) == normalized_text
        }) {
            return Some(node);
        }
    }

    None
}

fn match_faq<'a>(faqs: &'a [FaqEntry], normalized_text: &str) -> Option<&'a FaqEntry> {
    if normalized_text.is_empty() {
        return None;
    }

    let mut best: Option<(&FaqEntry, usize)> = None;
    for entry in faqs {
        let mut score = 0usize;
        for kw in &entry.keywords {
            let norm_kw = normalize_text(kw);
            if !norm_kw.is_empty() && normalized_text.contains(&norm_kw) {
                score += 1;
            }
        }
        if score == 0 {
            let norm_q = normalize_text(&entry.question_pt_br);
            if norm_q == normalized_text {
                score = 2;
            }
        }
        if score > 0 {
            match best {
                Some((_, best_score)) if score <= best_score => {}
                _ => best = Some((entry, score)),
            }
        }
    }

    best.map(|(entry, _)| entry)
}

fn build_menu_options(nodes: &[MenuNode], locale: Locale) -> Vec<QuickReplyOption> {
    nodes
        .iter()
        .map(|node| QuickReplyOption {
            id: node.id.clone(),
            label: match node.option_number {
                Some(n) => format!("{n}. {}", node.label_for(locale)),
                None => node.label_for(locale).to_string(),
            },
        })
        .collect()
}

fn build_follow_up_options(locale: Locale) -> Vec<QuickReplyOption> {
    vec![
        QuickReplyOption {
            id: "menu".to_string(),
            label: back_to_menu_label(locale).to_string(),
        },
        QuickReplyOption {
            id: "handoff".to_string(),
            label: handoff_label(locale).to_string(),
        },
    ]
}
