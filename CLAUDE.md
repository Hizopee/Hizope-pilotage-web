# Hizope-pilotage-web
Interface de pilotage Hizope (Stripe, modération Gaia). Vue 3 + Vite 8 + axios, JavaScript.

## Commandes
- `npm install` · `npm run dev` · `npm run build` · `npm test` (vitest)

## Conventions
- Code dans `src/`. API : Hizope-pilotage-api. Pas de secret dans le front. CI/CD : `deploy.yml` (`main`).

## Git
- Branche `main` = production (déploiement auto). Travail en branche `feat/…` / `fix/…` puis PR vers `main`, fusionnée par la session architecte ; promotion en prod seulement après audit-securite + accord de Joyce.
- Commits et PR en français, courts. Une PR = une tâche.
- Ne jamais lire ni committer de secret (`.env*`, clés, mots de passe).
