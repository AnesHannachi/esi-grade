# ESI-Grade

Calculateur de moyennes pour les étudiants de l'ESI (École nationale Supérieure d'Informatique).
Saisissez vos notes de contrôle, obtenez vos moyennes par module, par UE et par semestre, ainsi qu'une estimation des crédits acquis.

## Fonctionnalités

- **Programme officiel par niveau** : 1CP (S1, S2), 2CP (S3, S4) et 1CS (S1, S2), organisé en UE (fondamentale, méthodologique, transversale, découverte) avec codes de modules, coefficients et crédits. La 2CS est annoncée comme bientôt disponible.
- **Saisie des notes par UE** : chaque module propose ses contrôles par défaut (CI, CC, CF, TP, TD), chacun avec sa couleur. Le type et la pondération de chaque contrôle sont modifiables, et on peut en ajouter jusqu'à 6.
- **Sauvegarde automatique** : les notes sont conservées dans le navigateur (`localStorage`) et survivent à un rafraîchissement. Elles ne sont jamais envoyées ni placées dans l'URL. Un bouton « Tout effacer » remet le semestre à zéro.
- **Validation** : notes entre 0 et 20, total des pondérations égal à 100 %. Le bouton « Compléter le module suivant » amène directement au premier champ manquant.
- **Résultats** :
  - moyenne générale et mention ;
  - décision du semestre (validé / non validé) ;
  - moyenne de chaque UE et crédits acquis estimés selon la règle LMD ;
  - graphiques animés (notes par module, profil radar, distribution des notes).
- **Export** : relevé en Excel (`.xlsx` : résumé, UE, détail, classement) ou en PDF (A4).
- **Thème clair / sombre** : choix mémorisé, mode sombre par défaut.
- **Responsive** : interface pensée pour mobile (zones tactiles de 44px, pas de zoom automatique sur iOS) et pour desktop.

> Les crédits affichés sont une estimation. Seule la délibération officielle fait foi.
>
> Les pondérations des contrôles de 1CP, 2CP et 1CS S2 sont indicatives : un bandeau le rappelle dans le formulaire.

## Démarrage

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000).

Autres commandes :

```bash
npm run build   # build de production (télécharge les polices Google : connexion requise)
npm start       # lance le build de production
npm run lint    # vérification ESLint
```

## Parcours

| Route | Rôle |
|---|---|
| `/` | Accueil |
| `/semesters` | Choix du niveau et du semestre |
| `/grades?year=…&semester=…` | Saisie des notes |
| `/results?year=…&semester=…` | Résultats, calculés à partir des notes gardées dans le navigateur |

## Structure du projet

```
app/
  layout.jsx           Polices (Inter + Source Serif 4), script de thème
  globals.css          Design tokens, thèmes clair/sombre, styles des pages
  page.jsx             Accueil
  semesters/ grades/ results/
components/
  Header.jsx           Logo, étapes du parcours, bouton de thème
  SemesterCard.jsx     Choix du niveau et du semestre
  GradesForm.jsx       Formulaire de saisie par UE
  ResultsCard.jsx      Tableau de bord des résultats
  ThemeProvider.jsx    Gestion du thème clair/sombre
  WelcomeCard.jsx      Contenu de l'accueil
lib/
  coursesData.jsx      Programme : niveaux, semestres, UE, modules
  grading.js           Calculs (moyennes, UE, crédits), mentions, brouillon local
  exportUtils.js       Exports Excel et PDF
```

## Modifier le programme

Tout le programme se trouve dans [`lib/coursesData.jsx`](lib/coursesData.jsx).

- Un module se déclare avec `mod(code, intitulé, coefficient, crédits, pondérations)`, par exemple :

  ```js
  mod("FDSA", "Fundamental Data Structures and Algorithms", 5, 6, [["TP", 20], ["CI", 30], ["CF", 50]])
  ```

- Les modules sont regroupés dans une UE avec `ue(code, type, coefficient, crédits, modules)`, où le type vaut `F`, `M`, `D` ou `T`.
- Quand les pondérations d'un semestre sont confirmées, passez `weightsVerified: true` pour retirer le bandeau « pondérations indicatives ».
- Pour ouvrir la 2CS, ajoutez ses semestres dans `coursesData[4]` et passez `available: true` dans `levels`.

Les coefficients et crédits des modules doivent correspondre à la somme de ceux de leur UE.

## Stack

[Next.js 16](https://nextjs.org) (App Router), React 19, Tailwind CSS 4 (import de base) avec une feuille de style sur mesure, [lucide-react](https://lucide.dev) pour les icônes, [SheetJS](https://sheetjs.com) et [jsPDF](https://github.com/parallax/jsPDF) pour les exports.
