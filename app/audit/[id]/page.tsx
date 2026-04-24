"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  RefreshCw,
  CheckCircle2,
  Loader2,
  Circle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Header } from "@/components/Header";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/utils";
import type { Audit } from "@/lib/types";

// Page détail d'un audit — statut en temps réel via Supabase Realtime
export default function AuditDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [audit, setAudit] = useState<Audit | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // Chargement initial
    const fetchAudit = async () => {
      const { data, error } = await supabase
        .from("audits")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        setNotFound(true);
      } else {
        setAudit(data as Audit);
      }
      setLoading(false);
    };

    fetchAudit();

    // Subscription realtime : on écoute uniquement les updates de CET audit
    const channel = supabase
      .channel(`audit-${id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "audits",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setAudit(payload.new as Audit);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  // Relance un audit en échec en repassant son statut à "pending"
  const handleRetry = async () => {
    if (!audit) return;
    const { error } = await supabase
      .from("audits")
      .update({ status: "pending", error_message: null })
      .eq("id", audit.id);

    if (error) {
      toast.error("Erreur lors de la relance", { description: error.message });
    } else {
      toast.success("Audit relancé");
    }
  };

  if (loading) {
    return (
      <>
        <Header showNewAuditButton={false} />
        <main className="container py-8">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </main>
      </>
    );
  }

  if (notFound || !audit) {
    return (
      <>
        <Header showNewAuditButton={false} />
        <main className="container py-16 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold text-navy">Audit introuvable</h1>
          <p className="mt-2 text-muted-foreground">
            Cet audit n&apos;existe pas ou a été supprimé.
          </p>
          <Button asChild className="mt-6">
            <Link href="/">Retour au tableau de bord</Link>
          </Button>
        </main>
      </>
    );
  }

  return (
    <>
      <Header showNewAuditButton={false} />
      <main className="container max-w-4xl space-y-6 py-8 md:py-12">
        {/* Bouton retour */}
        <Button variant="ghost" size="sm" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Retour au tableau de bord
          </Link>
        </Button>

        {/* Header titre + statut */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-navy md:text-4xl">
              {audit.company_name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Audit créé le {formatDate(audit.created_at)}
            </p>
          </div>
          <StatusBadge status={audit.status} />
        </div>

        {/* Section statut audit (dynamique selon l'état) */}
        <StatusSection audit={audit} onRetry={handleRetry} />

        {/* Section données fournies (récap) */}
        <DataSection audit={audit} />
      </main>
    </>
  );
}

// ============================================================
// Section statut — affichage différent selon audit.status
// ============================================================
type StatusSectionProps = {
  audit: Audit;
  onRetry: () => void;
};

function StatusSection({ audit, onRetry }: StatusSectionProps) {
  if (audit.status === "pending") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Statut de l&apos;audit</CardTitle>
          <CardDescription>En attente de traitement...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 rounded-md bg-muted p-4">
            <Loader2 className="h-5 w-5 animate-spin text-navy" />
            <div>
              <p className="font-medium text-navy">
                L&apos;audit démarrera sous peu
              </p>
              <p className="text-sm text-muted-foreground">
                Durée estimée : 45-60 minutes
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (audit.status === "processing") {
    // Les 3 étapes principales du workflow n8n
    // L'étape active est déduite du champ current_step
    const currentStep = audit.current_step?.toLowerCase() ?? "";
    const step1Done =
      currentStep.includes("test") ||
      currentStep.includes("pdf") ||
      currentStep.includes("requête");
    const step2Done = currentStep.includes("pdf");
    const step3Done = false;

    return (
      <Card>
        <CardHeader>
          <CardTitle>Statut de l&apos;audit</CardTitle>
          <CardDescription>
            Traitement en cours{audit.current_step ? ` : ${audit.current_step}` : "..."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <StepItem
            label="Génération des 30 requêtes"
            state={step1Done ? "done" : "active"}
          />
          <StepItem
            label="Test sur 4 moteurs IA"
            state={step2Done ? "done" : step1Done ? "active" : "pending"}
          />
          <StepItem
            label="Génération du PDF"
            state={step3Done ? "done" : step2Done ? "active" : "pending"}
          />
        </CardContent>
      </Card>
    );
  }

  if (audit.status === "completed") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Audit terminé ✨</CardTitle>
          <CardDescription>
            Votre rapport est prêt à être téléchargé.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Résultats clés */}
          <div className="grid gap-4 sm:grid-cols-2">
            {audit.citation_rate_global !== null && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Citation Rate global
                </p>
                <p className="mt-1 text-3xl font-bold text-navy">
                  {(audit.citation_rate_global * 100).toFixed(1)}%
                </p>
              </div>
            )}
            {audit.top_competitors && audit.top_competitors.length > 0 && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Top concurrents
                </p>
                <ul className="mt-2 space-y-1">
                  {audit.top_competitors.slice(0, 3).map((comp, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="font-medium text-navy">{comp.name}</span>
                      <span className="text-muted-foreground">
                        {(comp.citation_rate * 100).toFixed(0)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Download PDF */}
          {audit.pdf_url && (
            <Button variant="gold" size="lg" asChild className="w-full sm:w-auto">
              <a
                href={audit.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download className="h-4 w-4" />
                Télécharger le PDF complet
              </a>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  // failed
  return (
    <Card className="border-destructive/50">
      <CardHeader>
        <CardTitle className="text-destructive">Audit échoué</CardTitle>
        <CardDescription>
          Une erreur est survenue pendant le traitement.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {audit.error_message && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {audit.error_message}
          </div>
        )}
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          Relancer l&apos;audit
        </Button>
      </CardContent>
    </Card>
  );
}

// Composant : une étape dans la timeline de progression
type StepItemProps = {
  label: string;
  state: "done" | "active" | "pending";
};

function StepItem({ label, state }: StepItemProps) {
  const config = {
    done: {
      Icon: CheckCircle2,
      iconClass: "text-emerald-600",
      textClass: "text-navy font-medium",
    },
    active: {
      Icon: Loader2,
      iconClass: "text-navy animate-spin",
      textClass: "text-navy font-medium",
    },
    pending: {
      Icon: Circle,
      iconClass: "text-muted-foreground",
      textClass: "text-muted-foreground",
    },
  }[state];

  const { Icon } = config;

  return (
    <div className="flex items-center gap-3">
      <Icon className={`h-5 w-5 flex-shrink-0 ${config.iconClass}`} />
      <span className={`text-sm ${config.textClass}`}>{label}</span>
    </div>
  );
}

// ============================================================
// Section données fournies — récap des 10 champs du formulaire
// ============================================================
function DataSection({ audit }: { audit: Audit }) {
  const fields: Array<{ label: string; value: string | number | null }> = [
    { label: "Nom de l'entreprise", value: audit.company_name },
    { label: "Site web", value: audit.website },
    { label: "Email", value: audit.email },
    { label: "Ville", value: audit.city },
    { label: "Panier moyen", value: audit.avg_basket ? `${audit.avg_basket} €` : null },
    { label: "Que vendent-ils", value: audit.what_they_sell },
    { label: "Cible client", value: audit.target_audience },
    { label: "Concurrents", value: audit.competitors },
    { label: "Valeur unique", value: audit.unique_value },
    { label: "Mots-clés", value: audit.keywords },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Données fournies</CardTitle>
        <CardDescription>
          Récapitulatif des informations transmises pour cet audit.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {field.label}
              </dt>
              <dd className="mt-1 text-sm text-navy">
                {field.value ?? (
                  <span className="italic text-muted-foreground">
                    Non renseigné
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
