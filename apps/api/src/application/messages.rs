use crate::domain::bot::Locale;

pub fn welcome_text(church_name: &str, locale: Locale) -> String {
    match locale {
        Locale::PtBr => format!(
            "Ola! Bem-vindo ao atendimento automatizado da {church_name}. Como posso ajudar hoje?"
        ),
        Locale::EnUs => format!(
            "Hello! Welcome to the automated assistant for {church_name}. How can I help you today?"
        ),
        Locale::EsEs => format!(
            "Hola! Bienvenido a la atencion automatizada de {church_name}. Como puedo ayudarte hoy?"
        ),
    }
}

pub fn menu_prompt(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Escolha uma opcao abaixo ou digite sua pergunta:",
        Locale::EnUs => "Choose an option below or type your question:",
        Locale::EsEs => "Elige una opcion abajo o escribe tu pregunta:",
    }
}

pub fn follow_up_prompt(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Posso ajudar com mais alguma coisa?",
        Locale::EnUs => "Can I help with anything else?",
        Locale::EsEs => "Puedo ayudarte con algo mas?",
    }
}

pub fn back_to_menu_label(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Voltar ao menu",
        Locale::EnUs => "Back to menu",
        Locale::EsEs => "Volver al menu",
    }
}

pub fn handoff_label(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Falar com a secretaria",
        Locale::EnUs => "Talk to the office",
        Locale::EsEs => "Hablar con la secretaria",
    }
}

pub fn handoff_intro(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Voce pode falar diretamente com nossa secretaria pelo contato oficial abaixo:",
        Locale::EnUs => "You can reach our church office directly using the official contact below:",
        Locale::EsEs => "Puedes comunicarte directamente con nuestra secretaria en el contacto oficial de abajo:",
    }
}

pub fn handoff_description(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Atendimento humano oficial da secretaria.",
        Locale::EnUs => "Official human support from the church office.",
        Locale::EsEs => "Atencion humana oficial de la secretaria.",
    }
}

pub fn handoff_unavailable(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "No momento, o numero direto da secretaria nao esta configurado. Por favor, procure a secretaria presencialmente durante os cultos ou aguarde a atualizacao do canal oficial.",
        Locale::EnUs => "The direct church office number is not configured right now. Please visit the office during service hours or wait for the official channel update.",
        Locale::EsEs => "En este momento, el numero directo de la secretaria no esta configurado. Por favor, acude a la secretaria durante los cultos o espera la actualizacion del canal oficial.",
    }
}

pub fn fallback_text(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Nao encontrei uma resposta exata para essa mensagem. Voce pode escolher uma opcao do menu ou falar com a secretaria.",
        Locale::EnUs => "I could not find an exact answer for that message. You can choose a menu option or talk to the church office.",
        Locale::EsEs => "No encontre una respuesta exacta para ese mensaje. Puedes elegir una opcion del menu o hablar con la secretaria.",
    }
}

pub fn ai_unavailable_text(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "Nosso assistente inteligente esta indisponivel no momento. Escolha uma opcao do menu abaixo ou fale com a secretaria.",
        Locale::EnUs => "Our smart assistant is temporarily unavailable. Choose a menu option below or talk to the church office.",
        Locale::EsEs => "Nuestro asistente inteligente no esta disponible en este momento. Elige una opcion del menu o habla con la secretaria.",
    }
}

pub fn unsupported_media_text(locale: Locale) -> &'static str {
    match locale {
        Locale::PtBr => "No momento eu entendo apenas mensagens de texto. Por favor, digite sua duvida ou escolha uma opcao abaixo.",
        Locale::EnUs => "Right now I can only understand text messages. Please type your question or choose an option below.",
        Locale::EsEs => "Por ahora solo entiendo mensajes de texto. Por favor, escribe tu duda o elige una opcion abajo.",
    }
}

pub fn normalize_text(input: &str) -> String {
    input
        .trim()
        .to_lowercase()
        .chars()
        .map(|ch| match ch {
            'á' | 'à' | 'â' | 'ã' | 'ä' => 'a',
            'é' | 'è' | 'ê' | 'ë' => 'e',
            'í' | 'ì' | 'î' | 'ï' => 'i',
            'ó' | 'ò' | 'ô' | 'õ' | 'ö' => 'o',
            'ú' | 'ù' | 'û' | 'ü' => 'u',
            'ç' => 'c',
            'ñ' => 'n',
            other => other,
        })
        .collect()
}

pub fn sanitize_phone_digits(raw: &str) -> String {
    raw.chars().filter(|c| c.is_ascii_digit()).collect()
}

pub fn build_wa_url(phone: &str) -> String {
    let digits = sanitize_phone_digits(phone);
    if digits.is_empty() {
        String::new()
    } else {
        format!("https://wa.me/{digits}")
    }
}
