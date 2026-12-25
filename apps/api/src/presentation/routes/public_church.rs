use axum::extract::State;
use axum::http::StatusCode;
use axum::response::IntoResponse;
use axum::Json;
use serde_json::json;

use crate::presentation::state::AppState;

pub async fn get_public_church(State(state): State<AppState>) -> impl IntoResponse {
    match state.get_public_church.execute().await {
        Ok(profile) => (StatusCode::OK, Json(json!(profile))).into_response(),
        Err(err) => {
            tracing::error!(error = %err, "failed to fetch public church profile");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "failed to load church profile" })),
            )
                .into_response()
        }
    }
}
