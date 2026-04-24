-- ============================================================
-- Migration 001 : Création de la table `audits`
-- Projet : GEO by RobinAI
-- ============================================================
-- Cette table stocke tous les audits GEO créés via le frontend.
-- Le workflow n8n écoute les INSERT (status = 'pending') et met
-- à jour les colonnes status, current_step, pdf_url, etc.
-- ============================================================

-- Table principale
CREATE TABLE IF NOT EXISTS audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,

  -- Données du formulaire (10 champs)
  company_name TEXT NOT NULL,
  website TEXT NOT NULL,
  email TEXT NOT NULL,
  what_they_sell TEXT NOT NULL,
  city TEXT NOT NULL,
  avg_basket NUMERIC,
  target_audience TEXT,
  competitors TEXT,
  unique_value TEXT,
  keywords TEXT,

  -- Statut du workflow n8n
  status TEXT CHECK (status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
  current_step TEXT,
  error_message TEXT,

  -- Résultats (renseignés par n8n à la fin du traitement)
  pdf_url TEXT,
  citation_rate_global NUMERIC,
  top_competitors JSONB,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Index pour optimiser les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_audits_status ON audits(status);
CREATE INDEX IF NOT EXISTS idx_audits_created ON audits(created_at DESC);

-- ============================================================
-- Row Level Security (RLS) — à activer selon le contexte
-- ============================================================
-- Pour l'instant, l'app n'a pas d'auth (URL privée).
-- La policy ci-dessous autorise tout le monde à lire/écrire
-- via la clé anon. Adapter quand l'auth sera en place.
-- ============================================================

ALTER TABLE audits ENABLE ROW LEVEL SECURITY;

-- Lecture publique (anon role)
CREATE POLICY "Allow anon read audits"
  ON audits FOR SELECT
  TO anon
  USING (true);

-- Écriture publique (anon role) — création d'audits depuis le formulaire
CREATE POLICY "Allow anon insert audits"
  ON audits FOR INSERT
  TO anon
  WITH CHECK (true);

-- Update autorisé (pour relancer un audit failed depuis le frontend)
CREATE POLICY "Allow anon update audits"
  ON audits FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- Activation du Realtime pour la table audits
-- ============================================================
-- Nécessaire pour que le frontend reçoive les événements
-- INSERT / UPDATE / DELETE en temps réel via websocket.

ALTER PUBLICATION supabase_realtime ADD TABLE audits;
