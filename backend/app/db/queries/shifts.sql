-- name: create_shift
INSERT INTO shifts (
    employer_user_id,
    location_id,
    title,
    category,
    shift_date,
    start_time,
    end_time,
    spots_total,
    hourly_rate,
    description,
    requirements,
    dress_code,
    photos,
    status
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
RETURNING *;

-- name: update_shift
UPDATE shifts
SET
    location_id = $3,
    title = $4,
    category = $5,
    shift_date = $6,
    start_time = $7,
    end_time = $8,
    spots_total = $9,
    hourly_rate = $10,
    description = $11,
    requirements = $12,
    dress_code = $13,
    photos = $14,
    status = $15,
    updated_at = NOW()
WHERE id = $1 AND employer_user_id = $2
RETURNING *;

-- name: delete_shift
DELETE FROM shifts
WHERE id = $1 AND employer_user_id = $2;

-- name: get_shift_by_id
SELECT
    s.id,
    s.employer_user_id,
    s.location_id,
    s.title,
    s.category,
    s.shift_date,
    s.start_time,
    s.end_time,
    s.spots_total,
    s.spots_filled,
    s.hourly_rate,
    s.description,
    s.requirements,
    s.dress_code,
    s.photos,
    s.status,
    s.created_at,
    s.updated_at,
    ep.company_name,
    ep.logo_url,
    ep.header_url,
    ep.rating AS company_rating,
    el.name AS location_name,
    el.address AS location_address,
    el.latitude,
    el.longitude
FROM shifts s
JOIN employer_profiles ep ON ep.user_id = s.employer_user_id
JOIN employer_locations el ON el.id = s.location_id
WHERE s.id = $1;

-- name: get_shift_for_employer
SELECT
    s.id,
    s.employer_user_id,
    s.location_id,
    s.title,
    s.category,
    s.shift_date,
    s.start_time,
    s.end_time,
    s.spots_total,
    s.spots_filled,
    s.hourly_rate,
    s.description,
    s.requirements,
    s.dress_code,
    s.photos,
    s.status,
    s.created_at,
    s.updated_at,
    ep.company_name,
    ep.logo_url,
    ep.header_url,
    ep.rating AS company_rating,
    el.name AS location_name,
    el.address AS location_address,
    el.latitude,
    el.longitude
FROM shifts s
JOIN employer_profiles ep ON ep.user_id = s.employer_user_id
JOIN employer_locations el ON el.id = s.location_id
WHERE s.id = $1 AND s.employer_user_id = $2;

-- name: list_employer_shifts
SELECT
    s.id,
    s.employer_user_id,
    s.location_id,
    s.title,
    s.category,
    s.shift_date,
    s.start_time,
    s.end_time,
    s.spots_total,
    s.spots_filled,
    s.hourly_rate,
    s.description,
    s.requirements,
    s.dress_code,
    s.photos,
    s.status,
    s.created_at,
    s.updated_at,
    COALESCE(stats.applications_count, 0) AS applications_count,
    COALESCE(stats.confirmed_count, 0) AS confirmed_count,
    ep.company_name,
    ep.logo_url,
    ep.header_url,
    ep.rating AS company_rating,
    el.name AS location_name,
    el.address AS location_address,
    el.latitude,
    el.longitude
FROM shifts s
JOIN employer_profiles ep ON ep.user_id = s.employer_user_id
JOIN employer_locations el ON el.id = s.location_id
LEFT JOIN (
    SELECT
        shift_id,
        COUNT(*)::INT AS applications_count,
        COUNT(*) FILTER (WHERE status = 'confirmed')::INT AS confirmed_count
    FROM shift_applications
    GROUP BY shift_id
) stats ON stats.shift_id = s.id
WHERE s.employer_user_id = $1
ORDER BY s.shift_date ASC, s.start_time ASC, s.id DESC;

-- name: list_published_shifts
SELECT
    s.id,
    s.employer_user_id,
    s.location_id,
    s.title,
    s.category,
    s.shift_date,
    s.start_time,
    s.end_time,
    s.spots_total,
    s.spots_filled,
    s.hourly_rate,
    s.description,
    s.requirements,
    s.dress_code,
    s.photos,
    s.status,
    s.created_at,
    s.updated_at,
    ep.company_name,
    ep.logo_url,
    ep.header_url,
    ep.rating AS company_rating,
    el.name AS location_name,
    el.address AS location_address,
    el.latitude,
    el.longitude
FROM shifts s
JOIN employer_profiles ep ON ep.user_id = s.employer_user_id
JOIN employer_locations el ON el.id = s.location_id
WHERE s.status = 'published'
ORDER BY s.shift_date ASC, s.start_time ASC, s.id DESC;

-- name: create_shift_application
INSERT INTO shift_applications (
    shift_id,
    worker_user_id,
    status
)
VALUES ($1, $2, 'pending')
ON CONFLICT (shift_id, worker_user_id)
DO UPDATE SET
    status = 'pending',
    updated_at = NOW()
RETURNING *;

-- name: list_shift_applications_for_employer
SELECT
    sa.id,
    sa.shift_id,
    sa.worker_user_id,
    sa.status,
    sa.created_at,
    sa.updated_at,
    wp.first_name,
    wp.last_name,
    wp.birth_date,
    wp.city,
    wp.bio,
    wp.avatar_url,
    u.phone
FROM shift_applications sa
JOIN shifts s ON s.id = sa.shift_id
JOIN worker_profiles wp ON wp.user_id = sa.worker_user_id
JOIN users u ON u.id = sa.worker_user_id
WHERE sa.shift_id = $1
  AND s.employer_user_id = $2
ORDER BY sa.created_at DESC;

-- name: confirm_shift_application
UPDATE shift_applications sa
SET
    status = 'confirmed',
    updated_at = NOW()
FROM shifts s
WHERE sa.shift_id = s.id
  AND sa.shift_id = $1
  AND sa.worker_user_id = $2
  AND s.employer_user_id = $3
RETURNING sa.*;

-- name: list_confirmed_shift_applications_for_employer
SELECT
    sa.id,
    sa.shift_id,
    sa.worker_user_id,
    sa.status,
    sa.created_at,
    sa.updated_at,
    wp.first_name,
    wp.last_name,
    wp.birth_date,
    wp.city,
    wp.bio,
    wp.avatar_url,
    u.phone
FROM shift_applications sa
JOIN shifts s ON s.id = sa.shift_id
JOIN worker_profiles wp ON wp.user_id = sa.worker_user_id
JOIN users u ON u.id = sa.worker_user_id
WHERE sa.shift_id = $1
  AND s.employer_user_id = $2
  AND sa.status = 'confirmed'
ORDER BY sa.updated_at DESC, sa.created_at DESC;

-- name: list_recent_shift_applications_for_employer
SELECT
    sa.id,
    sa.shift_id,
    sa.worker_user_id,
    sa.status,
    sa.created_at,
    sa.updated_at,
    s.title AS shift_title,
    s.shift_date,
    s.start_time,
    s.end_time,
    wp.first_name,
    wp.last_name,
    wp.birth_date,
    wp.city,
    wp.bio,
    wp.avatar_url,
    u.phone
FROM shift_applications sa
JOIN shifts s ON s.id = sa.shift_id
JOIN worker_profiles wp ON wp.user_id = sa.worker_user_id
JOIN users u ON u.id = sa.worker_user_id
WHERE s.employer_user_id = $1
ORDER BY sa.created_at DESC
LIMIT $2;

-- name: get_shift_application_for_worker
SELECT id, shift_id, worker_user_id, status, created_at, updated_at
FROM shift_applications
WHERE shift_id = $1 AND worker_user_id = $2;