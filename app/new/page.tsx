import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { AuditForm } from "@/components/AuditForm";
import { Button } from "@/components/ui/button";

// Page de création d'audit : formulaire à 3 blocs (identité, activité, différenciation)
export default function NewAuditPage() {
  return (
    <>
      <Header showNewAuditButton={false} />
      <main className="container max-w-3xl py-8 md:py-12">
        {/* Bouton retour */}
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Retour au tableau de bord
          </Link>
        </Button>

        {/* Titre page */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Nouvel audit GEO
          </h1>
          <p className="mt-2 text-muted-foreground">
            Remplissez les informations ci-dessous. L&apos;audit sera généré
            automatiquement en 45-60 minutes.
          </p>
        </div>

        <AuditForm />
      </main>
    </>
  );
}
