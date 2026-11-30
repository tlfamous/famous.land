-- Keep the short LH codes as internal references while presenting the
-- canonical names everywhere guests and operators see a home.
UPDATE homes
SET public_name = '26 Sunny Cove',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id = 'home_lh1';

UPDATE homes
SET public_name = '63 Pine Eden',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id = 'home_lh2';

UPDATE homes
SET public_name = '25 Sunny Cove',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id = 'home_lh3';
