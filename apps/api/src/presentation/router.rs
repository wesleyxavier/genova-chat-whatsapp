use axum::http::{header, HeaderValue, Method};
use axum::routing::{get, post};
use axum::Router;
use tower_http::cors::{Any, CorsLayer};
use tower_http::trace::TraceLayer;

use crate::presentation::routes::{health, public_church, webchat, whatsapp_webhook};
use crate::presentation::state::AppState;

pub fn build_router(state: AppState) -> Router {
    let cors = match state.cors_origin.as_deref() {
        Some(origin) if origin != "*" => {
            if let Ok(value) = HeaderValue::from_str(origin) {
                CorsLayer::new()
                    .allow_origin(value)
                    .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
                    .allow_headers([header::CONTENT_TYPE, header::ACCEPT])
            } else {
                CorsLayer::new()
                    .allow_origin(Any)
                    .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
                    .allow_headers([header::CONTENT_TYPE, header::ACCEPT])
            }
        }
        _ => CorsLayer::new()
            .allow_origin(Any)
            .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
            .allow_headers([header::CONTENT_TYPE, header::ACCEPT]),
    };

    Router::new()
        .route("/api/health", get(health::health))
        .route("/api/public/church", get(public_church::get_public_church))
        .route("/api/chat/welcome", get(webchat::welcome))
        .route("/api/chat/messages", post(webchat::post_message))
        .route(
            "/api/webhooks/whatsapp",
            get(whatsapp_webhook::verify_webhook).post(whatsapp_webhook::receive_webhook),
        )
        .with_state(state)
        .layer(cors)
        .layer(TraceLayer::new_for_http())
}
