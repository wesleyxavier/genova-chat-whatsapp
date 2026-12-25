pub mod application;
pub mod domain;
pub mod infrastructure;
pub mod presentation;

#[cfg(test)]
mod unit_tests {
    use std::sync::Arc;
    use std::time::Duration;

    use async_trait::async_trait;

    use crate::application::process_message::ProcessMessageUseCase;
    use crate::domain::bot::{Channel, IncomingMessage, Locale, ReplyBlock, ReplySource};
    use crate::domain::church::{ChurchProfile, FaqEntry};
    use crate::domain::ports::{AiResponderPort, PortError};
    use crate::infrastructure::ai::noop_responder::NoopAiResponder;
    use crate::infrastructure::memory::{InMemoryKnowledgeRepository, InMemorySessionStore};
    use crate::infrastructure::whatsapp::signature::verify_whatsapp_signature;

    use hmac::{Hmac, Mac};
    use sha2::Sha256;

    struct StaticAiResponder(Option<String>);

    #[async_trait]
    impl AiResponderPort for StaticAiResponder {
        async fn generate_reply(
            &self,
            _question: &str,
            _locale: Locale,
            _church: &ChurchProfile,
            _faq_context: &[FaqEntry],
        ) -> Result<Option<String>, PortError> {
            Ok(self.0.clone())
        }
    }

    struct FailingAiResponder;

    #[async_trait]
    impl AiResponderPort for FailingAiResponder {
        async fn generate_reply(
            &self,
            _question: &str,
            _locale: Locale,
            _church: &ChurchProfile,
            _faq_context: &[FaqEntry],
        ) -> Result<Option<String>, PortError> {
            Err(PortError::External("upstream 503".to_string()))
        }
    }

    struct SlowAiResponder;

    #[async_trait]
    impl AiResponderPort for SlowAiResponder {
        async fn generate_reply(
            &self,
            _question: &str,
            _locale: Locale,
            _church: &ChurchProfile,
            _faq_context: &[FaqEntry],
        ) -> Result<Option<String>, PortError> {
            tokio::time::sleep(Duration::from_secs(10)).await;
            Ok(Some("too late".to_string()))
        }
    }

    struct CountingAiResponder(Arc<tokio::sync::Mutex<usize>>);

    #[async_trait]
    impl AiResponderPort for CountingAiResponder {
        async fn generate_reply(
            &self,
            _question: &str,
            _locale: Locale,
            _church: &ChurchProfile,
            _faq_context: &[FaqEntry],
        ) -> Result<Option<String>, PortError> {
            let mut count = self.0.lock().await;
            *count += 1;
            Ok(Some("ai answer".to_string()))
        }
    }

    fn make_use_case(
        ai: Arc<dyn AiResponderPort>,
        secretary_number: &str,
        ai_enabled: bool,
    ) -> ProcessMessageUseCase {
        ProcessMessageUseCase::new(
            Arc::new(InMemoryKnowledgeRepository::new()),
            Arc::new(InMemorySessionStore::default()),
            ai,
            secretary_number.to_string(),
            ai_enabled,
        )
    }

    #[tokio::test]
    async fn bot_engine_returns_root_menu_on_welcome_and_reset() {
        let uc = make_use_case(Arc::new(NoopAiResponder), "", false);

        let welcome = uc
            .build_welcome("s1".to_string(), Channel::Web, Locale::PtBr)
            .await
            .unwrap();
        assert_eq!(welcome.source, ReplySource::Menu);
        assert_eq!(welcome.next_state, "root_menu");

        for cmd in ["menu", "0", "inicio", "help"] {
            let reply = uc
                .execute(IncomingMessage {
                    session_id: "s1".to_string(),
                    channel: Channel::Web,
                    text: cmd.to_string(),
                    action_id: None,
                    locale: Locale::PtBr,
                })
                .await
                .unwrap();
            assert_eq!(reply.source, ReplySource::Menu);
            assert_eq!(reply.next_state, "root_menu");
        }
    }

    #[tokio::test]
    async fn bot_engine_matches_menu_option_by_number_and_action() {
        let uc = make_use_case(Arc::new(NoopAiResponder), "", false);

        let by_num = uc
            .execute(IncomingMessage {
                session_id: "s2".to_string(),
                channel: Channel::Web,
                text: "1".to_string(),
                action_id: None,
                locale: Locale::PtBr,
            })
            .await
            .unwrap();
        assert_eq!(by_num.source, ReplySource::Menu);
        assert_eq!(by_num.next_state, "schedules");

        let by_action = uc
            .execute(IncomingMessage {
                session_id: "s2".to_string(),
                channel: Channel::Web,
                text: "".to_string(),
                action_id: Some("address".to_string()),
                locale: Locale::EnUs,
            })
            .await
            .unwrap();
        assert_eq!(by_action.source, ReplySource::Menu);
        assert_eq!(by_action.next_state, "address");
    }

    #[tokio::test]
    async fn bot_engine_handles_invalid_option_with_ai_disabled() {
        let uc = make_use_case(Arc::new(StaticAiResponder(Some("unused".into()))), "", false);
        let reply = uc
            .execute(IncomingMessage {
                session_id: "s3".to_string(),
                channel: Channel::Web,
                text: "xyzzy unknown question 999".to_string(),
                action_id: None,
                locale: Locale::PtBr,
            })
            .await
            .unwrap();
        assert_eq!(reply.source, ReplySource::Fallback);
        assert_eq!(reply.next_state, "root_menu");
    }

    #[tokio::test]
    async fn bot_engine_faq_matches_without_calling_ai() {
        let calls = Arc::new(tokio::sync::Mutex::new(0usize));
        let uc = make_use_case(Arc::new(CountingAiResponder(Arc::clone(&calls))), "", true);

        let reply = uc
            .execute(IncomingMessage {
                session_id: "s4".to_string(),
                channel: Channel::Web,
                text: "Tem estacionamento gratuito?".to_string(),
                action_id: None,
                locale: Locale::PtBr,
            })
            .await
            .unwrap();

        assert_eq!(reply.source, ReplySource::Faq);
        assert_eq!(*calls.lock().await, 0);
    }

    #[tokio::test]
    async fn bot_engine_ai_fallback_happy_path_and_error_degradation() {
        let uc_ok = make_use_case(
            Arc::new(StaticAiResponder(Some("Resposta da IA.".to_string()))),
            "",
            true,
        );
        let ok_reply = uc_ok
            .execute(IncomingMessage {
                session_id: "s5".to_string(),
                channel: Channel::Web,
                text: "Qual o tema da serie deste mes?".to_string(),
                action_id: None,
                locale: Locale::PtBr,
            })
            .await
            .unwrap();
        assert_eq!(ok_reply.source, ReplySource::Ai);

        let uc_err = make_use_case(Arc::new(FailingAiResponder), "", true);
        let err_reply = uc_err
            .execute(IncomingMessage {
                session_id: "s5".to_string(),
                channel: Channel::Web,
                text: "Qual o tema da serie deste mes?".to_string(),
                action_id: None,
                locale: Locale::PtBr,
            })
            .await
            .unwrap();
        assert_eq!(err_reply.source, ReplySource::Fallback);
    }

    #[tokio::test]
    async fn bot_engine_ai_timeout_degrades_gracefully() {
        let uc = make_use_case(Arc::new(SlowAiResponder), "", true);
        let reply = uc
            .execute(IncomingMessage {
                session_id: "s6".to_string(),
                channel: Channel::Web,
                text: "Pergunta sem FAQ que aciona IA lenta".to_string(),
                action_id: None,
                locale: Locale::EnUs,
            })
            .await
            .unwrap();
        assert_eq!(reply.source, ReplySource::Fallback);
    }

    #[tokio::test]
    async fn bot_engine_handoff_with_and_without_secretary_number() {
        let uc_with = make_use_case(Arc::new(NoopAiResponder), "+55 11 98888-7777", false);
        for locale in [Locale::PtBr, Locale::EnUs, Locale::EsEs] {
            let reply = uc_with
                .execute(IncomingMessage {
                    session_id: "s7".to_string(),
                    channel: Channel::Web,
                    text: "secretaria".to_string(),
                    action_id: None,
                    locale,
                })
                .await
                .unwrap();
            assert_eq!(reply.source, ReplySource::Handoff);
            assert!(reply.messages.iter().any(|block| matches!(
                block,
                ReplyBlock::ContactCard { wa_url, .. } if wa_url == "https://wa.me/5511988887777"
            )));
        }

        let uc_without = make_use_case(Arc::new(NoopAiResponder), "", false);
        let fallback_handoff = uc_without
            .execute(IncomingMessage {
                session_id: "s7".to_string(),
                channel: Channel::Web,
                text: "falar com pessoa".to_string(),
                action_id: None,
                locale: Locale::PtBr,
            })
            .await
            .unwrap();
        assert_eq!(fallback_handoff.source, ReplySource::Handoff);
        assert!(!fallback_handoff
            .messages
            .iter()
            .any(|block| matches!(block, ReplyBlock::ContactCard { .. })));
    }

    #[test]
    fn whatsapp_signature_verification_checks_hmac_sha256() {
        let secret = "test-webhook-secret";
        let payload = br#"{"entry":[]}"#;

        let mut mac = Hmac::<Sha256>::new_from_slice(secret.as_bytes()).unwrap();
        mac.update(payload);
        let valid_sig = format!("sha256={}", hex::encode(mac.finalize().into_bytes()));

        assert!(verify_whatsapp_signature(secret, Some(&valid_sig), payload));
        assert!(!verify_whatsapp_signature(
            secret,
            Some("sha256=0000000000000000000000000000000000000000000000000000000000000000"),
            payload
        ));
        assert!(!verify_whatsapp_signature(secret, None, payload));
    }
}
