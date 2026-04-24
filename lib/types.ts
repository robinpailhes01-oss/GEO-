// Types TypeScript pour la table `audits` (miroir du schéma Supabase)

export type AuditStatus = "pending" | "processing" | "completed" | "failed";

export type TopCompetitor = {
  name: string;
  citation_rate: number;
};

export type Audit = {
  id: string;
  client_id: string | null;

  // Données du formulaire (10 champs)
  company_name: string;
  website: string;
  email: string;
  what_they_sell: string;
  city: string;
  avg_basket: number | null;
  target_audience: string | null;
  competitors: string | null;
  unique_value: string | null;
  keywords: string | null;

  // Statut workflow
  status: AuditStatus;
  current_step: string | null;
  error_message: string | null;

  // Résultats (renseignés par n8n)
  pdf_url: string | null;
  citation_rate_global: number | null;
  top_competitors: TopCompetitor[] | null;

  created_at: string;
  completed_at: string | null;
};

// Payload envoyé depuis le formulaire vers Supabase
export type NewAuditInput = Omit<
  Audit,
  | "id"
  | "client_id"
  | "status"
  | "current_step"
  | "error_message"
  | "pdf_url"
  | "citation_rate_global"
  | "top_competitors"
  | "created_at"
  | "completed_at"
>;
