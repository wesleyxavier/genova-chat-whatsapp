use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Channel {
    Web,
    WhatsApp,
}

impl Channel {
    pub fn as_str(self) -> &'static str {
        match self {
            Channel::Web => "web",
            Channel::WhatsApp => "whatsapp",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub enum Locale {
    #[default]
    #[serde(rename = "pt-BR")]
    PtBr,
    #[serde(rename = "en-US")]
    EnUs,
    #[serde(rename = "es-ES")]
    EsEs,
}

impl Locale {
    pub fn parse_lossy(raw: Option<&str>) -> Self {
        match raw.map(|s| s.trim().to_ascii_lowercase()).as_deref() {
            Some("en") | Some("en-us") | Some("en_us") => Locale::EnUs,
            Some("es") | Some("es-es") | Some("es_es") => Locale::EsEs,
            _ => Locale::PtBr,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Locale::PtBr => "pt-BR",
            Locale::EnUs => "en-US",
            Locale::EsEs => "es-ES",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct IncomingMessage {
    pub session_id: String,
    pub channel: Channel,
    pub text: String,
    pub action_id: Option<String>,
    pub locale: Locale,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ReplySource {
    Menu,
    Faq,
    Ai,
    Handoff,
    Fallback,
}

impl ReplySource {
    pub fn as_str(self) -> &'static str {
        match self {
            ReplySource::Menu => "menu",
            ReplySource::Faq => "faq",
            ReplySource::Ai => "ai",
            ReplySource::Handoff => "handoff",
            ReplySource::Fallback => "fallback",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuickReplyOption {
    pub id: String,
    pub label: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContactCard {
    pub name: String,
    pub phone: String,
    pub wa_url: String,
    pub description: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum ReplyBlock {
    Text {
        text: String,
    },
    QuickReplies {
        prompt: String,
        options: Vec<QuickReplyOption>,
    },
    ContactCard {
        name: String,
        phone: String,
        #[serde(rename = "waUrl")]
        wa_url: String,
        description: String,
    },
}

impl ReplyBlock {
    pub fn text(value: impl Into<String>) -> Self {
        Self::Text { text: value.into() }
    }

    pub fn quick_replies(prompt: impl Into<String>, options: Vec<QuickReplyOption>) -> Self {
        Self::QuickReplies {
            prompt: prompt.into(),
            options,
        }
    }

    pub fn contact_card(card: ContactCard) -> Self {
        Self::ContactCard {
            name: card.name,
            phone: card.phone,
            wa_url: card.wa_url,
            description: card.description,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BotReply {
    pub session_id: String,
    pub source: ReplySource,
    pub next_state: String,
    pub messages: Vec<ReplyBlock>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SessionState {
    pub session_id: String,
    pub channel: Channel,
    pub current_state: String,
    pub locale: Locale,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BotEvent {
    pub id: uuid::Uuid,
    pub channel: Channel,
    pub session_key: String,
    pub source: ReplySource,
    pub next_state: String,
    pub locale: Locale,
    pub created_at: DateTime<Utc>,
}
