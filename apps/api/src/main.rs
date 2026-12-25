use std::net::SocketAddr;
use std::path::PathBuf;

use api::infrastructure::config::AppConfig;
use api::presentation::router::build_router;
use api::presentation::state::AppState;
use tower_http::services::{ServeDir, ServeFile};
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")),
        )
        .init();

    let config = AppConfig::from_env();
    let state = AppState::from_config(&config).await;
    let mut app = build_router(state);

    if let Some(static_dir) = config.static_dir.as_deref() {
        let dir = PathBuf::from(static_dir);
        if dir.is_dir() {
            let index = dir.join("index.html");
            tracing::info!(static_dir = %dir.display(), "serving SPA static files");
            let serve_dir = ServeDir::new(&dir).not_found_service(ServeFile::new(index));
            app = app.fallback_service(serve_dir);
        } else {
            tracing::warn!(static_dir = %dir.display(), "STATIC_DIR does not exist; skipping static serving");
        }
    }

    let addr = SocketAddr::from(([0, 0, 0, 0], config.port));
    tracing::info!(%addr, "starting genova-chat-whatsapp api");

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("failed to bind TCP listener");
    axum::serve(listener, app)
        .await
        .expect("server exited unexpectedly");
}
