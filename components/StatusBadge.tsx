import { Badge } from "@/components/ui/badge";
import { Clock, Loader2, CheckCircle2, XCircle } from "lucide-react";
import type { AuditStatus } from "@/lib/types";

// Mapping statut -> label + variant + icône
const STATUS_CONFIG: Record<
  AuditStatus,
  {
    label: string;
    variant: "secondary" | "info" | "success" | "destructive";
    Icon: React.ComponentType<{ className?: string }>;
    animate?: boolean;
  }
> = {
  pending: {
    label: "En attente",
    variant: "secondary",
    Icon: Clock,
  },
  processing: {
    label: "En cours",
    variant: "info",
    Icon: Loader2,
    animate: true,
  },
  completed: {
    label: "Terminé",
    variant: "success",
    Icon: CheckCircle2,
  },
  failed: {
    label: "Échec",
    variant: "destructive",
    Icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: AuditStatus }) {
  const config = STATUS_CONFIG[status];
  const { Icon } = config;

  return (
    <Badge variant={config.variant} className="gap-1.5">
      <Icon className={`h-3 w-3 ${config.animate ? "animate-spin" : ""}`} />
      {config.label}
    </Badge>
  );
}
