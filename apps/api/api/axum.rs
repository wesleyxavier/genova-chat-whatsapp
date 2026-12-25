use api::infrastructure::config::AppConfig;
use api::presentation::router::build_router;
use api::presentation::state::AppState;
use vercel_runtime::axum::VercelLayer;
use vercel_runtime::Error;

#[tokio::main]
async fn main() -> Result<(), Error> {
    let config = AppConfig::from_env();
    let state = AppState::from_config(&config).await;
    let app = build_router(state);

    let layer = VercelLayer::new(app);
    vercel_runtime::run(layer).await
}
