use async_trait::async_trait;
use thiserror::Error;

use crate::domain::bot::{BotEvent, BotReply, Locale, SessionState};
use crate::domain::church::{ChurchProfile, FaqEntry, MenuNode};

#[derive(Debug, Error)]
pub enum PortError {
    #[error("storage error: {0}")]
    Storage(String),
    #[error("external gateway error: {0}")]
    External(String),
    #[error("timeout")]
    Timeout,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RateLimitDecision {
    pub allowed: bool,
    pub retry_after_secs: u64,
}

#[async_trait]
pub trait KnowledgeRepository: Send + Sync {
    async fn get_church_profile(&self) -> Result<ChurchProfile, PortError>;
    async fn list_menu_nodes(&self) -> Result<Vec<MenuNode>, PortError>;
    async fn list_faq_entries(&self) -> Result<Vec<FaqEntry>, PortError>;
    async fn record_bot_event(&self, event: &BotEvent) -> Result<(), PortError>;
}

#[async_trait]
pub trait SessionStore: Send + Sync {
    async fn get_session(&self, session_id: &str) -> Result<Option<SessionState>, PortError>;
    async fn save_session(&self, state: &SessionState) -> Result<(), PortError>;
}

#[async_trait]
pub trait IdempotencyStore: Send + Sync {
    /// Returns `Ok(true)` if the message ID was newly claimed, or `Ok(false)` if it was already processed.
    async fn claim_message_id(&self, message_id: &str) -> Result<bool, PortError>;
}

#[async_trait]
pub trait RateLimiter: Send + Sync {
    async fn check_and_increment(&self, key: &str, max_per_minute: u32) -> Result<RateLimitDecision, PortError>;
}

#[async_trait]
pub trait WhatsAppGateway: Send + Sync {
    async fn send_reply(&self, recipient: &str, reply: &BotReply) -> Result<(), PortError>;
}

#[async_trait]
pub trait AiResponderPort: Send + Sync {
    async fn generate_reply(
        &self,
        question: &str,
        locale: Locale,
        church: &ChurchProfile,
        faq_context: &[FaqEntry],
    ) -> Result<Option<String>, PortError>;
}
