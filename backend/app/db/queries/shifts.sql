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
    ep.photos AS company_photos,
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
    ep.photos AS company_photos,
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
    ep.company_name,
    ep.logo_url,
    ep.header_url,
    ep.photos AS company_photos,
    ep.rating AS company_rating,
    el.name AS location_name,
    el.address AS location_address,
    el.latitude,
    el.longitude
FROM shifts s
JOIN employer_profiles ep ON ep.user_id = s.employer_user_id
JOIN employer_locations el ON el.id = s.location_id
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
    ep.photos AS company_photos,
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