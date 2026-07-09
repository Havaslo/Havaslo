-- name: upsert_user_by_phone
INSERT INTO users (phone, updated_at)
VALUES ($1, NOW())
ON CONFLICT (phone)
DO UPDATE SET updated_at = NOW()
RETURNING id, phone, created_at, updated_at;

-- name: insert_user_role
INSERT INTO user_roles (user_id, role)
VALUES ($1, $2)
ON CONFLICT (user_id, role) DO NOTHING;

-- name: list_user_roles
SELECT role
FROM user_roles
WHERE user_id = $1
ORDER BY role ASC;