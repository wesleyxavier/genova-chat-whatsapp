use std::time::Duration;

use async_trait::async_trait;
use chrono::Utc;
use mongodb::bson::{doc, DateTime as BsonDateTime, Document};
use mongodb::options::{IndexOptions, ReplaceOptions, UpdateOptions};
use mongodb::{Client, Collection, Database, IndexModel};

use crate::domain::bot::SessionState;
use crate::domain::ports::{
    IdempotencyStore, PortError, RateLimitDecision, RateLimiter, SessionStore,
};

const DEFAULT_DB_NAME: &str = "genova_chat_whatsapp";
const SESSIONS_COLLECTION: &str = "chat_sessions";
const IDEMPOTENCY_COLLECTION: &str = "webhook_idempotency";
const RATE_LIMIT_COLLECTION: &str = "rate_limits";

#[derive(Clone)]
pub struct MongoSessionStore {
    collection: Collection<Document>,
}

#[derive(Clone)]
pub struct MongoIdempotencyStore {
    collection: Collection<Document>,
}

#[derive(Clone)]
pub struct MongoRateLimiter {
    collection: Collection<Document>,
}

pub async fn connect_mongo_database(uri: &str) -> Result<Database, PortError> {
    let client = Client::with_uri_str(uri)
        .await
        .map_err(|e| PortError::Storage(format!("mongodb connect failed: {e}")))?;
    let db = client
        .default_database()
        .unwrap_or_else(|| client.database(DEFAULT_DB_NAME));
    Ok(db)
}

impl MongoSessionStore {
    pub async fn new(db: &Database) -> Result<Self, PortError> {
        let collection = db.collection::<Document>(SESSIONS_COLLECTION);
        let ttl_index = IndexModel::builder()
            .keys(doc! { "expires_at": 1 })
            .options(
                IndexOptions::builder()
                    .expire_after(Duration::from_secs(0))
                    .build(),
            )
            .build();
        collection
            .create_index(ttl_index)
            .await
            .map_err(|e| PortError::Storage(format!("mongo session ttl index failed: {e}")))?;
        Ok(Self { collection })
    }
}

#[async_trait]
impl SessionStore for MongoSessionStore {
    async fn get_session(&self, session_id: &str) -> Result<Option<SessionState>, PortError> {
        let doc = self
            .collection
            .find_one(doc! { "_id": session_id })
            .await
            .map_err(|e| PortError::Storage(format!("mongo get_session failed: {e}")))?;

        let Some(doc) = doc else {
            return Ok(None);
        };

        let Some(state_bson) = doc.get("state") else {
            return Ok(None);
        };
        let state = mongodb::bson::from_bson::<SessionState>(state_bson.clone())
            .map_err(|e| PortError::Storage(format!("mongo deserialize session failed: {e}")))?;
        Ok(Some(state))
    }

    async fn save_session(&self, state: &SessionState) -> Result<(), PortError> {
        let state_bson = mongodb::bson::to_bson(state)
            .map_err(|e| PortError::Storage(format!("mongo serialize session failed: {e}")))?;
        let expires_at = BsonDateTime::from_millis((Utc::now().timestamp() + 24 * 3600) * 1000);
        let replacement = doc! {
            "_id": &state.session_id,
            "state": state_bson,
            "expires_at": expires_at,
        };
        self.collection
            .replace_one(doc! { "_id": &state.session_id }, replacement)
            .with_options(ReplaceOptions::builder().upsert(true).build())
            .await
            .map_err(|e| PortError::Storage(format!("mongo save_session failed: {e}")))?;
        Ok(())
    }
}

impl MongoIdempotencyStore {
    pub async fn new(db: &Database) -> Result<Self, PortError> {
        let collection = db.collection::<Document>(IDEMPOTENCY_COLLECTION);
        let ttl_index = IndexModel::builder()
            .keys(doc! { "expires_at": 1 })
            .options(
                IndexOptions::builder()
                    .expire_after(Duration::from_secs(0))
                    .build(),
            )
            .build();
        collection
            .create_index(ttl_index)
            .await
            .map_err(|e| PortError::Storage(format!("mongo idempotency ttl index failed: {e}")))?;
        Ok(Self { collection })
    }
}

#[async_trait]
impl IdempotencyStore for MongoIdempotencyStore {
    async fn claim_message_id(&self, message_id: &str) -> Result<bool, PortError> {
        let expires_at = BsonDateTime::from_millis((Utc::now().timestamp() + 48 * 3600) * 1000);
        let res = self
            .collection
            .update_one(
                doc! { "_id": message_id },
                doc! {
                    "$setOnInsert": {
                        "_id": message_id,
                        "expires_at": expires_at,
                    }
                },
            )
            .with_options(UpdateOptions::builder().upsert(true).build())
            .await
            .map_err(|e| PortError::Storage(format!("mongo claim_message_id failed: {e}")))?;

        Ok(res.upserted_id.is_some())
    }
}

impl MongoRateLimiter {
    pub async fn new(db: &Database) -> Result<Self, PortError> {
        let collection = db.collection::<Document>(RATE_LIMIT_COLLECTION);
        let ttl_index = IndexModel::builder()
            .keys(doc! { "expires_at": 1 })
            .options(
                IndexOptions::builder()
                    .expire_after(Duration::from_secs(0))
                    .build(),
            )
            .build();
        collection
            .create_index(ttl_index)
            .await
            .map_err(|e| PortError::Storage(format!("mongo rate limit ttl index failed: {e}")))?;
        Ok(Self { collection })
    }
}

#[async_trait]
impl RateLimiter for MongoRateLimiter {
    async fn check_and_increment(
        &self,
        key: &str,
        max_per_minute: u32,
    ) -> Result<RateLimitDecision, PortError> {
        let now_secs = Utc::now().timestamp();
        let window_bucket = now_secs / 60;
        let bucket_id = format!("{key}:{window_bucket}");
        let expires_at = BsonDateTime::from_millis((now_secs + 120) * 1000);

        let doc = self
            .collection
            .find_one_and_update(
                doc! { "_id": &bucket_id },
                doc! {
                    "$inc": { "count": 1_i32 },
                    "$setOnInsert": { "expires_at": expires_at },
                },
            )
            .upsert(true)
            .return_document(mongodb::options::ReturnDocument::After)
            .await
            .map_err(|e| PortError::Storage(format!("mongo rate limit failed: {e}")))?;

        let count = doc
            .as_ref()
            .and_then(|d| d.get_i32("count").ok())
            .unwrap_or(1) as u32;

        if count > max_per_minute {
            let secs_into_minute = (now_secs % 60).max(0) as u64;
            let retry_after = 60u64.saturating_sub(secs_into_minute).max(1);
            return Ok(RateLimitDecision {
                allowed: false,
                retry_after_secs: retry_after,
            });
        }

        Ok(RateLimitDecision {
            allowed: true,
            retry_after_secs: 0,
        })
    }
}
