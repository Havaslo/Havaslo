-- name: get_worker_profile
SELECT
    wp.user_id,
    wp.first_name,
    wp.last_name,
    wp.middle_name,
    wp.birth_date,
    wp.city,
    wp.bio,
    wp.avatar_url,
    wp.created_at,
    wp.updated_at,
    u.phone
FROM worker_profiles wp
JOIN users u ON u.id = wp.user_id
WHERE wp.user_id = $1;

-- name: ensure_worker_profile
INSERT INTO worker_profiles (
    user_id,
    first_name,
    last_name
)
SELECT
    u.id,
    '',
    ''
FROM users u
WHERE u.id = $1
ON CONFLICT (user_id) DO NOTHING
RETURNING *;

-- name: upsert_worker_profile
INSERT INTO worker_profiles (
    user_id,
    first_name,
    last_name,
    middle_name,
    birth_date,
    city,
    bio,
    avatar_url
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (user_id)
DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    middle_name = EXCLUDED.middle_name,
    birth_date = EXCLUDED.birth_date,
    city = EXCLUDED.city,
    bio = EXCLUDED.bio,
    avatar_url = EXCLUDED.avatar_url,
    updated_at = NOW()
RETURNING *;