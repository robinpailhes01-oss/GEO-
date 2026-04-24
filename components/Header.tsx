import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, Plus } from "lucide-react";

// Header global de l'application
// Affiche le logo/branding + CTA "Nouvel audit" (optionnel via prop)
type HeaderProps = {
  showNewAuditButton?: boolean;
};

export function Header({ showNewAuditButton = true }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo / branding */}
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy">
            <Sparkles className="h-5 w-5 text-gold" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold text-navy">GEO</span>
            <span className="-mt-0.5 text-[10px] font-medium uppercase tracking-wider text-gold">
              by RobinAI
            </span>
          </div>
        </Link>

        {/* CTA nouvel audit */}
        {showNewAuditButton && (
          <Button variant="gold" asChild>
            <Link href="/new">
              <Plus className="h-4 w-4" />
              Nouvel audit
            </Link>
          </Button>
        )}
      </div>
    </header>
  );
}
