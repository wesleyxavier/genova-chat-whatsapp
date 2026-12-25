use std::sync::Arc;

use serde::Deserialize;

use crate::application::process_message::ProcessMessageUseCase;
use crate::domain::bot::{Channel, IncomingMessage, Locale};
use crate::domain::ports::{IdempotencyStore, PortError, WhatsAppGateway};

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookPayload {
    #[serde(default)]
    pub entry: Vec<WebhookEntry>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookEntry {
    #[serde(default)]
    pub changes: Vec<WebhookChange>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookChange {
    pub value: Option<WebhookValue>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookValue {
    #[serde(default)]
    pub messages: Vec<WebhookMessage>,
    #[serde(default)]
    pub statuses: Vec<serde_json::Value>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookMessage {
    pub id: String,
    pub from: String,
    #[serde(rename = "type")]
    pub message_type: String,
    pub text: Option<WebhookText>,
    pub interactive: Option<WebhookInteractive>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookText {
    pub body: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookInteractive {
    pub button_reply: Option<WebhookReplyRef>,
    pub list_reply: Option<WebhookReplyRef>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WebhookReplyRef {
    pub id: String,
    pub title: String,
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct WebhookOutcome {
    pub processed: usize,
    pub duplicates: usize,
    pub ignored_statuses: usize,
    pub unsupported_media: usize,
}

#[derive(Clone)]
pub struct HandleWhatsAppWebhookUseCase {
    process_message: ProcessMessageUseCase,
    idempotency: Arc<dyn IdempotencyStore>,
    gateway: Arc<dyn WhatsAppGateway>,
}

impl HandleWhatsAppWebhookUseCase {
    pub fn new(
        process_message: ProcessMessageUseCase,
        idempotency: Arc<dyn IdempotencyStore>,
        gateway: Arc<dyn WhatsAppGateway>,
    ) -> Self {
        Self {
            process_message,
            idempotency,
            gateway,
        }
    }

    pub async fn execute(&self, payload: WebhookPayload) -> Result<WebhookOutcome, PortError> {
        let mut outcome = WebhookOutcome::default();

        for entry in payload.entry {
            for change in entry.changes {
                let Some(value) = change.value else {
                    continue;
                };

                if value.messages.is_empty() && !value.statuses.is_empty() {
                    outcome.ignored_statuses += value.statuses.len();
                    continue;
                }

                for msg in value.messages {
                    let claimed = self.idempotency.claim_message_id(&msg.id).await?;
                    if !claimed {
                        outcome.duplicates += 1;
                        continue;
                    }

                    let session_id = format!("wa:{}", msg.from);
                    let reply = match msg.message_type.as_str() {
                        "text" => {
                            let body = msg.text.map(|t| t.body).unwrap_or_default();
                            self.process_message
                                .execute(IncomingMessage {
                                    session_id,
                                    channel: Channel::WhatsApp,
                                    text: body,
                                    action_id: None,
                                    locale: Locale::PtBr,
                                })
                                .await?
                        }
                        "interactive" => {
                            let (action_id, label) = msg
                                .interactive
                                .and_then(|i| i.button_reply.or(i.list_reply))
                                .map(|r| (Some(r.id), r.title))
                                .unwrap_or((None, String::new()));
                            self.process_message
                                .execute(IncomingMessage {
                                    session_id,
                                    channel: Channel::WhatsApp,
                                    text: label,
                                    action_id,
                                    locale: Locale::PtBr,
                                })
                                .await?
                        }
                        _ => {
                            outcome.unsupported_media += 1;
                            self.process_message
                                .build_unsupported_media_reply(
                                    session_id,
                                    Channel::WhatsApp,
                                    Locale::PtBr,
                                )
                                .await?
                        }
                    };

                    self.gateway.send_reply(&msg.from, &reply).await?;
                    outcome.processed += 1;
                }
            }
        }

        Ok(outcome)
    }
}
