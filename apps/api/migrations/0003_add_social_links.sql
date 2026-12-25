-- Add official social media links for Igreja Presbiteriana do Jardim Alvorada.

ALTER TABLE church_profile
    ADD COLUMN IF NOT EXISTS facebook_url TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS instagram_url TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS youtube_url TEXT NOT NULL DEFAULT '';

UPDATE church_profile
SET
    facebook_url = 'https://www.facebook.com/ipbalvorada.mga/?locale=pt_BR',
    instagram_url = 'https://www.instagram.com/ipbalvorada.mga/',
    youtube_url = 'https://www.youtube.com/c/IPBdoJardimAlvorada',
    updated_at = NOW()
WHERE id = 1;
