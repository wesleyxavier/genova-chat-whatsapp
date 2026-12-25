-- Initial bot knowledge schema for genova-chat-whatsapp
-- All tables enable Row Level Security (RLS). Backend connects with a privileged role or service key.

CREATE TABLE IF NOT EXISTS church_profile (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    street TEXT NOT NULL,
    city TEXT NOT NULL,
    maps_url TEXT NOT NULL,
    whatsapp_bot_url TEXT NOT NULL,
    secretary_name TEXT NOT NULL,
    secretary_phone TEXT NOT NULL DEFAULT '',
    schedules JSONB NOT NULL DEFAULT '[]'::jsonb,
    announcements JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_nodes (
    id TEXT PRIMARY KEY,
    option_number SMALLINT,
    label_pt_br TEXT NOT NULL,
    label_en_us TEXT NOT NULL,
    label_es_es TEXT NOT NULL,
    response_pt_br TEXT NOT NULL,
    response_en_us TEXT NOT NULL,
    response_es_es TEXT NOT NULL,
    sort_order SMALLINT NOT NULL DEFAULT 0,
    is_handoff BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faq_entries (
    id TEXT PRIMARY KEY,
    keywords TEXT[] NOT NULL DEFAULT '{}'::text[],
    question_pt_br TEXT NOT NULL,
    answer_pt_br TEXT NOT NULL,
    answer_en_us TEXT NOT NULL,
    answer_es_es TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bot_events (
    id UUID PRIMARY KEY,
    channel TEXT NOT NULL,
    session_key TEXT NOT NULL,
    source TEXT NOT NULL,
    next_state TEXT NOT NULL,
    locale TEXT NOT NULL DEFAULT 'pt-BR',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE church_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_events ENABLE ROW LEVEL SECURITY;

-- Placeholder seed data (replace via church admin or migration update)
INSERT INTO church_profile (
    id,
    name,
    tagline,
    street,
    city,
    maps_url,
    whatsapp_bot_url,
    secretary_name,
    secretary_phone,
    schedules,
    announcements
) VALUES (
    1,
    'Igreja Exemplo da Comunidade',
    'Um lugar de fe, acolhimento e servico.',
    'Rua das Flores, 123 - Centro',
    'Sao Paulo - SP',
    'https://maps.google.com/?q=Rua+das+Flores+123+Sao+Paulo',
    'https://wa.me/5511999999999',
    'Secretaria da Igreja',
    '',
    '[
        {"id": "sun-morning", "day": "Domingo", "time": "09:30", "title": "Culto da Familia (Manha)"},
        {"id": "sun-evening", "day": "Domingo", "time": "18:30", "title": "Culto de Celebracao"},
        {"id": "wed-prayer", "day": "Quarta-feira", "time": "20:00", "title": "Reuniao de Oracao e Estudo Biblico"}
    ]'::jsonb,
    '[
        {"id": "ann-welcome", "title": "Bem-vindo!", "body": "Nosso novo canal de atendimento automatizado esta disponivel para informar horarios, endereco e avisos.", "date": "2026-12-25"},
        {"id": "ann-groups", "title": "Pequenos Grupos", "body": "Inscricoes abertas na secretaria para os pequenos grupos nos bairros.", "date": "2026-12-20"}
    ]'::jsonb
) ON CONFLICT (id) DO NOTHING;

INSERT INTO menu_nodes (
    id,
    option_number,
    label_pt_br,
    label_en_us,
    label_es_es,
    response_pt_br,
    response_en_us,
    response_es_es,
    sort_order,
    is_handoff,
    active
) VALUES
(
    'schedules',
    1,
    'Horarios de cultos',
    'Service schedules',
    'Horarios de cultos',
    E'Nossos horarios de culto:\n- Domingo: 09:30 (Culto da Familia) e 18:30 (Culto de Celebracao)\n- Quarta-feira: 20:00 (Oracao e Estudo Biblico)',
    E'Our service schedules:\n- Sunday: 09:30 (Family Service) and 18:30 (Celebration Service)\n- Wednesday: 20:00 (Prayer and Bible Study)',
    E'Nuestros horarios de culto:\n- Domingo: 09:30 (Culto de la Familia) y 18:30 (Culto de Celebracion)\n- Miercoles: 20:00 (Oracion y Estudio Biblico)',
    1,
    FALSE,
    TRUE
),
(
    'address',
    2,
    'Endereco e mapa',
    'Address and map',
    'Direccion y mapa',
    E'Estamos localizados em: Rua das Flores, 123 - Centro, Sao Paulo - SP.\nMapa: https://maps.google.com/?q=Rua+das+Flores+123+Sao+Paulo',
    E'We are located at: Rua das Flores, 123 - Centro, Sao Paulo - SP.\nMap: https://maps.google.com/?q=Rua+das+Flores+123+Sao+Paulo',
    E'Estamos ubicados en: Rua das Flores, 123 - Centro, Sao Paulo - SP.\nMapa: https://maps.google.com/?q=Rua+das+Flores+123+Sao+Paulo',
    2,
    FALSE,
    TRUE
),
(
    'announcements',
    3,
    'Avisos da semana',
    'Weekly announcements',
    'Avisos de la semana',
    E'Avisos recentes:\n- Bem-vindo ao nosso novo canal de atendimento automatizado.\n- Pequenos Grupos: inscricoes abertas na secretaria.',
    E'Recent announcements:\n- Welcome to our new automated support channel.\n- Small Groups: registrations are open at the church office.',
    E'Avisos recientes:\n- Bienvenido a nuestro nuevo canal de atencion automatizada.\n- Grupos Pequenos: inscripciones abiertas en la secretaria.',
    3,
    FALSE,
    TRUE
),
(
    'offering',
    4,
    'Dizimos e ofertas',
    'Tithes and offerings',
    'Diezmos y ofrendas',
    E'Para informacoes oficiais sobre contribuicoes, consulte a secretaria presencialmente ou pelo canal oficial.\nNunca enviamos pedidos de transferencia por numeros desconhecidos.',
    E'For official information on contributions, contact the church office in person or through the official channel.\nWe never request transfers from unknown numbers.',
    E'Para informacion oficial sobre contribuciones, consulta la secretaria en persona o por el canal oficial.\nNunca solicitamos transferencias desde numeros desconocidos.',
    4,
    FALSE,
    TRUE
),
(
    'handoff',
    5,
    'Falar com a secretaria',
    'Talk to the office',
    'Hablar con la secretaria',
    'Encaminhando o contato oficial da secretaria.',
    'Sharing the official church office contact.',
    'Compartiendo el contacto oficial de la secretaria.',
    5,
    TRUE,
    TRUE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO faq_entries (
    id,
    keywords,
    question_pt_br,
    answer_pt_br,
    answer_en_us,
    answer_es_es,
    active
) VALUES
(
    'faq-parking',
    ARRAY['estacionamento', 'estacionar', 'carro', 'parking', 'estacionamiento'],
    'Ha estacionamento no local?',
    'Temos vagas de estacionamento gratuitas em frente ao templo e em rua lateral com apoio de voluntarios.',
    'We offer free parking spaces in front of the church and on the side street with volunteer assistance.',
    'Contamos con estacionamiento gratuito frente al templo y en la calle lateral con apoyo de voluntarios.',
    TRUE
),
(
    'faq-kids',
    ARRAY['crianca', 'criancas', 'infantil', 'kids', 'ministerio infantil', 'ninos'],
    'Ha programacao para criancas?',
    'Sim! O ministerio infantil funciona durante os cultos de domingo para criancas de 2 a 11 anos.',
    'Yes! Kids ministry runs during Sunday services for children ages 2 to 11.',
    'Si! El ministerio infantil funciona durante los cultos de domingo para ninos de 2 a 11 anos.',
    TRUE
),
(
    'faq-baptism',
    ARRAY['batismo', 'batizar', 'baptism', 'bautismo', 'membresia'],
    'Como funciona o batismo?',
    'As classes de batismo acontecem a cada trimestre. Fale com a secretaria para saber a proxima turma.',
    'Baptism classes take place every quarter. Contact the church office for the next group.',
    'Las clases de bautismo se realizan cada trimestre. Habla con la secretaria para conocer la proxima fecha.',
    TRUE
),
(
    'faq-live',
    ARRAY['online', 'transmissao', 'ao vivo', 'youtube', 'live', 'stream', 'vivo'],
    'Os cultos sao transmitidos ao vivo?',
    'Sim, os cultos de domingo a noite tambem sao transmitidos ao vivo nos canais oficiais da igreja.',
    'Yes, Sunday evening services are also livestreamed on the church official channels.',
    'Si, los cultos del domingo por la noche tambien se transmiten en vivo por los canales oficiales.',
    TRUE
)
ON CONFLICT (id) DO NOTHING;
