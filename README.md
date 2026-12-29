# Gestion Poulailler

Application Android professionnelle hors ligne de gestion d'élevage de poulets de chair.

## Fonctionnalités incluses

- Tableau de bord calculé depuis SQLite.
- Création et consultation des bandes.
- Navigation mobile à cinq onglets.
- Architecture modulaire TypeScript strict.
- Calculs testés pour effectifs, mortalité, FCR et résultat simplifié.
- Workflow GitHub Actions pour compiler un APK release.

## Développement

```sh
npm ci
npm run typecheck
npm test
npx expo start
```

Pour une compilation Android locale :

```sh
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

## Convention FCR

Le FCR est calculé ainsi : quantité d'aliment distribuée (kg) / gain de poids vif (kg).
Cette convention doit être adaptée à la méthode de pesée validée par l'exploitation.

## Limites financières

Le résultat simplifié est recettes moins dépenses. Il ne constitue ni trésorerie,
ni comptabilité complète, ni rentabilité réelle ; les créances, amortissements,
stocks, coûts indirects et coûts non enregistrés ne sont pas compris.

## Stockage

Les données sont stockées localement dans `gestion-poulailler.db` via Expo SQLite.
Les données restent hors ligne sur l'appareil.
