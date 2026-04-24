"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileSearch, Plus } from "lucide-react";
import { Header } from "@/components/Header";
import { AuditCard } from "@/components/AuditCard";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import type { Audit } from "@/lib/types";

// Dashboard — liste de tous les audits, avec update temps réel via Supabase Realtime
export default function DashboardPage() {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Chargement initial
    const fetchAudits = async () => {
      const { data, error } = await supabase
        .from("audits")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erreur lors du chargement des audits:", error);
      } else if (data) {
        setAudits(data as Audit[]);
      }
      setLoading(false);
    };

    fetchAudits();

    // 2. Subscription temps réel : écoute INSERT/UPDATE/DELETE sur la table audits
    const channel = supabase
      .channel("audits-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "audits" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setAudits((prev) => [payload.new as Audit, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setAudits((prev) =>
              prev.map((a) =>
                a.id === (payload.new as Audit).id
                  ? (payload.new as Audit)
                  : a,
              ),
            );
          } else if (payload.eventType === "DELETE") {
            setAudits((prev) =>
              prev.filter((a) => a.id !== (payload.old as Audit).id),
            );
          }
        },
      )
      .subscribe();

    // Cleanup : désabonnement à l'unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <>
      <Header />
      <main className="container py-8 md:py-12">
        {/* Titre page */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Tableau de bord
          </h1>
          <p className="mt-2 text-muted-foreground">
            Gérez et suivez vos audits GEO clients en temps réel.
          </p>
        </div>

        {/* États : loading / empty / liste */}
        {loading ? (
          <LoadingGrid />
        ) : audits.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {audits.map((audit) => (
              <AuditCard key={audit.id} audit={audit} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

// Squelettes pendant le chargement
function LoadingGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-52 animate-pulse rounded-xl border bg-muted/50"
        />
      ))}
    </div>
  );
}

// État vide : aucun audit encore
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-white py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-50">
        <FileSearch className="h-8 w-8 text-gold-500" />
      </div>
      <h2 className="text-xl font-semibold text-navy">Aucun audit encore</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Lancez votre premier audit GEO en quelques clics. Remplissez un
        formulaire, le reste est automatisé.
      </p>
      <Button variant="gold" asChild className="mt-6">
        <Link href="/new">
          <Plus className="h-4 w-4" />
          Créer mon premier audit
        </Link>
      </Button>
    </div>
  );
}
