import Link from "next/link";
import { ArrowRight, Download, Globe } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/utils";
import type { Audit } from "@/lib/types";

type AuditCardProps = {
  audit: Audit;
};

export function AuditCard({ audit }: AuditCardProps) {
  return (
    <Card className="group flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="line-clamp-1">{audit.company_name}</CardTitle>
          <StatusBadge status={audit.status} />
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Globe className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="line-clamp-1">{audit.website}</span>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="text-xs text-muted-foreground">
          Créé le {formatDate(audit.created_at)}
        </p>
        {audit.status === "completed" && audit.citation_rate_global !== null && (
          <div className="mt-3 rounded-md bg-muted p-3">
            <p className="text-xs font-medium text-muted-foreground">
              Citation Rate global
            </p>
            <p className="mt-0.5 text-2xl font-bold text-navy">
              {(audit.citation_rate_global * 100).toFixed(1)}%
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-2">
        <Button variant="outline" size="sm" asChild className="flex-1">
          <Link href={`/audit/${audit.id}`}>
            Voir détails
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
        {audit.status === "completed" && audit.pdf_url && (
          <Button variant="gold" size="sm" asChild>
            <a href={audit.pdf_url} target="_blank" rel="noopener noreferrer">
              <Download className="h-3.5 w-3.5" />
              PDF
            </a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
