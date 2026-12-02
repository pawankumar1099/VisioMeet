CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS meetings (
    id SERIAL PRIMARY KEY,
    host_id INTEGER NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    room_code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agendas (
    id SERIAL PRIMARY KEY,
    meeting_id INTEGER NOT NULL UNIQUE REFERENCES meetings(id) ON DELETE CASCADE,
    content TEXT NOT NULL DEFAULT '',
    last_updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    meeting_id INTEGER NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS graphic_assets (
    id SERIAL PRIMARY KEY,
    keyword TEXT NOT NULL UNIQUE,
    asset_url TEXT NOT NULL,
    asset_type TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO graphic_assets (keyword, asset_url, asset_type)
VALUES
    ('hello', '👋', 'emoji'),
    ('star', '⭐', 'emoji'),
    ('heart', '❤️', 'emoji'),
    ('fire', '🔥', 'emoji'),
    ('party', '🎉', 'emoji'),
    ('clap', '👏', 'emoji'),
    ('wow', '🤩', 'emoji')
ON CONFLICT (keyword) DO NOTHING;

CREATE TABLE IF NOT EXISTS meeting_triggers (
    id SERIAL PRIMARY KEY,
    meeting_id INTEGER NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    triggered_by INTEGER NOT NULL REFERENCES users(id),
    keyword TEXT NOT NULL,
    asset_url TEXT NOT NULL,
    x_coordinate DOUBLE PRECISION NOT NULL,
    y_coordinate DOUBLE PRECISION NOT NULL,
    triggered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);