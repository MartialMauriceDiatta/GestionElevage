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
npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease
```

Le workflow GitHub Actions utilise Node.js 22.14.0, npm 10.9.2 et Java 17.
Il vérifie les types, les tests, puis génère et construit l'APK avec les dépendances
exactes du `package-lock.json`.

### Signature Android

Le workflow CI produit une APK **release non signée**. Une APK non signée ne peut pas
être distribuée comme application Android de production.

Pour une installation ou publication privée, utiliser une keystore protégée et
configurer la signature via GitHub Secrets (chemin temporaire de la keystore,
alias, mots de passe et chemins vers `android/app/build.gradle`). Ne jamais committer
la keystore ni les mots de passe. Cette configuration ne doit être activée qu'après
validation du stockage des secrets dans GitHub Actions.

Pour une publication via Expo Application Services, préférer `eas build --platform
android --profile production` avec les identifiants EAS et la gestion des credentials
EAS. Les identifiants de signature ne sont pas configurés dans ce dépôt.

### Audit des dépendances

`npm audit --omit=dev` a identifié 8 vulnérabilités de production : 6 modérées et
2 élevées. Elles proviennent notamment de `css-what`/`domutils` via
`react-native-svg` et de `minimatch` via Expo. Aucun correctif compatible sans
changement majeur n'est disponible ; `npm audit fix --force` proposerait notamment
Expo 52, incompatible avec ce projet Expo 58. Les dépendances ne sont donc pas
forcées vers une version majeure dans cette intervention.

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
