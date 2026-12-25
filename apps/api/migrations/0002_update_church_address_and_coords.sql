-- Update church address to Igreja Presbiteriana do Jardim Alvorada (Maringá - PR)
-- and add optional latitude/longitude columns for OpenStreetMap + Leaflet embedding.

ALTER TABLE church_profile
    ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

UPDATE church_profile
SET
    name = 'Igreja Presbiteriana do Jardim Alvorada',
    street = 'Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada)',
    city = 'Maringá - PR, CEP 87033-450',
    maps_url = 'https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450',
    latitude = -23.40089,
    longitude = -51.92129,
    updated_at = NOW()
WHERE id = 1;

UPDATE menu_nodes
SET
    response_pt_br = E'Estamos localizados em: Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada), Maringá - PR, CEP 87033-450.\nMapa: https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450',
    response_en_us = E'We are located at: Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada), Maringá - PR, ZIP 87033-450.\nMap: https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450',
    response_es_es = E'Estamos ubicados en: Alameda Dr. João Paulino, 106 - Zona 24 (Jardim Alvorada), Maringá - PR, CEP 87033-450.\nMapa: https://www.google.com/maps/search/?api=1&query=Igreja+Presbiteriana+do+Jardim+Alvorada,+Alameda+Dr.+Joao+Paulino,+106,+Maringa+-+PR,+87033-450',
    updated_at = NOW()
WHERE id = 'address';
