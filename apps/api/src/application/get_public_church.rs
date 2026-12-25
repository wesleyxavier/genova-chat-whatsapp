use std::sync::Arc;

use crate::application::messages::{build_wa_url, sanitize_phone_digits};
use crate::domain::church::ChurchProfile;
use crate::domain::ports::{KnowledgeRepository, PortError};

#[derive(Clone)]
pub struct GetPublicChurchUseCase {
    knowledge: Arc<dyn KnowledgeRepository>,
    secretary_whatsapp_number: String,
}

impl GetPublicChurchUseCase {
    pub fn new(
        knowledge: Arc<dyn KnowledgeRepository>,
        secretary_whatsapp_number: String,
    ) -> Self {
        Self {
            knowledge,
            secretary_whatsapp_number,
        }
    }

    pub async fn execute(&self) -> Result<ChurchProfile, PortError> {
        let mut profile = self.knowledge.get_church_profile().await?;
        let override_phone = self.secretary_whatsapp_number.trim();
        if !override_phone.is_empty() {
            let digits = sanitize_phone_digits(override_phone);
            if !digits.is_empty() {
                profile.secretary.phone = override_phone.to_string();
                profile.secretary.wa_url = build_wa_url(&digits);
            }
        }
        Ok(profile)
    }
}
