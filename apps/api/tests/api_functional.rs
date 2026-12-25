use std::sync::Arc;

use api::infrastructure::config::AppConfig;
use api::infrastructure::memory::MockWhatsAppGateway;
use api::presentation::router::build_router;
use api::presentation::state::AppState;
use axum::body::{to_bytes, Body};
use axum::http::{header, Request, StatusCode};
use hmac::{Hmac, Mac};
use serde_json::{json, Value};
use sha2::Sha256;
use tower::ServiceExt;

fn test_config(rate_limit_per_min: u32) -> AppConfig {
    AppConfig {
        port: 0,
        database_url: None,
        mongodb_uri: None,
        whatsapp_api_base_url: "https://graph.facebook.com".to_string(),
        whatsapp_verify_token: "verify-token-123".to_string(),
        whatsapp_app_secret: "app-secret-456".to_string(),
        whatsapp_access_token: String::new(),
        whatsapp_phone_number_id: String::new(),
        secretary_whatsapp_number: "+55 11 98888-7777".to_string(),
        ai_fallback_enabled: false,
        static_dir: None,
        cors_origin: Some("*".to_string()),
        webchat_rate_limit_per_min: rate_limit_per_min,
    }
}

fn sign_body(secret: &str, body: &[u8]) -> String {
    let mut mac = Hmac::<Sha256>::new_from_slice(secret.as_bytes()).unwrap();
    mac.update(body);
    format!("sha256={}", hex::encode(mac.finalize().into_bytes()))
}

async fn read_json(response: axum::response::Response) -> Value {
    let bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    serde_json::from_slice(&bytes).unwrap()
}

#[tokio::test]
async fn health_and_public_church_endpoints_return_expected_contracts() {
    let gateway = Arc::new(MockWhatsAppGateway::new());
    let app = build_router(AppState::in_memory(&test_config(30), gateway));

    let health_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/health")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(health_resp.status(), StatusCode::OK);
    let health_json = read_json(health_resp).await;
    assert_eq!(health_json["status"], "ok");
    assert_eq!(health_json["service"], "genova-chat-whatsapp-api");

    let church_resp = app
        .oneshot(
            Request::builder()
                .uri("/api/public/church")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(church_resp.status(), StatusCode::OK);
    let church_json = read_json(church_resp).await;
    assert!(church_json["name"].is_string());
    assert!(church_json["address"]["mapsUrl"].is_string());
    assert!(church_json["schedules"].is_array());
    assert!(church_json["announcements"].is_array());
    assert_eq!(
        church_json["secretary"]["waUrl"],
        "https://wa.me/5511988887777"
    );
}

#[tokio::test]
async fn webchat_welcome_happy_path_validation_and_rate_limit() {
    let gateway = Arc::new(MockWhatsAppGateway::new());
    let app = build_router(AppState::in_memory(&test_config(2), gateway));

    let welcome_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/chat/welcome?locale=pt-BR")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(welcome_resp.status(), StatusCode::OK);
    let welcome_json = read_json(welcome_resp).await;
    assert_eq!(welcome_json["source"], "menu");
    assert_eq!(welcome_json["nextState"], "root_menu");
    let session_id = welcome_json["sessionId"].as_str().unwrap().to_string();
    assert!(!session_id.is_empty());

    // Invalid empty sessionId -> 400
    let bad_session_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/chat/messages")
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(
                    json!({ "sessionId": "   ", "text": "menu" }).to_string(),
                ))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(bad_session_resp.status(), StatusCode::BAD_REQUEST);

    // Text > 1000 chars -> 400
    let long_text = "a".repeat(1001);
    let too_long_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/chat/messages")
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(
                    json!({ "sessionId": &session_id, "text": long_text }).to_string(),
                ))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(too_long_resp.status(), StatusCode::BAD_REQUEST);

    // Request 1 -> 200
    let req1 = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/chat/messages")
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(
                    json!({ "sessionId": &session_id, "text": "1", "locale": "pt-BR" })
                        .to_string(),
                ))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(req1.status(), StatusCode::OK);
    let req1_json = read_json(req1).await;
    assert_eq!(req1_json["source"], "menu");
    assert_eq!(req1_json["nextState"], "schedules");

    // Request 2 -> 200
    let req2 = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/chat/messages")
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(
                    json!({ "sessionId": &session_id, "text": "estacionamento", "locale": "pt-BR" })
                        .to_string(),
                ))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(req2.status(), StatusCode::OK);
    let req2_json = read_json(req2).await;
    assert_eq!(req2_json["source"], "faq");

    // Request 3 -> 429 with Retry-After
    let req3 = app
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/chat/messages")
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(
                    json!({ "sessionId": &session_id, "text": "menu" }).to_string(),
                ))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(req3.status(), StatusCode::TOO_MANY_REQUESTS);
    assert!(req3.headers().contains_key(header::RETRY_AFTER));
}

#[tokio::test]
async fn whatsapp_webhook_verification_signature_idempotency_and_media() {
    let gateway = Arc::new(MockWhatsAppGateway::new());
    let config = test_config(30);
    let app = build_router(AppState::in_memory(&config, gateway.clone()));

    // GET verify valid token
    let ok_verify = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=verify-token-123&hub.challenge=98765")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(ok_verify.status(), StatusCode::OK);
    let challenge = to_bytes(ok_verify.into_body(), usize::MAX).await.unwrap();
    assert_eq!(challenge.as_ref(), b"98765");

    // GET verify invalid token
    let bad_verify = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=98765")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(bad_verify.status(), StatusCode::FORBIDDEN);

    // POST invalid signature -> 401
    let invalid_sig_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/webhooks/whatsapp")
                .header(header::CONTENT_TYPE, "application/json")
                .header("x-hub-signature-256", "sha256=deadbeef")
                .body(Body::from(r#"{"entry":[]}"#))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(invalid_sig_resp.status(), StatusCode::UNAUTHORIZED);

    // POST statuses-only event -> 200 ignored
    let status_body = json!({
        "entry": [{
            "changes": [{
                "value": {
                    "statuses": [{ "id": "wamid.status1", "status": "delivered" }]
                }
            }]
        }]
    })
    .to_string();
    let status_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/webhooks/whatsapp")
                .header(header::CONTENT_TYPE, "application/json")
                .header(
                    "x-hub-signature-256",
                    sign_body(&config.whatsapp_app_secret, status_body.as_bytes()),
                )
                .body(Body::from(status_body))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(status_resp.status(), StatusCode::OK);
    let status_json = read_json(status_resp).await;
    assert_eq!(status_json["ignoredStatuses"], 1);
    assert_eq!(status_json["processed"], 0);

    // POST valid text message -> 200 and dispatches to gateway
    let msg_body = json!({
        "entry": [{
            "changes": [{
                "value": {
                    "messages": [{
                        "id": "wamid.msg1",
                        "from": "5511999990000",
                        "type": "text",
                        "text": { "body": "1" }
                    }]
                }
            }]
        }]
    })
    .to_string();
    let sig = sign_body(&config.whatsapp_app_secret, msg_body.as_bytes());
    let msg_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/webhooks/whatsapp")
                .header(header::CONTENT_TYPE, "application/json")
                .header("x-hub-signature-256", &sig)
                .body(Body::from(msg_body.clone()))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(msg_resp.status(), StatusCode::OK);
    let msg_json = read_json(msg_resp).await;
    assert_eq!(msg_json["processed"], 1);

    // POST duplicate wamid -> 200 and ignored as duplicate
    let dup_resp = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/webhooks/whatsapp")
                .header(header::CONTENT_TYPE, "application/json")
                .header("x-hub-signature-256", &sig)
                .body(Body::from(msg_body))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(dup_resp.status(), StatusCode::OK);
    let dup_json = read_json(dup_resp).await;
    assert_eq!(dup_json["duplicates"], 1);
    assert_eq!(dup_json["processed"], 0);

    // POST unsupported media (audio) -> 200 graceful reply
    let media_body = json!({
        "entry": [{
            "changes": [{
                "value": {
                    "messages": [{
                        "id": "wamid.audio1",
                        "from": "5511999990000",
                        "type": "audio"
                    }]
                }
            }]
        }]
    })
    .to_string();
    let media_resp = app
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/webhooks/whatsapp")
                .header(header::CONTENT_TYPE, "application/json")
                .header(
                    "x-hub-signature-256",
                    sign_body(&config.whatsapp_app_secret, media_body.as_bytes()),
                )
                .body(Body::from(media_body))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(media_resp.status(), StatusCode::OK);
    let media_json = read_json(media_resp).await;
    assert_eq!(media_json["unsupportedMedia"], 1);
    assert_eq!(media_json["processed"], 1);

    let sent = gateway.sent_messages().await;
    assert_eq!(sent.len(), 2);
}
