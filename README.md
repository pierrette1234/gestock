# Gestock — frontend React

Application de gestion de stock (React + Vite, JavaScript). Le backend NestJS viendra ensuite.

## Lancer le projet

```bash
npm install
npm run dev
```

Pour vérifier la version de production :

```bash
npm run build
```

## Organisation du code

```
src/
  main.jsx            point d'entrée (BrowserRouter)
  App.jsx             routes + données partagées (« Lifting State Up »)
  App.css             feuille de style globale unique
  components/         composants partagés (navigation, modales, icônes, fiches)
  pages/              une page par module (Articles, Categories, ...)
  data/               données de départ (remplacées plus tard par l'API NestJS)
  utils/outils.js     petites fonctions partagées (références, prix, dates)
```

## Notions React utilisées

- Composants fonctionnels, JSX et props
- `useState` et remontée de l'état vers `App`
- Événements et formulaires contrôlés
- Affichage conditionnel, `map()` et `filter()`
- React Router : `BrowserRouter`, `Routes`, `Route` et `NavLink`

## Comment fonctionnent les pages de gestion

Chaque page (Articles, Catégories, Fournisseurs, Entrepôts, Mouvements, Inventaires) suit le même schéma :

- `modal` (useState) vaut `null`, `'creation'`, `'consultation'` ou `'modification'` et décide quelle modale s'affiche (affichage conditionnel) ;
- `formulaire` (useState) contient les champs saisis (formulaire contrôlé) ;
- un clic sur une ligne ouvre la consultation, le bouton « Modifier » ouvre le formulaire prérempli ;
- « Désactiver » / « Activer » passe par une fenêtre de confirmation (on ne supprime jamais une fiche qui a un historique).

## Règles métier appliquées

- Référence d'article automatique ou manuelle, toujours unique.
- Le stock d'un article n'est jamais saisi dans sa fiche : il change uniquement avec les mouvements de stock (entrée +, sortie −, transfert sans effet sur le total).
- Une sortie est refusée si elle dépasse le stock disponible.
- Un mouvement enregistré est « Validé » : ni modifiable, ni supprimable.
- Un inventaire compare le stock théorique (repris de l'article) au stock physique compté ; « En cours » = modifiable, « Clôturé » = lecture seule.
- Statuts harmonisés : Actif / Inactif (fiches), Validé (mouvements), En cours / Clôturé (inventaires).
- Chaque opération importante ajoute une ligne dans l'Historique.

## Limites actuelles

- Les données ne sont pas conservées : elles reviennent à l'état de départ au rechargement de la page (pas de backend ni de base de données pour l'instant).
- La langue « English » des paramètres n'est pas encore traduite.
