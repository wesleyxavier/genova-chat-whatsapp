use std::collections::{HashMap, HashSet};
use std::sync::Arc;
use std::time::{Duration, Instant};

use async_trait::async_trait;
use tokio::sync::Mutex;

use crate::domain::bot::{BotEvent, BotReply, SessionState};
use crate::domain::church::{
    AddressInfo, Announcement, ChurchProfile, FaqEntry, MenuNode, SecretaryContact,
    ServiceSchedule, SocialLinks,
};
use crate::domain::ports::{
    IdempotencyStore, KnowledgeRepository, PortError, RateLimitDecision, RateLimiter,
    SessionStore, WhatsAppGateway,
};

pub fn default_church_profile() -> ChurchProfile {
    ChurchProfile {
        name: "Igreja Presbiteriana do Jardim Alvorada".to_string(),
        tagline: "Um lugar de fe, acolhimento e servico.".to_string(),
        address: AddressInfo {
            street: "Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada)".to_string(),
            city: "Maringá - PR, CEP 87033-450".to_string(),
            maps_url: "https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450".to_string(),
            latitude: Some(-23.40089),
            longitude: Some(-51.92129),
        },
        schedules: vec![
            ServiceSchedule {
                id: "sun-morning".to_string(),
                day: "Domingo".to_string(),
                time: "09:30".to_string(),
                title: "Culto da Familia (Manha)".to_string(),
            },
            ServiceSchedule {
                id: "sun-evening".to_string(),
                day: "Domingo".to_string(),
                time: "18:30".to_string(),
                title: "Culto de Celebracao".to_string(),
            },
            ServiceSchedule {
                id: "wed-prayer".to_string(),
                day: "Quarta-feira".to_string(),
                time: "20:00".to_string(),
                title: "Reuniao de Oracao e Estudo Biblico".to_string(),
            },
        ],
        announcements: vec![
            Announcement {
                id: "ann-welcome".to_string(),
                title: "Bem-vindo!".to_string(),
                body: "Nosso novo canal de atendimento automatizado esta disponivel para informar horarios, endereco e avisos.".to_string(),
                date: "2026-12-25".to_string(),
            },
            Announcement {
                id: "ann-groups".to_string(),
                title: "Pequenos Grupos".to_string(),
                body: "Inscricoes abertas na secretaria para os pequenos grupos nos bairros.".to_string(),
                date: "2026-12-20".to_string(),
            },
        ],
        whatsapp_bot_url: "https://wa.me/5511999999999".to_string(),
        secretary: SecretaryContact {
            name: "Secretaria da Igreja".to_string(),
            phone: String::new(),
            wa_url: String::new(),
        },
        social_links: SocialLinks {
            facebook_url: "https://www.facebook.com/ipbalvorada.mga/?locale=pt_BR".to_string(),
            instagram_url: "https://www.instagram.com/ipbalvorada.mga/".to_string(),
            youtube_url: "https://www.youtube.com/c/IPBdoJardimAlvorada".to_string(),
        },
    }
}

pub fn default_menu_nodes() -> Vec<MenuNode> {
    vec![
        MenuNode {
            id: "schedules".to_string(),
            option_number: Some(1),
            label_pt_br: "Horarios de cultos".to_string(),
            label_en_us: "Service schedules".to_string(),
            label_es_es: "Horarios de cultos".to_string(),
            response_pt_br: "Nossos horarios de culto:\n- Domingo: 09:30 (Culto da Familia) e 18:30 (Culto de Celebracao)\n- Quarta-feira: 20:00 (Oracao e Estudo Biblico)".to_string(),
            response_en_us: "Our service schedules:\n- Sunday: 09:30 (Family Service) and 18:30 (Celebration Service)\n- Wednesday: 20:00 (Prayer and Bible Study)".to_string(),
            response_es_es: "Nuestros horarios de culto:\n- Domingo: 09:30 (Culto de la Familia) y 18:30 (Culto de Celebracion)\n- Miercoles: 20:00 (Oracion y Estudio Biblico)".to_string(),
            sort_order: 1,
            is_handoff: false,
        },
        MenuNode {
            id: "address".to_string(),
            option_number: Some(2),
            label_pt_br: "Endereco e mapa".to_string(),
            label_en_us: "Address and map".to_string(),
            label_es_es: "Direccion y mapa".to_string(),
            response_pt_br: "Estamos localizados em: Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada), Maringá - PR, CEP 87033-450.\nMapa: https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450".to_string(),
            response_en_us: "We are located at: Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada), Maringá - PR, ZIP 87033-450.\nMap: https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450".to_string(),
            response_es_es: "Estamos ubicados en: Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada), Maringá - PR, CEP 87033-450.\nMapa: https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450".to_string(),
            sort_order: 2,
            is_handoff: false,
        },
        MenuNode {
            id: "announcements".to_string(),
            option_number: Some(3),
            label_pt_br: "Avisos da semana".to_string(),
            label_en_us: "Weekly announcements".to_string(),
            label_es_es: "Avisos de la semana".to_string(),
            response_pt_br: "Avisos recentes:\n- Bem-vindo ao nosso novo canal de atendimento automatizado.\n- Pequenos Grupos: inscricoes abertas na secretaria.".to_string(),
            response_en_us: "Recent announcements:\n- Welcome to our new automated support channel.\n- Small Groups: registrations are open at the church office.".to_string(),
            response_es_es: "Avisos recientes:\n- Bienvenido a nuestro nuevo canal de atencion automatizada.\n- Grupos Pequenos: inscripciones abiertas en la secretaria.".to_string(),
            sort_order: 3,
            is_handoff: false,
        },
        MenuNode {
            id: "offering".to_string(),
            option_number: Some(4),
            label_pt_br: "Dizimos e ofertas".to_string(),
            label_en_us: "Tithes and offerings".to_string(),
            label_es_es: "Diezmos y ofrendas".to_string(),
            response_pt_br: "Para informacoes oficiais sobre contribuicoes, consulte a secretaria presencialmente ou pelo canal oficial.\nNunca enviamos pedidos de transferencia por numeros desconhecidos.".to_string(),
            response_en_us: "For official information on contributions, contact the church office in person or through the official channel.\nWe never request transfers from unknown numbers.".to_string(),
            response_es_es: "Para informacion oficial sobre contribuciones, consulta la secretaria en persona o por el canal oficial.\nNunca solicitamos transferencias desde numeros desconocidos.".to_string(),
            sort_order: 4,
            is_handoff: false,
        },
        MenuNode {
            id: "handoff".to_string(),
            option_number: Some(5),
            label_pt_br: "Falar com a secretaria".to_string(),
            label_en_us: "Talk to the office".to_string(),
            label_es_es: "Hablar con la secretaria".to_string(),
            response_pt_br: "Encaminhando o contato oficial da secretaria.".to_string(),
            response_en_us: "Sharing the official church office contact.".to_string(),
            response_es_es: "Compartiendo el contacto oficial de la secretaria.".to_string(),
            sort_order: 5,
            is_handoff: true,
        },
    ]
}

pub fn default_faq_entries() -> Vec<FaqEntry> {
    vec![
        FaqEntry {
            id: "faq-parking".to_string(),
            keywords: vec![
                "estacionamento".to_string(),
                "estacionar".to_string(),
                "carro".to_string(),
                "parking".to_string(),
                "estacionamiento".to_string(),
            ],
            question_pt_br: "Ha estacionamento no local?".to_string(),
            answer_pt_br: "Temos vagas de estacionamento gratuitas em frente ao templo e em rua lateral com apoio de voluntarios.".to_string(),
            answer_en_us: "We offer free parking spaces in front of the church and on the side street with volunteer assistance.".to_string(),
            answer_es_es: "Contamos con estacionamiento gratuito frente al templo y en la calle lateral con apoyo de voluntarios.".to_string(),
        },
        FaqEntry {
            id: "faq-kids".to_string(),
            keywords: vec![
                "crianca".to_string(),
                "criancas".to_string(),
                "infantil".to_string(),
                "kids".to_string(),
                "ministerio infantil".to_string(),
                "ninos".to_string(),
            ],
            question_pt_br: "Ha programacao para criancas?".to_string(),
            answer_pt_br: "Sim! O ministerio infantil funciona durante os cultos de domingo para criancas de 2 a 11 anos.".to_string(),
            answer_en_us: "Yes! Kids ministry runs during Sunday services for children ages 2 to 11.".to_string(),
            answer_es_es: "Si! El ministerio infantil funciona durante los cultos de domingo para ninos de 2 a 11 anos.".to_string(),
        },
        FaqEntry {
            id: "faq-baptism".to_string(),
            keywords: vec![
                "batismo".to_string(),
                "batizar".to_string(),
                "baptism".to_string(),
                "bautismo".to_string(),
                "membresia".to_string(),
            ],
            question_pt_br: "Como funciona o batismo?".to_string(),
            answer_pt_br: "As classes de batismo acontecem a cada trimestre. Fale com a secretaria para saber a proxima turma.".to_string(),
            answer_en_us: "Baptism classes take place every quarter. Contact the church office for the next group.".to_string(),
            answer_es_es: "Las clases de bautismo se realizan cada trimestre. Habla con la secretaria para conocer la proxima fecha.".to_string(),
        },
        FaqEntry {
            id: "faq-live".to_string(),
            keywords: vec![
                "online".to_string(),
                "transmissao".to_string(),
                "ao vivo".to_string(),
                "youtube".to_string(),
                "live".to_string(),
                "stream".to_string(),
                "vivo".to_string(),
            ],
            question_pt_br: "Os cultos sao transmitidos ao vivo?".to_string(),
            answer_pt_br: "Sim, os cultos de domingo a noite tambem sao transmitidos ao vivo nos canais oficiais da igreja.".to_string(),
            answer_en_us: "Yes, Sunday evening services are also livestreamed on the church official channels.".to_string(),
            answer_es_es: "Si, los cultos del domingo por la noche tambien se transmiten en vivo por los canales oficiales.".to_string(),
        },
    ]
}

#[derive(Clone)]
pub struct InMemoryKnowledgeRepository {
    profile: ChurchProfile,
    nodes: Vec<MenuNode>,
    faqs: Vec<FaqEntry>,
    events: Arc<Mutex<Vec<BotEvent>>>,
}

impl Default for InMemoryKnowledgeRepository {
    fn default() -> Self {
        Self {
            profile: default_church_profile(),
            nodes: default_menu_nodes(),
            faqs: default_faq_entries(),
            events: Arc::new(Mutex::new(Vec::new())),
        }
    }
}

impl InMemoryKnowledgeRepository {
    pub fn new() -> Self {
        Self::default()
    }

    pub async fn recorded_events(&self) -> Vec<BotEvent> {
        self.events.lock().await.clone()
    }
}

#[async_trait]
impl KnowledgeRepository for InMemoryKnowledgeRepository {
    async fn get_church_profile(&self) -> Result<ChurchProfile, PortError> {
        Ok(self.profile.clone())
    }

    async fn list_menu_nodes(&self) -> Result<Vec<MenuNode>, PortError> {
        Ok(self.nodes.clone())
    }

    async fn list_faq_entries(&self) -> Result<Vec<FaqEntry>, PortError> {
        Ok(self.faqs.clone())
    }

    async fn record_bot_event(&self, event: &BotEvent) -> Result<(), PortError> {
        self.events.lock().await.push(event.clone());
        Ok(())
    }
}

#[derive(Clone, Default)]
pub struct InMemorySessionStore {
    sessions: Arc<Mutex<HashMap<String, SessionState>>>,
}

#[async_trait]
impl SessionStore for InMemorySessionStore {
    async fn get_session(&self, session_id: &str) -> Result<Option<SessionState>, PortError> {
        Ok(self.sessions.lock().await.get(session_id).cloned())
    }

    async fn save_session(&self, state: &SessionState) -> Result<(), PortError> {
        self.sessions
            .lock()
            .await
            .insert(state.session_id.clone(), state.clone());
        Ok(())
    }
}

#[derive(Clone, Default)]
pub struct InMemoryIdempotencyStore {
    seen: Arc<Mutex<HashSet<String>>>,
}

#[async_trait]
impl IdempotencyStore for InMemoryIdempotencyStore {
    async fn claim_message_id(&self, message_id: &str) -> Result<bool, PortError> {
        Ok(self.seen.lock().await.insert(message_id.to_string()))
    }
}

#[derive(Clone, Default)]
pub struct InMemoryRateLimiter {
    buckets: Arc<Mutex<HashMap<String, (u32, Instant)>>>,
}

#[async_trait]
impl RateLimiter for InMemoryRateLimiter {
    async fn check_and_increment(
        &self,
        key: &str,
        max_per_minute: u32,
    ) -> Result<RateLimitDecision, PortError> {
        let mut buckets = self.buckets.lock().await;
        let now = Instant::now();
        let window = Duration::from_secs(60);

        let entry = buckets.entry(key.to_string()).or_insert((0, now));
        if now.duration_since(entry.1) >= window {
            entry.0 = 0;
            entry.1 = now;
        }

        if entry.0 >= max_per_minute {
            let elapsed = now.duration_since(entry.1).as_secs();
            let retry_after = 60u64.saturating_sub(elapsed).max(1);
            return Ok(RateLimitDecision {
                allowed: false,
                retry_after_secs: retry_after,
            });
        }

        entry.0 += 1;
        Ok(RateLimitDecision {
            allowed: true,
            retry_after_secs: 0,
        })
    }
}

#[derive(Clone, Default)]
pub struct MockWhatsAppGateway {
    sent: Arc<Mutex<Vec<(String, BotReply)>>>,
}

impl MockWhatsAppGateway {
    pub fn new() -> Self {
        Self::default()
    }

    pub async fn sent_messages(&self) -> Vec<(String, BotReply)> {
        self.sent.lock().await.clone()
    }
}

#[async_trait]
impl WhatsAppGateway for MockWhatsAppGateway {
    async fn send_reply(&self, recipient: &str, reply: &BotReply) -> Result<(), PortError> {
        self.sent
            .lock()
            .await
            .push((recipient.to_string(), reply.clone()));
        Ok(())
    }
}
