use axum::body::Bytes;
use axum::extract::{Query, State};
use axum::http::{HeaderMap, StatusCode};
use axum::response::IntoResponse;
use axum::Json;
use serde::Deserialize;
use serde_json::json;

use crate::application::handle_whatsapp_webhook::WebhookPayload;
use crate::infrastructure::whatsapp::signature::{constant_time_str_eq, verify_whatsapp_signature};
use crate::presentation::state::AppState;

const SIGNATURE_HEADER: &str = "x-hub-signature-256";

#[derive(Debug, Deserialize)]
pub struct VerifyQuery {
    #[serde(rename = "hub.mode")]
    pub mode: Option<String>,
    #[serde(rename = "hub.verify_token")]
    pub verify_token: Option<String>,
    #[serde(rename = "hub.challenge")]
    pub challenge: Option<String>,
}

pub async fn verify_webhook(
    State(state): State<AppState>,
    Query(query): Query<VerifyQuery>,
) -> impl IntoResponse {
    let mode_ok = query.mode.as_deref() == Some("subscribe");
    let token = query.verify_token.as_deref().unwrap_or("");
    let token_ok = constant_time_str_eq(&state.whatsapp_verify_token, token);

    if mode_ok && token_ok {
        let challenge = query.challenge.unwrap_or_default();
        (StatusCode::OK, challenge).into_response()
    } else {
        (
            StatusCode::FORBIDDEN,
            Json(json!({ "error": "webhook verification failed" })),
        )
            .into_response()
    }
}

pub async fn receive_webhook(
    State(state): State<AppState>,
    headers: HeaderMap,
    body: Bytes,
) -> impl IntoResponse {
    let sig_header = headers
        .get(SIGNATURE_HEADER)
        .and_then(|value| value.to_str().ok());

    if !verify_whatsapp_signature(&state.whatsapp_app_secret, sig_header, &body) {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "invalid webhook signature" })),
        )
            .into_response();
    }

    let payload: WebhookPayload = match serde_json::from_slice(&body) {
        Ok(p) => p,
        Err(err) => {
            tracing::warn!(error = %err, "invalid webhook JSON payload");
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "error": "invalid payload" })),
            )
                .into_response();
        }
    };

    match state.handle_whatsapp_webhook.execute(payload).await {
        Ok(outcome) => (
            StatusCode::OK,
            Json(json!({
                "status": "ok",
                "processed": outcome.processed,
                "duplicates": outcome.duplicates,
                "ignoredStatuses": outcome.ignored_statuses,
                "unsupportedMedia": outcome.unsupported_media
            })),
        )
            .into_response(),
        Err(err) => {
            tracing::error!(error = %err, "failed to handle whatsapp webhook");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "webhook processing failed" })),
            )
                .into_response()
        }
    }
}
