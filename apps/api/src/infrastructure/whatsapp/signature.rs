use hmac::{Hmac, Mac};
use sha2::Sha256;
use subtle::ConstantTimeEq;

type HmacSha256 = Hmac<Sha256>;

pub fn verify_whatsapp_signature(app_secret: &str, signature_header: Option<&str>, body: &[u8]) -> bool {
    if app_secret.is_empty() {
        return false;
    }

    let Some(header) = signature_header else {
        return false;
    };

    let Some(hex_sig) = header.trim().strip_prefix("sha256=") else {
        return false;
    };

    let Ok(provided_bytes) = hex::decode(hex_sig) else {
        return false;
    };

    let Ok(mut mac) = HmacSha256::new_from_slice(app_secret.as_bytes()) else {
        return false;
    };

    mac.update(body);
    let expected = mac.finalize().into_bytes();

    if provided_bytes.len() != expected.len() {
        return false;
    }

    bool::from(expected.as_slice().ct_eq(provided_bytes.as_slice()))
}

pub fn constant_time_str_eq(expected: &str, provided: &str) -> bool {
    if expected.is_empty() || expected.len() != provided.len() {
        return false;
    }
    bool::from(expected.as_bytes().ct_eq(provided.as_bytes()))
}
