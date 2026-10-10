# BizBot IA

Un assistant IA que les petites entreprises (restaurants, salons, garages, boutiques…) ajoutent à leur site en une ligne de code. Il répond aux questions des clients 24h/24 et **récupère les demandes de réservation, de commande ou de devis** (nom + téléphone) dans un tableau de bord.

Modèle économique visé : abonnement mensuel par entreprise (ex. 29 €/mois pour 500 messages).

## Fonctionnalités

- **Page de vente** (`/`) avec présentation et tarifs.
- **Création d'un assistant** (`/creer`) : l'entreprise renseigne horaires, adresse, prix, FAQ, ton, couleur.
- **Tableau de bord** (`/dashboard/<id>#key=<clé>`) : test du bot, code d'intégration, liste des contacts récupérés, modification des informations, compteur de messages.
- **Widget** (`/widget.js`) : bulle de chat à coller sur n'importe quel site (WordPress, Wix, Shopify, HTML).
- **Lien direct** (`/embed/<id>`) : à partager sur WhatsApp / Instagram pour les entreprises sans site.
- **Quota mensuel** de messages par assistant pour maîtriser les coûts d'IA.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis renseigner ANTHROPIC_API_KEY
npm run dev
```

Ouvrir http://localhost:3000. Sans Supabase, les données sont enregistrées dans `.data/db.json`.

## Mettre en ligne (Vercel + Supabase)

1. Créer un projet sur [supabase.com](https://supabase.com), ouvrir l'éditeur SQL et exécuter `supabase/schema.sql`.
2. Importer ce dépôt sur [vercel.com](https://vercel.com).
3. Ajouter les variables d'environnement : `ANTHROPIC_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (et éventuellement `BIZBOT_MODEL`, `BIZBOT_MONTHLY_LIMIT`).
4. Déployer.

## Coûts de l'IA

Le modèle par défaut est `claude-opus-5-5` (4 $ / 20 $ par million de jetons en entrée / sortie), avec un effort de réflexion bas pour des réponses rapides. Pour réduire fortement le coût par message, mettre `BIZBOT_MODEL=claude-haiku-5-5` (0,10 $ / 0,50 $), à tester d'abord sur quelques vraies conversations. Les informations de l'entreprise sont mises en cache entre les messages (prompt caching).

## Prochaines étapes

- Paiement des abonnements (Stripe, ou Mobile Money via FedaPay / CinetPay en Afrique de l'Ouest).
- Comptes utilisateurs (Supabase Auth) à la place du lien d'administration secret.
- Notification par e-mail ou WhatsApp à chaque nouveau contact.
- Connexion directe à WhatsApp Business.
