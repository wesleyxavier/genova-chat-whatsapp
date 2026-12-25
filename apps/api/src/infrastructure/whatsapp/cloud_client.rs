use async_trait::async_trait;
use serde_json::{json, Value};

use crate::domain::bot::{BotReply, QuickReplyOption, ReplyBlock};
use crate::domain::ports::{PortError, WhatsAppGateway};

const GRAPH_API_VERSION: &str = "v21.0";

#[derive(Clone)]
pub struct WhatsAppCloudClient {
    http: reqwest::Client,
    base_url: String,
    phone_number_id: String,
    access_token: String,
}

impl WhatsAppCloudClient {
    pub fn new(base_url: String, phone_number_id: String, access_token: String) -> Self {
        Self {
            http: reqwest::Client::new(),
            base_url: base_url.trim_end_matches('/').to_string(),
            phone_number_id,
            access_token,
        }
    }

    async fn post_message(&self, payload: Value) -> Result<(), PortError> {
        let url = format!(
            "{}/{GRAPH_API_VERSION}/{}/messages",
            self.base_url, self.phone_number_id
        );

        let response = self
            .http
            .post(&url)
            .bearer_auth(&self.access_token)
            .json(&payload)
            .send()
            .await
            .map_err(|e| PortError::External(format!("whatsapp request failed: {e}")))?;

        if !response.status().is_success() {
            let status = response.status();
            return Err(PortError::External(format!(
                "whatsapp api returned HTTP {status}"
            )));
        }

        Ok(())
    }

    fn build_quick_replies_payload(
        recipient: &str,
        prompt: &str,
        options: &[QuickReplyOption],
    ) -> Value {
        if options.len() <= 3 {
            let buttons: Vec<Value> = options
                .iter()
                .map(|opt| {
                    json!({
                        "type": "reply",
                        "reply": {
                            "id": opt.id,
                            "title": truncate_chars(&opt.label, 20),
                        }
                    })
                })
                .collect();

            json!({
                "messaging_product": "whatsapp",
                "to": recipient,
                "type": "interactive",
                "interactive": {
                    "type": "button",
                    "body": { "text": prompt },
                    "action": { "buttons": buttons }
                }
            })
        } else {
            let rows: Vec<Value> = options
                .iter()
                .take(10)
                .map(|opt| {
                    json!({
                        "id": opt.id,
                        "title": truncate_chars(&opt.label, 24),
                    })
                })
                .collect();

            json!({
                "messaging_product": "whatsapp",
                "to": recipient,
                "type": "interactive",
                "interactive": {
                    "type": "list",
                    "body": { "text": prompt },
                    "action": {
                        "button": "Menu",
                        "sections": [{
                            "title": "Options",
                            "rows": rows
                        }]
                    }
                }
            })
        }
    }
}

#[async_trait]
impl WhatsAppGateway for WhatsAppCloudClient {
    async fn send_reply(&self, recipient: &str, reply: &BotReply) -> Result<(), PortError> {
        for block in &reply.messages {
            match block {
                ReplyBlock::Text { text } => {
                    let payload = json!({
                        "messaging_product": "whatsapp",
                        "to": recipient,
                        "type": "text",
                        "text": { "body": text }
                    });
                    self.post_message(payload).await?;
                }
                ReplyBlock::QuickReplies { prompt, options } => {
                    if !options.is_empty() {
                        let payload = Self::build_quick_replies_payload(recipient, prompt, options);
                        self.post_message(payload).await?;
                    }
                }
                ReplyBlock::ContactCard {
                    name,
                    phone,
                    wa_url,
                    description,
                } => {
                    let contact_payload = json!({
                        "messaging_product": "whatsapp",
                        "to": recipient,
                        "type": "contacts",
                        "contacts": [{
                            "name": {
                                "formatted_name": name,
                                "first_name": name,
                            },
                            "phones": [{
                                "phone": phone,
                                "type": "WORK"
                            }],
                            "org": {
                                "company": name,
                                "title": description
                            }
                        }]
                    });
                    self.post_message(contact_payload).await?;

                    if !wa_url.is_empty() {
                        let link_payload = json!({
                            "messaging_product": "whatsapp",
                            "to": recipient,
                            "type": "text",
                            "text": {
                                "body": format!("{name}: {wa_url}")
                            }
                        });
                        self.post_message(link_payload).await?;
                    }
                }
            }
        }

        Ok(())
    }
}

fn truncate_chars(input: &str, max_chars: usize) -> String {
    input.chars().take(max_chars).collect()
}
