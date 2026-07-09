CREATE TABLE shift_applications (
    id BIGSERIAL PRIMARY KEY,
    shift_id BIGINT NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
    worker_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (shift_id, worker_user_id)
);

CREATE INDEX idx_shift_applications_shift_id ON shift_applications(shift_id);
CREATE INDEX idx_shift_applications_worker_user_id ON shift_applications(worker_user_id);