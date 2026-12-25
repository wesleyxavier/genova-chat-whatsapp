use serde::{Deserialize, Serialize};

use crate::domain::bot::Locale;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AddressInfo {
    pub street: String,
    pub city: String,
    pub maps_url: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ServiceSchedule {
    pub id: String,
    pub day: String,
    pub time: String,
    pub title: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Announcement {
    pub id: String,
    pub title: String,
    pub body: String,
    pub date: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SecretaryContact {
    pub name: String,
    pub phone: String,
    pub wa_url: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct SocialLinks {
    pub facebook_url: String,
    pub instagram_url: String,
    pub youtube_url: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChurchProfile {
    pub name: String,
    pub tagline: String,
    pub address: AddressInfo,
    pub schedules: Vec<ServiceSchedule>,
    pub announcements: Vec<Announcement>,
    pub whatsapp_bot_url: String,
    pub secretary: SecretaryContact,
    pub social_links: SocialLinks,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MenuNode {
    pub id: String,
    pub option_number: Option<u8>,
    pub label_pt_br: String,
    pub label_en_us: String,
    pub label_es_es: String,
    pub response_pt_br: String,
    pub response_en_us: String,
    pub response_es_es: String,
    pub sort_order: i16,
    pub is_handoff: bool,
}

impl MenuNode {
    pub fn label_for(&self, locale: Locale) -> &str {
        match locale {
            Locale::PtBr => &self.label_pt_br,
            Locale::EnUs => &self.label_en_us,
            Locale::EsEs => &self.label_es_es,
        }
    }

    pub fn response_for(&self, locale: Locale) -> &str {
        match locale {
            Locale::PtBr => &self.response_pt_br,
            Locale::EnUs => &self.response_en_us,
            Locale::EsEs => &self.response_es_es,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FaqEntry {
    pub id: String,
    pub keywords: Vec<String>,
    pub question_pt_br: String,
    pub answer_pt_br: String,
    pub answer_en_us: String,
    pub answer_es_es: String,
}

impl FaqEntry {
    pub fn answer_for(&self, locale: Locale) -> &str {
        match locale {
            Locale::PtBr => &self.answer_pt_br,
            Locale::EnUs => &self.answer_en_us,
            Locale::EsEs => &self.answer_es_es,
        }
    }
}
