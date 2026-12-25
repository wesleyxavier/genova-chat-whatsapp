use std::env;

#[derive(Debug, Clone)]
pub struct AppConfig {
    pub port: u16,
    pub database_url: Option<String>,
    pub mongodb_uri: Option<String>,
    pub whatsapp_api_base_url: String,
    pub whatsapp_verify_token: String,
    pub whatsapp_app_secret: String,
    pub whatsapp_access_token: String,
    pub whatsapp_phone_number_id: String,
    pub secretary_whatsapp_number: String,
    pub ai_fallback_enabled: bool,
    pub static_dir: Option<String>,
    pub cors_origin: Option<String>,
    pub webchat_rate_limit_per_min: u32,
}

impl AppConfig {
    pub fn from_env() -> Self {
        let port = env::var("PORT")
            .ok()
            .and_then(|v| v.parse::<u16>().ok())
            .unwrap_or(3001);

        let database_url = non_empty_env("DATABASE_URL");
        let mongodb_uri = non_empty_env("MONGODB_URI");
        let whatsapp_api_base_url = non_empty_env("WHATSAPP_API_BASE_URL")
            .unwrap_or_else(|| "https://graph.facebook.com".to_string());

        let whatsapp_verify_token = env::var("WHATSAPP_VERIFY_TOKEN").unwrap_or_default();
        let whatsapp_app_secret = env::var("WHATSAPP_APP_SECRET").unwrap_or_default();
        let whatsapp_access_token = env::var("WHATSAPP_ACCESS_TOKEN").unwrap_or_default();
        let whatsapp_phone_number_id = env::var("WHATSAPP_PHONE_NUMBER_ID").unwrap_or_default();
        let secretary_whatsapp_number = env::var("SECRETARY_WHATSAPP_NUMBER").unwrap_or_default();

        let ai_fallback_enabled = env::var("AI_FALLBACK_ENABLED")
            .ok()
            .map(|v| matches!(v.trim().to_ascii_lowercase().as_str(), "1" | "true" | "yes"))
            .unwrap_or(false);

        let static_dir = non_empty_env("STATIC_DIR");
        let cors_origin = non_empty_env("CORS_ORIGIN");
        let webchat_rate_limit_per_min = env::var("WEBCHAT_RATE_LIMIT_PER_MIN")
            .ok()
            .and_then(|v| v.parse::<u32>().ok())
            .filter(|&v| v > 0)
            .unwrap_or(30);

        Self {
            port,
            database_url,
            mongodb_uri,
            whatsapp_api_base_url,
            whatsapp_verify_token,
            whatsapp_app_secret,
            whatsapp_access_token,
            whatsapp_phone_number_id,
            secretary_whatsapp_number,
            ai_fallback_enabled,
            static_dir,
            cors_origin,
            webchat_rate_limit_per_min,
        }
    }

    pub fn has_whatsapp_credentials(&self) -> bool {
        !self.whatsapp_access_token.trim().is_empty()
            && !self.whatsapp_phone_number_id.trim().is_empty()
    }
}

fn non_empty_env(name: &str) -> Option<String> {
    env::var(name)
        .ok()
        .map(|v| v.trim().to_string())
        .filter(|v| !v.is_empty())
}
