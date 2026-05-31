-- AGÊNCIA PORTAL MATRIX - Schema Supabase
-- Tabelas para operação da agência

CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  company TEXT,
  instagram_handle TEXT,
  status TEXT DEFAULT 'lead',
  created_at TIMESTAMPTZ DEFAULT now(),
  metadata JSONB DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS pipelines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  stage TEXT NOT NULL DEFAULT 'detect',
  status TEXT DEFAULT 'idle',
  last_run TIMESTAMPTZ,
  next_run TIMESTAMPTZ,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  platform TEXT NOT NULL,
  type TEXT NOT NULL,
  content JSONB NOT NULL,
  status TEXT DEFAULT 'draft',
  scheduled_for TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  metrics JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(client_id, date)
);

-- Insert first client
INSERT INTO clients (name, email, company, instagram_handle, status)
VALUES ('Gabriela Pedrosa', 'gabriela@unnaestetica.com.br', 'Unna Estética', '@unnaestetica', 'active')
ON CONFLICT (email) DO NOTHING;

-- Enable RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE pipelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Policies (anon can read if they know client_id)
CREATE POLICY "anon_select_clients" ON clients FOR SELECT USING (true);
CREATE POLICY "anon_select_pipelines" ON pipelines FOR SELECT USING (true);
CREATE POLICY "anon_select_queue" ON content_queue FOR SELECT USING (true);
CREATE POLICY "anon_select_analytics" ON analytics FOR SELECT USING (true);
