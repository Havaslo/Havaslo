-- name: get_employer_profile
SELECT
    ep.user_id,
    ep.company_name,
    ep.inn,
    ep.description,
    ep.logo_url,
    ep.header_url,
    CASE
        WHEN EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = CURRENT_SCHEMA()
              AND table_name = 'employer_profiles'
              AND column_name = 'photos'
        )
        THEN COALESCE(to_jsonb(ep)->'photos', '[]'::jsonb)
        ELSE '[]'::jsonb
    END AS photos,
    ep.rating,
    ep.reviews_count,
    ep.shifts_published_count,
    ep.joined_at,
    ep.created_at,
    ep.updated_at,
    u.phone
FROM employer_profiles ep
JOIN users u ON u.id = ep.user_id
WHERE ep.user_id = $1;

-- name: ensure_employer_profile
INSERT INTO employer_profiles (
    user_id,
    company_name,
    inn,
    description,
    logo_url,
    header_url
)
SELECT
    u.id,
    '',
    '',
    NULL,
    NULL,
    NULL
FROM users u
WHERE u.id = $1
ON CONFLICT (user_id) DO NOTHING
RETURNING *;

-- name: upsert_employer_profile
INSERT INTO employer_profiles (
    user_id,
    company_name,
    inn,
    description,
    logo_url,
    header_url,
    photos
)
VALUES ($1, $2, $3, $4, $5, $6, $7)
ON CONFLICT (user_id)
DO UPDATE SET
    company_name = EXCLUDED.company_name,
    inn = EXCLUDED.inn,
    description = EXCLUDED.description,
    logo_url = EXCLUDED.logo_url,
    header_url = EXCLUDED.header_url,
    photos = EXCLUDED.photos,
    updated_at = NOW()
RETURNING *;

-- name: list_employer_locations
SELECT
    id,
    employer_user_id,
    name,
    address,
    latitude,
    longitude,
    created_at,
    updated_at
FROM employer_locations
WHERE employer_user_id = $1
ORDER BY created_at ASC, id ASC;

-- name: create_employer_location
INSERT INTO employer_locations (
    employer_user_id,
    name,
    address,
    latitude,
    longitude
)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: update_employer_location
UPDATE employer_locations
SET
    name = $2,
    address = $3,
    latitude = $4,
    longitude = $5,
    updated_at = NOW()
WHERE id = $1 AND employer_user_id = $6
RETURNING *;

-- name: get_employer_location
SELECT
    id,
    employer_user_id,
    name,
    address,
    latitude,
    longitude,
    created_at,
    updated_at
FROM employer_locations
WHERE id = $1 AND employer_user_id = $2;