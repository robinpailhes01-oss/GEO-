# GEO by RobinAI

Mini-SaaS d'audit **GEO** (Generative Engine Optimization) automatisé pour clients.

Robin remplit un formulaire en 10 champs, un workflow n8n s'exécute en arrière-plan (~45-60 min), puis un PDF d'audit est généré automatiquement.

Ce repo contient uniquement le **frontend**. Le workflow n8n sera buildé séparément.

---

## Architecture

```
┌─────────────────┐      ┌──────────────┐      ┌────────────┐
│  Frontend       │      │  Supabase    │      │  n8n       │
│  Next.js 15     │ ───► │  (Postgres + │ ◄─── │  Workflow  │
│  (Vercel)       │      │   Realtime)  │      │            │
└─────────────────┘      └──────────────┘      └────────────┘
       ▲                        │
       │                        │
       └────────── Realtime ────┘
           (updates live du statut)
```

**Flux** :
1. Robin remplit le formulaire sur `/new` → INSERT dans la table `audits` (status = `pending`)
2. n8n écoute les nouveaux audits, les traite, met à jour `status`, `current_step`, `pdf_url`…
3. Le frontend reçoit les updates en temps réel via Supabase Realtime et rafraîchit l'UI

---

## Stack technique

- **Next.js 15** (App Router) + **TypeScript** strict
- **Tailwind CSS** (pas de CSS custom)
- Composants style **shadcn/ui** (Button, Input, Card, Badge…)
- **Supabase** (Postgres + Realtime + Storage)
- **react-hook-form** + **zod** (validation des formulaires)
- **sonner** (toast notifications)
- Hébergement : **Vercel**

---

## Setup local

### Prérequis

- Node.js ≥ 20
- Un projet Supabase actif (https://supabase.com)

### Étapes

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Configurer Supabase**

   Créez le fichier `.env.local` à partir de l'exemple :
   ```bash
   cp .env.local.example .env.local
   ```

   Puis renseignez vos clés Supabase (Settings > API dans le dashboard Supabase) :
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```

3. **Appliquer la migration SQL**

   Dans le **SQL Editor** de Supabase, exécutez le contenu du fichier :
   ```
   supabase/migrations/001_audits_table.sql
   ```

   Cela crée :
   - La table `audits` avec ses 10 champs formulaire + champs workflow
   - Les index de performance
   - Les policies RLS (accès `anon`)
   - L'activation du Realtime sur la table

4. **Lancer le dev server**
   ```bash
   npm run dev
   ```

   L'app est accessible sur `http://localhost:3000`.

---

## Pages

| Route            | Description                                               |
| ---------------- | --------------------------------------------------------- |
| `/`              | Dashboard : liste des audits (Realtime)                   |
| `/new`           | Formulaire de création d'audit (10 champs, 3 blocs)       |
| `/audit/[id]`    | Détail d'un audit + statut temps réel + download PDF      |

---

## Déploiement Vercel

1. Push le repo sur GitHub
2. Sur [vercel.com](https://vercel.com), clique **New Project** et sélectionne le repo
3. Dans **Environment Variables**, ajoute :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Clique **Deploy**

Vercel détecte automatiquement Next.js, aucune autre config nécessaire.

**URL privée** : l'app n'a pas d'authentification pour le moment. Partage simplement l'URL Vercel uniquement aux personnes autorisées. Si l'app devient publique, ajouter une auth (Clerk, Supabase Auth, ou basic HTTP auth via middleware).

---

## Structure des fichiers

```
geo-by-robinai/
├── app/
│   ├── layout.tsx              # Layout racine + Toaster
│   ├── page.tsx                # Dashboard
│   ├── globals.css             # Tailwind + variables CSS
│   ├── new/page.tsx            # Formulaire
│   └── audit/[id]/page.tsx     # Détail
├── components/
│   ├── ui/                     # Primitives style shadcn
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   └── textarea.tsx
│   ├── AuditCard.tsx
│   ├── AuditForm.tsx
│   ├── Header.tsx
│   └── StatusBadge.tsx
├── lib/
│   ├── supabase.ts             # Client Supabase (browser)
│   ├── types.ts                # Types TS (Audit, AuditStatus…)
│   └── utils.ts                # cn(), formatDate()
├── supabase/
│   └── migrations/
│       └── 001_audits_table.sql
├── .env.local.example
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

---

## Prochaine étape : Build du workflow n8n

Le frontend est prêt à recevoir des mises à jour. Le workflow n8n doit :

1. **Trigger** : webhook ou polling Supabase sur `audits WHERE status = 'pending'`
2. **Étape 1** : passer `status` à `processing`, `current_step` à `"Génération des requêtes"`
3. **Étape 2** : générer ~30 requêtes GEO basées sur `what_they_sell`, `city`, `target_audience`, `keywords`
4. **Étape 3** : tester chaque requête sur 4 moteurs IA (ChatGPT, Claude, Gemini, Perplexity)
5. **Étape 4** : calculer `citation_rate_global`, identifier `top_competitors`
6. **Étape 5** : générer le PDF d'audit et l'uploader vers Supabase Storage
7. **Étape 6** : update final avec `status = 'completed'`, `pdf_url`, `completed_at`

En cas d'erreur : `status = 'failed'`, `error_message = ...`.

Le frontend gère déjà la relance manuelle depuis la page `/audit/[id]`.
