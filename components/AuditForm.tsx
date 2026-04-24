"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

// Schéma de validation Zod pour le formulaire d'audit
const auditFormSchema = z.object({
  // Bloc 1 — Identité
  company_name: z.string().min(1, "Le nom de l'entreprise est requis"),
  website: z
    .string()
    .min(1, "Le site web est requis")
    .url("URL invalide (ex: https://monsite.com)"),
  email: z.string().min(1, "L'email est requis").email("Email invalide"),

  // Bloc 2 — Activité
  what_they_sell: z.string().min(1, "Ce champ est requis"),
  city: z.string().min(1, "La ville est requise"),
  avg_basket: z.coerce.number().min(0, "Doit être un nombre positif"),
  target_audience: z.string().min(1, "La cible client est requise"),

  // Bloc 3 — Différenciation (optionnel)
  competitors: z.string().optional(),
  unique_value: z.string().optional(),
  keywords: z.string().optional(),
});

type AuditFormValues = z.infer<typeof auditFormSchema>;

export function AuditForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuditFormValues>({
    resolver: zodResolver(auditFormSchema),
  });

  // Insertion dans Supabase puis redirection vers la page détail
  const onSubmit = async (data: AuditFormValues) => {
    setSubmitting(true);

    const { data: inserted, error } = await supabase
      .from("audits")
      .insert({
        ...data,
        // Champs optionnels : null si vide pour cohérence DB
        competitors: data.competitors || null,
        unique_value: data.unique_value || null,
        keywords: data.keywords || null,
        status: "pending",
      })
      .select("id")
      .single();

    if (error || !inserted) {
      console.error("Erreur insertion audit:", error);
      toast.error("Erreur lors de la création de l'audit", {
        description: error?.message ?? "Veuillez réessayer",
      });
      setSubmitting(false);
      return;
    }

    toast.success("Audit créé avec succès", {
      description: "Le traitement démarre en arrière-plan.",
    });
    router.push(`/audit/${inserted.id}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* ============================================== */}
      {/* BLOC 1 — Identité */}
      {/* ============================================== */}
      <Card>
        <CardHeader>
          <CardTitle>1. Identité du client</CardTitle>
          <CardDescription>
            Les informations de base de l&apos;entreprise à auditer.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <FormField
            id="company_name"
            label="Nom de l'entreprise"
            error={errors.company_name?.message}
            required
            className="md:col-span-2"
          >
            <Input
              id="company_name"
              placeholder="Ex: Yacht Privilège"
              {...register("company_name")}
            />
          </FormField>

          <FormField
            id="website"
            label="Site web"
            error={errors.website?.message}
            required
          >
            <Input
              id="website"
              type="url"
              placeholder="https://monsite.com"
              {...register("website")}
            />
          </FormField>

          <FormField
            id="email"
            label="Email de réception"
            error={errors.email?.message}
            required
          >
            <Input
              id="email"
              type="email"
              placeholder="contact@monsite.com"
              {...register("email")}
            />
          </FormField>
        </CardContent>
      </Card>

      {/* ============================================== */}
      {/* BLOC 2 — Activité */}
      {/* ============================================== */}
      <Card>
        <CardHeader>
          <CardTitle>2. Activité</CardTitle>
          <CardDescription>
            Décrivez précisément l&apos;activité commerciale.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <FormField
            id="what_they_sell"
            label="Que vendez-vous ?"
            error={errors.what_they_sell?.message}
            required
            className="md:col-span-2"
          >
            <Textarea
              id="what_they_sell"
              rows={2}
              placeholder="Ex: Location de yacht privatisé avec capitaine"
              {...register("what_they_sell")}
            />
          </FormField>

          <FormField
            id="city"
            label="Ville principale"
            error={errors.city?.message}
            required
          >
            <Input
              id="city"
              placeholder="Ex: Marseille"
              {...register("city")}
            />
          </FormField>

          <FormField
            id="avg_basket"
            label="Panier moyen (€)"
            error={errors.avg_basket?.message}
            required
          >
            <Input
              id="avg_basket"
              type="number"
              min="0"
              step="1"
              placeholder="Ex: 2500"
              {...register("avg_basket")}
            />
          </FormField>

          <FormField
            id="target_audience"
            label="Cible client"
            error={errors.target_audience?.message}
            required
            className="md:col-span-2"
          >
            <Textarea
              id="target_audience"
              rows={2}
              placeholder="Ex: Particuliers CSP+ et entreprises pour séminaires"
              {...register("target_audience")}
            />
          </FormField>
        </CardContent>
      </Card>

      {/* ============================================== */}
      {/* BLOC 3 — Différenciation (optionnel) */}
      {/* ============================================== */}
      <Card>
        <CardHeader>
          <CardTitle>
            3. Différenciation{" "}
            <span className="text-sm font-normal text-muted-foreground">
              (optionnel)
            </span>
          </CardTitle>
          <CardDescription>
            Ces champs améliorent la précision de l&apos;audit.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            id="competitors"
            label="Vos 2-3 concurrents directs"
            error={errors.competitors?.message}
          >
            <Textarea
              id="competitors"
              rows={2}
              placeholder="Ex: Yacht Azur, Mediterranean Yachting, Sea Concept"
              {...register("competitors")}
            />
          </FormField>

          <FormField
            id="unique_value"
            label="Ce qui vous rend unique"
            error={errors.unique_value?.message}
          >
            <Textarea
              id="unique_value"
              rows={3}
              placeholder="Ex: Seuls avec un capitaine bilingue, flotte haut de gamme, +10 ans d'expérience..."
              {...register("unique_value")}
            />
          </FormField>

          <FormField
            id="keywords"
            label="Mots-clés / occasions principales"
            error={errors.keywords?.message}
          >
            <Textarea
              id="keywords"
              rows={2}
              placeholder="Ex: EVJF, anniversaire, séminaire, enterrement de vie de garçon"
              {...register("keywords")}
            />
          </FormField>
        </CardContent>
      </Card>

      {/* CTA submit */}
      <div className="flex justify-end">
        <Button
          type="submit"
          variant="gold"
          size="lg"
          disabled={submitting}
          className="min-w-[200px]"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Création...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Lancer l&apos;audit
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

// Composant interne : wrapper Label + champ + message d'erreur
type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
};

function FormField({
  id,
  label,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
