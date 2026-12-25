use std::sync::Arc;

use crate::application::get_public_church::GetPublicChurchUseCase;
use crate::application::handle_whatsapp_webhook::HandleWhatsAppWebhookUseCase;
use crate::application::process_message::ProcessMessageUseCase;
use crate::domain::ports::{
    AiResponderPort, IdempotencyStore, KnowledgeRepository, RateLimiter, SessionStore,
    WhatsAppGateway,
};
use crate::infrastructure::ai::noop_responder::NoopAiResponder;
use crate::infrastructure::config::AppConfig;
use crate::infrastructure::memory::{
    InMemoryIdempotencyStore, InMemoryKnowledgeRepository, InMemoryRateLimiter,
    InMemorySessionStore, MockWhatsAppGateway,
};
use crate::infrastructure::mongo::{
    connect_mongo_database, MongoIdempotencyStore, MongoRateLimiter, MongoSessionStore,
};
use crate::infrastructure::postgres::PostgresKnowledgeRepository;
use crate::infrastructure::whatsapp::cloud_client::WhatsAppCloudClient;

#[derive(Clone)]
pub struct AppState {
    pub process_message: ProcessMessageUseCase,
    pub get_public_church: GetPublicChurchUseCase,
    pub handle_whatsapp_webhook: HandleWhatsAppWebhookUseCase,
    pub rate_limiter: Arc<dyn RateLimiter>,
    pub webchat_rate_limit_per_min: u32,
    pub whatsapp_verify_token: String,
    pub whatsapp_app_secret: String,
    pub cors_origin: Option<String>,
}

impl AppState {
    pub fn in_memory(config: &AppConfig, gateway: Arc<dyn WhatsAppGateway>) -> Self {
        Self::from_ports(
            config,
            Arc::new(InMemoryKnowledgeRepository::new()),
            Arc::new(InMemorySessionStore::default()),
            Arc::new(InMemoryIdempotencyStore::default()),
            Arc::new(InMemoryRateLimiter::default()),
            Arc::new(NoopAiResponder),
            gateway,
        )
    }

    pub fn from_ports(
        config: &AppConfig,
        knowledge: Arc<dyn KnowledgeRepository>,
        sessions: Arc<dyn SessionStore>,
        idempotency: Arc<dyn IdempotencyStore>,
        rate_limiter: Arc<dyn RateLimiter>,
        ai_responder: Arc<dyn AiResponderPort>,
        gateway: Arc<dyn WhatsAppGateway>,
    ) -> Self {
        let process_message = ProcessMessageUseCase::new(
            Arc::clone(&knowledge),
            sessions,
            ai_responder,
            config.secretary_whatsapp_number.clone(),
            config.ai_fallback_enabled,
        );
        let get_public_church =
            GetPublicChurchUseCase::new(knowledge, config.secretary_whatsapp_number.clone());
        let handle_whatsapp_webhook =
            HandleWhatsAppWebhookUseCase::new(process_message.clone(), idempotency, gateway);

        Self {
            process_message,
            get_public_church,
            handle_whatsapp_webhook,
            rate_limiter,
            webchat_rate_limit_per_min: config.webchat_rate_limit_per_min,
            whatsapp_verify_token: config.whatsapp_verify_token.clone(),
            whatsapp_app_secret: config.whatsapp_app_secret.clone(),
            cors_origin: config.cors_origin.clone(),
        }
    }

    pub async fn from_config(config: &AppConfig) -> Self {
        let knowledge: Arc<dyn KnowledgeRepository> = match config.database_url.as_deref() {
            Some(url) => match PostgresKnowledgeRepository::connect_and_migrate(url).await {
                Ok(repo) => {
                    tracing::info!("connected to Postgres knowledge repository");
                    Arc::new(repo)
                }
                Err(err) => {
                    tracing::warn!(error = %err, "postgres unavailable; falling back to in-memory repository");
                    Arc::new(InMemoryKnowledgeRepository::new())
                }
            },
            None => {
                tracing::info!("DATABASE_URL not set; using in-memory knowledge repository");
                Arc::new(InMemoryKnowledgeRepository::new())
            }
        };

        let (sessions, idempotency, rate_limiter): (
            Arc<dyn SessionStore>,
            Arc<dyn IdempotencyStore>,
            Arc<dyn RateLimiter>,
        ) = match config.mongodb_uri.as_deref() {
            Some(uri) => match connect_mongo_database(uri).await {
                Ok(db) => {
                    let s = MongoSessionStore::new(&db).await;
                    let i = MongoIdempotencyStore::new(&db).await;
                    let r = MongoRateLimiter::new(&db).await;
                    match (s, i, r) {
                        (Ok(s), Ok(i), Ok(r)) => {
                            tracing::info!("connected to MongoDB session/idempotency/rate-limit stores");
                            (Arc::new(s), Arc::new(i), Arc::new(r))
                        }
                        _ => {
                            tracing::warn!("mongo index setup failed; falling back to in-memory stores");
                            (
                                Arc::new(InMemorySessionStore::default()),
                                Arc::new(InMemoryIdempotencyStore::default()),
                                Arc::new(InMemoryRateLimiter::default()),
                            )
                        }
                    }
                }
                Err(err) => {
                    tracing::warn!(error = %err, "mongodb unavailable; falling back to in-memory stores");
                    (
                        Arc::new(InMemorySessionStore::default()),
                        Arc::new(InMemoryIdempotencyStore::default()),
                        Arc::new(InMemoryRateLimiter::default()),
                    )
                }
            },
            None => {
                tracing::info!("MONGODB_URI not set; using in-memory session/idempotency/rate-limit stores");
                (
                    Arc::new(InMemorySessionStore::default()),
                    Arc::new(InMemoryIdempotencyStore::default()),
                    Arc::new(InMemoryRateLimiter::default()),
                )
            }
        };

        let gateway: Arc<dyn WhatsAppGateway> = if config.has_whatsapp_credentials() {
            Arc::new(WhatsAppCloudClient::new(
                config.whatsapp_api_base_url.clone(),
                config.whatsapp_phone_number_id.clone(),
                config.whatsapp_access_token.clone(),
            ))
        } else {
            tracing::info!("WhatsApp credentials not set; using mock gateway");
            Arc::new(MockWhatsAppGateway::new())
        };

        Self::from_ports(
            config,
            knowledge,
            sessions,
            idempotency,
            rate_limiter,
            Arc::new(NoopAiResponder),
            gateway,
        )
    }
}
