-- OSN EPG Database Schema

-- Channels table
CREATE TABLE IF NOT EXISTS channels (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    aliases TEXT[], -- Array of alternate names
    osn_id VARCHAR(100) UNIQUE,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Programs table
CREATE TABLE IF NOT EXISTS programs (
    id SERIAL PRIMARY KEY,
    channel_id INTEGER NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    type VARCHAR(50), -- movie, series, episode, show, sport, news
    description TEXT,
    season INTEGER,
    episode INTEGER,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    date DATE NOT NULL,
    raw_data JSONB, -- Store original data for debugging
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Program search table for full-text search
CREATE TABLE IF NOT EXISTS program_search (
    program_id INTEGER PRIMARY KEY REFERENCES programs(id) ON DELETE CASCADE,
    searchable_title TEXT NOT NULL,
    searchable_description TEXT,
    tsv_title tsvector,
    tsv_description tsvector
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_programs_title ON programs USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_programs_title_ilike ON programs (LOWER(title));
CREATE INDEX IF NOT EXISTS idx_programs_date ON programs(date);
CREATE INDEX IF NOT EXISTS idx_programs_channel_id ON programs(channel_id);
CREATE INDEX IF NOT EXISTS idx_programs_start_time ON programs(start_time);
CREATE INDEX IF NOT EXISTS idx_programs_type ON programs(type);
CREATE INDEX IF NOT EXISTS idx_programs_channel_date ON programs(channel_id, date);
CREATE INDEX IF NOT EXISTS idx_programs_date_start ON programs(date, start_time);

-- Full-text search indexes
CREATE INDEX IF NOT EXISTS idx_program_search_tsv_title ON program_search USING gin(tsv_title);
CREATE INDEX IF NOT EXISTS idx_program_search_tsv_description ON program_search USING gin(tsv_description);

-- Enable pg_trgm extension for fuzzy matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_channels_updated_at BEFORE UPDATE ON channels
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_programs_updated_at BEFORE UPDATE ON programs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to update search vectors
CREATE OR REPLACE FUNCTION update_program_search_vectors()
RETURNS TRIGGER AS $$
BEGIN
    NEW.tsv_title := to_tsvector('english', NEW.searchable_title);
    NEW.tsv_description := to_tsvector('english', COALESCE(NEW.searchable_description, ''));
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_program_search_tsv BEFORE INSERT OR UPDATE ON program_search
    FOR EACH ROW EXECUTE FUNCTION update_program_search_vectors();

-- Create view for easy program searching
CREATE OR REPLACE VIEW v_programs_with_search AS
SELECT 
    p.id,
    p.title,
    p.type,
    p.description,
    p.season,
    p.episode,
    p.start_time,
    p.end_time,
    p.date,
    c.name as channel_name,
    c.id as channel_id,
    ps.searchable_title,
    ps.tsv_title,
    ps.tsv_description
FROM programs p
LEFT JOIN channels c ON p.channel_id = c.id
LEFT JOIN program_search ps ON p.id = ps.program_id
WHERE c.active = true;
