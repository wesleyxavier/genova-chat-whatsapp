use async_trait::async_trait;

use crate::domain::bot::Locale;
use crate::domain::church::{ChurchProfile, FaqEntry};
use crate::domain::ports::{AiResponderPort, PortError};

#[derive(Clone, Default)]
pub struct NoopAiResponder;

#[async_trait]
impl AiResponderPort for NoopAiResponder {
    async fn generate_reply(
        &self,
        _question: &str,
        _locale: Locale,
        _church: &ChurchProfile,
        _faq_context: &[FaqEntry],
    ) -> Result<Option<String>, PortError> {
        Ok(None)
    }
}
