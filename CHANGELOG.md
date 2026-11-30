# Journal des versions — « On regarde quoi ? »

La version est définie à un seul endroit : `APP_VERSION` / `APP_DATE` en haut du script de `index.html`
(avec la liste `CHANGELOG` affichée dans l'app, bouton « Quoi de neuf ? » en bas de page).
Elle est transmise au service worker (`sw.js?v=…`) : chaque nouvelle version crée un nouveau cache
hors-ligne et supprime l'ancien. À chaque publication : incrémenter la version et ajouter une entrée ici
et dans `CHANGELOG` (index.html).

Numérotation : `MAJEUR.MINEUR.CORRECTIF` — nouvelle fonctionnalité = mineur, correctif seul = correctif.

## 2.2.0 — 30 novembre 2026
- « Mes goûts » se ferme à nouveau : le message « Pas encore de goûts » recouvrait le bouton ✕. Le panneau devient un tiroir.
- Le cœur ♡ des tuiles de la grille répond au toucher (il était recouvert par le titre).
- Tiroirs (Filtres, Mes goûts) et fiche : fermeture en glissant vers le bas ; vrai bouton ✕ sur la fiche.
- Boutons de fermeture agrandis à 40 px.
- Le service worker ne supprime plus les caches de l'app Vocaux et ne répond plus à sa place.
- Page et données chargées depuis le réseau en priorité (cache si hors ligne) : la dernière version arrive tout de suite.
- Numéro de version visible, « Quoi de neuf ? », notification après mise à jour et proposition de recharger.

## 2.1.0 — 30 novembre 2026
- Filtres appliqués dès qu'on touche une puce (bouton « Voir les N titres »).
- Humeur + Genre fusionnés en 10 genres clairs, avec le nombre de titres par puce.
- Années en périodes, langues les plus fréquentes, tri « Mieux notés ».

## 2.0.0 — 30 novembre 2026
- Bouton retour Android : ferme la fenêtre ouverte ; plus de défilement derrière les fenêtres.
- Nouvelle interface : barre collante, fiche repensée, filtres actifs retirables, dialogues intégrés avec « Annuler ».
- Catalogue sur 3 ans glissants, rechargé automatiquement chaque semaine ; clé OMDb réglable.
- Nombreux correctifs (Swipe, roulette, caches d'affiches et de notes).

## 1.x — mai à juillet 2026
- Catalogue Netflix / Prime Video / Disney+, Mode Swipe, profils, thème Pucinette, PWA installable.
