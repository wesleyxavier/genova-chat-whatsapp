use axum::extract::{Query, State};
use axum::http::{header, HeaderValue, StatusCode};
use axum::response::IntoResponse;
use axum::Json;
use serde::Deserialize;
use serde_json::json;
use uuid::Uuid;

use crate::domain::bot::{Channel, IncomingMessage, Locale};
use crate::presentation::state::AppState;

const MAX_TEXT_LENGTH: usize = 1000;

#[derive(Debug, Deserialize)]
pub struct WelcomeQuery {
    pub locale: Option<String>,
    #[serde(rename = "sessionId")]
    pub session_id: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChatMessageRequest {
    pub session_id: String,
    pub text: String,
    pub action_id: Option<String>,
    pub locale: Option<String>,
}

pub async fn welcome(
    State(state): State<AppState>,
    Query(query): Query<WelcomeQuery>,
) -> impl IntoResponse {
    let locale = Locale::parse_lossy(query.locale.as_deref());
    let session_id = query
        .session_id
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| format!("web:{}", Uuid::new_v4()));

    match state
        .process_message
        .build_welcome(session_id, Channel::Web, locale)
        .await
    {
        Ok(reply) => (StatusCode::OK, Json(json!(reply))).into_response(),
        Err(err) => {
            tracing::error!(error = %err, "failed to build welcome message");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "failed to build welcome message" })),
            )
                .into_response()
        }
    }
}

pub async fn post_message(
    State(state): State<AppState>,
    Json(payload): Json<ChatMessageRequest>,
) -> impl IntoResponse {
    let session_id = payload.session_id.trim();
    if session_id.is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "sessionId must not be empty" })),
        )
            .into_response();
    }

    if payload.text.chars().count() > MAX_TEXT_LENGTH {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "text must not exceed 1000 characters" })),
        )
            .into_response();
    }

    let action_id = payload
        .action_id
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    if payload.text.trim().is_empty() && action_id.is_none() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "text or actionId is required" })),
        )
            .into_response();
    }

    let rate_key = format!("webchat:{session_id}");
    match state
        .rate_limiter
        .check_and_increment(&rate_key, state.webchat_rate_limit_per_min)
        .await
    {
        Ok(decision) if !decision.allowed => {
            let mut response = (
                StatusCode::TOO_MANY_REQUESTS,
                Json(json!({
                    "error": "rate limit exceeded",
                    "retryAfterSecs": decision.retry_after_secs
                })),
            )
                .into_response();
            if let Ok(val) = HeaderValue::from_str(&decision.retry_after_secs.to_string()) {
                response.headers_mut().insert(header::RETRY_AFTER, val);
            }
            return response;
        }
        Ok(_) => {}
        Err(err) => {
            tracing::warn!(error = %err, "rate limiter check failed; allowing request");
        }
    }

    let locale = Locale::parse_lossy(payload.locale.as_deref());
    let incoming = IncomingMessage {
        session_id: session_id.to_string(),
        channel: Channel::Web,
        text: payload.text,
        action_id,
        locale,
    };

    match state.process_message.execute(incoming).await {
        Ok(reply) => (StatusCode::OK, Json(json!(reply))).into_response(),
        Err(err) => {
            tracing::error!(error = %err, "failed to process webchat message");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "failed to process message" })),
            )
                .into_response()
        }
    }
}
