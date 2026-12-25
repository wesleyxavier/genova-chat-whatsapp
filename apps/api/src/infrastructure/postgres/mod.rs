use async_trait::async_trait;
use sqlx::{PgPool, Row};

use crate::application::messages::{build_wa_url, sanitize_phone_digits};
use crate::domain::bot::BotEvent;
use crate::domain::church::{
    AddressInfo, Announcement, ChurchProfile, FaqEntry, MenuNode, SecretaryContact,
    ServiceSchedule, SocialLinks,
};
use crate::domain::ports::{KnowledgeRepository, PortError};

#[derive(Clone)]
pub struct PostgresKnowledgeRepository {
    pool: PgPool,
}

impl PostgresKnowledgeRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn connect_and_migrate(database_url: &str) -> Result<Self, PortError> {
        let pool = PgPool::connect(database_url)
            .await
            .map_err(|e| PortError::Storage(format!("postgres connect failed: {e}")))?;

        sqlx::migrate!("./migrations")
            .run(&pool)
            .await
            .map_err(|e| PortError::Storage(format!("postgres migration failed: {e}")))?;

        Ok(Self { pool })
    }
}

#[async_trait]
impl KnowledgeRepository for PostgresKnowledgeRepository {
    async fn get_church_profile(&self) -> Result<ChurchProfile, PortError> {
        let row = sqlx::query(
            r#"
            SELECT name, tagline, street, city, maps_url, latitude, longitude, whatsapp_bot_url,
                   secretary_name, secretary_phone, facebook_url, instagram_url, youtube_url,
                   schedules, announcements
            FROM church_profile
            WHERE id = 1
            "#,
        )
        .fetch_one(&self.pool)
        .await
        .map_err(|e| PortError::Storage(format!("failed to load church_profile: {e}")))?;

        let schedules_json: serde_json::Value = row.get("schedules");
        let announcements_json: serde_json::Value = row.get("announcements");
        let secretary_phone: String = row.get("secretary_phone");
        let digits = sanitize_phone_digits(&secretary_phone);

        let schedules: Vec<ServiceSchedule> =
            serde_json::from_value(schedules_json).unwrap_or_default();
        let announcements: Vec<Announcement> =
            serde_json::from_value(announcements_json).unwrap_or_default();

        Ok(ChurchProfile {
            name: row.get("name"),
            tagline: row.get("tagline"),
            address: AddressInfo {
                street: row.get("street"),
                city: row.get("city"),
                maps_url: row.get("maps_url"),
                latitude: row.get("latitude"),
                longitude: row.get("longitude"),
            },
            schedules,
            announcements,
            whatsapp_bot_url: row.get("whatsapp_bot_url"),
            secretary: SecretaryContact {
                name: row.get("secretary_name"),
                phone: secretary_phone,
                wa_url: build_wa_url(&digits),
            },
            social_links: SocialLinks {
                facebook_url: row.get("facebook_url"),
                instagram_url: row.get("instagram_url"),
                youtube_url: row.get("youtube_url"),
            },
        })
    }

    async fn list_menu_nodes(&self) -> Result<Vec<MenuNode>, PortError> {
        let rows = sqlx::query(
            r#"
            SELECT id, option_number, label_pt_br, label_en_us, label_es_es,
                   response_pt_br, response_en_us, response_es_es, sort_order, is_handoff
            FROM menu_nodes
            WHERE active = TRUE
            ORDER BY sort_order ASC, id ASC
            "#,
        )
        .fetch_all(&self.pool)
        .await
        .map_err(|e| PortError::Storage(format!("failed to load menu_nodes: {e}")))?;

        let nodes = rows
            .into_iter()
            .map(|row| {
                let option_number: Option<i16> = row.get("option_number");
                MenuNode {
                    id: row.get("id"),
                    option_number: option_number.and_then(|v| u8::try_from(v).ok()),
                    label_pt_br: row.get("label_pt_br"),
                    label_en_us: row.get("label_en_us"),
                    label_es_es: row.get("label_es_es"),
                    response_pt_br: row.get("response_pt_br"),
                    response_en_us: row.get("response_en_us"),
                    response_es_es: row.get("response_es_es"),
                    sort_order: row.get("sort_order"),
                    is_handoff: row.get("is_handoff"),
                }
            })
            .collect();

        Ok(nodes)
    }

    async fn list_faq_entries(&self) -> Result<Vec<FaqEntry>, PortError> {
        let rows = sqlx::query(
            r#"
            SELECT id, keywords, question_pt_br, answer_pt_br, answer_en_us, answer_es_es
            FROM faq_entries
            WHERE active = TRUE
            ORDER BY id ASC
            "#,
        )
        .fetch_all(&self.pool)
        .await
        .map_err(|e| PortError::Storage(format!("failed to load faq_entries: {e}")))?;

        let entries = rows
            .into_iter()
            .map(|row| FaqEntry {
                id: row.get("id"),
                keywords: row.get("keywords"),
                question_pt_br: row.get("question_pt_br"),
                answer_pt_br: row.get("answer_pt_br"),
                answer_en_us: row.get("answer_en_us"),
                answer_es_es: row.get("answer_es_es"),
            })
            .collect();

        Ok(entries)
    }

    async fn record_bot_event(&self, event: &BotEvent) -> Result<(), PortError> {
        sqlx::query(
            r#"
            INSERT INTO bot_events (id, channel, session_key, source, next_state, locale, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            "#,
        )
        .bind(event.id)
        .bind(event.channel.as_str())
        .bind(&event.session_key)
        .bind(event.source.as_str())
        .bind(&event.next_state)
        .bind(event.locale.as_str())
        .bind(event.created_at)
        .execute(&self.pool)
        .await
        .map_err(|e| PortError::Storage(format!("failed to insert bot_event: {e}")))?;

        Ok(())
    }
}
