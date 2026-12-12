# Journal des versions — BingeBuddy (anciennement « On regarde quoi ? »)

La version est définie à un seul endroit : `APP_VERSION` / `APP_DATE` en haut du script de `index.html`
(avec la liste `CHANGELOG` affichée dans l'app, bouton « Quoi de neuf ? » en bas de page).
Elle est transmise au service worker (`sw.js?v=…`) : chaque nouvelle version crée un nouveau cache
hors-ligne et supprime l'ancien. À chaque publication : incrémenter la version et ajouter une entrée ici
et dans `CHANGELOG` (index.html).

Numérotation : `MAJEUR.MINEUR.CORRECTIF` — nouvelle fonctionnalité = mineur, correctif seul = correctif.

## 3.13.0 — 12 décembre 2026
Filtres du Swipe plus visibles et plus nombreux.
- **Bouton « 🎚️ Filtres »** en haut de chacune des 3 questions, et pendant les cartes (à côté du compteur). Avant : un lien
  discret « Plus de critères », à la 3e question seulement. Le bouton affiche le nombre de filtres actifs. Ouvert depuis les
  cartes, le panneau refait le paquet avec les nouveaux filtres en revenant.
- **Note minimale** : ★ 6+, ★ 6,5+ (nouveau), ★ 7+, ★ 7,5+, ★ 8+. Le cran 6,5 vaut aussi dans Découvrir.
- **Titres connus** (nouveau) : au moins 1 000, 10 000 ou 100 000 avis (le plus grand de TMDB et IMDb).
- **Ordre des cartes** (nouveau) : au hasard (défaut), mieux notés d'abord, plus récents d'abord.
- Ces choix sont gardés avec « Comme la dernière fois » et dans la sauvegarde (champs `v` et `o`, facultatifs). « Élargir »
  sait aussi proposer « sans minimum d'avis ».

## 3.12.0 — 10 décembre 2026
« Masquer » devient « Déjà vu » ou « Pas pour moi ».
- **Deux raisons de retirer un titre** : le bouton 👎 « Masquer » (fiche, affiche du carrousel, 🚫 du Swipe) devient
  👁️ « Déjà vu… » et ouvre un choix : **« 👁️ Déjà vu »** ou **« 🚫 Pas pour moi »**. Dans les deux cas le titre disparaît de
  l'Accueil, de Découvrir et du Swipe, et quitte Ma liste s'il y était. La notification garde « Annuler ».
- **« Pour toi »** : seuls les « pas pour moi » comptent contre un genre, une langue ou une époque. Un titre « déjà vu » ne
  compte ni pour ni contre (avant : tout titre masqué jouait contre son genre, même un film vu et aimé).
- **Profil** : « Titres masqués » devient deux lignes, « Déjà vus » et « Pas pour moi », qui ouvrent le même panneau à deux
  onglets. Chaque titre peut être réaffiché ou changé de liste. « Tout réafficher » ne concerne que l'onglet ouvert.
- **Titres masqués avant cette version** : sans raison connue, ils sont rangés dans « Pas pour moi » (même effet qu'avant).
  Le bouton « Tout classer en déjà vu » les déplace d'un coup, avec « Annuler ».
- **En un appui** : la case « Ne plus me demander : garder ce choix » du choix applique ensuite la même raison sans
  question. Profil › « Quand je retire un titre » : Demander (défaut), Déjà vu, Pas pour moi. Sans question, la notification
  propose l'autre raison en plus d'« Annuler », et le bouton de la fiche affiche la raison appliquée.
- Le réglage « Confirmer avant de masquer » disparaît (remplacé par le précédent ; l'ancien choix « ne plus me demander »
  n'est pas repris, faute de savoir quelle raison appliquer). « Pas ce soir » (✕ du Swipe) ne change pas.
- **Données** : `orq_p_<id>_hide` garde tous les titres retirés ; `orq_p_<id>_seen` liste ceux marqués « déjà vu ». Sauvegarde
  et transfert : champs `d` et `s.r` (réglage en un appui) en plus, facultatifs ; un code d'avant reste valable, et une version plus ancienne qui lit un code
  récent retrouve tous les titres retirés. Fusion : un titre retiré des deux côtés garde la raison du profil de l'appareil.
- **Bienvenue, thème** : l'écran d'un nouveau profil gagne une 3e étape, « 🎨 Ton thème » (Violet, Noir & or, Rose). Le
  thème est appliqué dès qu'on le touche : l'écran sert d'aperçu. « Je regarde de tout » passe aussi par cette étape.
- **Supprimer son profil** : nouvelle ligne « 🗑️ Supprimer ce profil » dans Profil › Mes données, avec confirmation. Avant,
  la suppression n'existait que par la petite croix de l'écran « Qui regarde ? » (Profil › Changer). Après suppression, on
  arrive sur « Qui regarde ? » pour choisir un autre profil ou en créer un.

## 3.11.1 — 10 décembre 2026
Retours sur la navigation entre fiches.
- **Passage d'une fiche à l'autre** : les deux fiches glissent ensemble, comme deux pages côte à côte. Pendant le glisser, la
  fiche voisine est déjà affichée à côté (image, titre, étiquettes, boutons) ; au relâchement, l'ancienne sort pendant que la
  nouvelle entre, à la même vitesse. Avant : la fiche disparaissait puis la suivante apparaissait d'un coup. Cause : l'animation
  d'ouverture de la fiche restait posée après sa fin (`animation-fill-mode: both`) et annulait toute transition ; elle ne
  l'est plus, ce qui rend aussi progressif le retour en place après un glisser trop court.
- **Geste moins sensible** : le titre change si le doigt a parcouru un tiers de l'écran (150 px au plus), ou sur un geste vif
  (au moins 45 px à 0,45 px/ms). Avant : 80 px, ou 28 px en moins de 260 ms.
- **Carrousel de l'Accueil** : cran d'arrêt sur chaque affiche (`scroll-snap-stop: always`) : un geste = une affiche, même
  vif. Ouvert depuis le carrousel, le passage d'une fiche à l'autre le fait suivre : au retour, il est sur le dernier titre vu.
- **Liens protégés à l'ouverture** : la fiche s'ouvre sous le doigt, et « Regarder sur… », ▶ ou Google peuvent se trouver à
  cet endroit. Un lien de la fiche ne part plus que si l'appui a commencé sur la fiche déjà ouverte, et pas dans les 350 ms
  qui suivent son ouverture. Clavier et lecteurs d'écran : inchangés.

## 3.11.0 — 9 décembre 2026
Passer d'une fiche à l'autre sans revenir à la liste.
- **Glisser à gauche / à droite sur la fiche** : titre suivant / précédent de la liste d'où elle a été ouverte (rangée de
  l'Accueil, carrousel, grille de Découvrir dans l'ordre affiché, Ma liste). La fiche suit le doigt et résiste en bout de
  liste. Les rangées internes qui défilent de côté (étiquettes, distribution) gardent leur défilement ; glisser vers le bas
  depuis l'image ferme toujours la fiche.
- **Ordinateur** : flèches ‹ › sur l'image (affichées à la souris seulement) et touches ← → du clavier.
- **Aide** : « Glisse pour changer de titre » s'affiche sur l'image les 3 premières fois au plus, plus jamais après un premier
  passage (`orq_nav_hint`, par appareil).
- En fermant la fiche, la rangée d'origine est déjà centrée sur le dernier titre vu.
- Pas de navigation depuis le mode Swipe (les gestes y servent à décider) ni après « Une autre idée ».

## 3.10.0 — 9 décembre 2026
Sauvegarde facile du profil, toujours sans serveur.
- **« M'envoyer ma sauvegarde »** (Profil › Transférer mes données, et bouton du rappel) : le fichier de sauvegarde part par le
  menu de partage du téléphone (mail, Drive, messagerie…). Navigateur qui ne partage pas les `.json` : même contenu en `.txt`
  (l'import l'accepte). Pas de menu de partage (ordinateur) : téléchargement, comme « Enregistrer un fichier ».
- **Rappel** : une carte en haut du Profil et un point sur l'onglet quand il y a au moins 5 titres (favoris + masqués) et que
  le profil n'a jamais été sauvegardé, ou a 10 titres de plus, ou a changé depuis plus de 30 jours. « Plus tard » le repousse
  de 7 jours. La ligne « Transférer mes données » indique la date de la dernière sauvegarde (`orq_p_<id>_bak`, par profil,
  non transféré). Comptent comme sauvegarde : l'envoi du fichier, son enregistrement, le partage du lien.
- **Stockage protégé** : au premier favori et à chaque sauvegarde, l'app demande au navigateur de ne pas effacer ses données
  quand la place manque (`navigator.storage.persist()`). L'écran de transfert indique si c'est accordé.
- **Bienvenue, genres** : l'écran devient « 🎬 Tes genres ». Tous les genres sont cochés ; on décoche ceux qu'on ne regarde
  jamais (avant : on cochait ceux à masquer). Au moins un genre reste coché.
- **Filtres permanents, genres** : même sens. La section s'appelle « Genres affichés », les genres visibles sont cochés
  (couleur d'accent, plus de rouge) et on décoche ceux à masquer ; au moins un reste coché. « Tout décocher » devient
  « Tout afficher ». Les réglages enregistrés ne changent pas (`excl.g` garde la liste des genres masqués).
- **Ordinateur** : à partir de 700 px de large, l'écran des profils et de bienvenue tient dans une colonne centrée de 560 px.

## 3.9.1 — 9 décembre 2026
Notes IMDb dans l'app.
- **`ratings.json`** (publié le 4 de chaque mois par `tools/imdb-ratings.mjs` : environ 21 900 titres notés sur 22 700) est lu
  au lancement. Pour chaque titre, la note affichée et triée est celle de la source qui a le plus d'avis (IMDb le plus souvent,
  TMDB sinon) ; le nombre d'avis retenu est le plus grand des deux.
- Conséquence : moins de titres « peu connus » (moins de 10 avis) ou « peu d'avis » (moins de 100) à tort, surtout les films
  français, peu votés sur TMDB.
- **Hors ligne** : le service worker garde le fichier (réseau d'abord, comme la page). Fichier absent ou illisible : notes
  TMDB seules, comme avant.
- **Profil** : le pied de page indique la date des notes et la mention demandée par IMDb.
- **Moins de redessins pendant le chargement en arrière-plan** : après une mise à jour qui ne change rien (mêmes titres,
  mêmes valeurs), aucun écran n'est redessiné ; au premier chargement, l'Accueil est dessiné pour les deux dernières années
  puis une seule fois à la fin, au lieu d'une fois par étape (Découvrir continue de suivre chaque étape).

## 3.9.0 — 9 décembre 2026
Catalogue complet : tous les films et séries de 1970 à aujourd'hui, sur 8 services.
- **8 services** : Netflix, Prime Video, Disney+, HBO Max, Canal+, Paramount+, Apple TV+, Ciné+ OCS (Canal+ et Ciné+ OCS :
  catalogue partiel chez TMDB / JustWatch). Netflix et Prime Video cochés par défaut. Seuls les services cochés par au moins
  un profil sont chargés ; en cocher un le charge en arrière-plan (pourcentage dans l'en-tête, barre dans Profil), le décocher
  le masque tout de suite et garde ses données.
- **Catalogue complet** : plus seulement les mieux notés. Tous les titres disponibles en France par abonnement, de 1970 à
  aujourd'hui, à condition d'avoir un résumé en français. Chargé par tranches (service × type × période) dans IndexedDB, avec
  reprise après coupure. Les infos fixes d'un titre ne sont lues qu'une fois ; les tranches récentes (2020 et après) sont
  revues chaque semaine, les plus anciennes chaque mois.
- **Bienvenue** (nouveau profil seulement) : deux questions après la création du profil. « Tes abonnements » (les 8 services),
  puis « Jamais pour toi ? » (les genres à masquer partout, bouton « Je regarde de tout »). Chaque écran rappelle où modifier
  le choix : Profil › Catalogues à afficher, Profil › Filtres permanents. Les profils existants ne voient pas ces écrans.
- **Titres peu connus** (moins de 10 avis) : réglage à trois choix dans Filtres permanents, « Seulement si je les cherche »
  (défaut), « Afficher partout », « Masquer partout ». Découvrir propose « + N peu connus » ; la recherche par nom les trouve
  toujours. La mention « peu d'avis » remplace la note sous 100 avis.
- **Plus disponible** : un favori parti de tous les services reste dans Ma liste, marqué « Plus disponible ».
- **Clés des titres** `type|titre|année` : deux titres de même nom ne se confondent plus. Ma liste, masqués, passés et codes
  de transfert sont convertis une fois, sans perte (clé ambiguë : le titre le plus voté).
- **Arrivées** : une référence par service ; cocher un service ne crée pas de fausses nouveautés.
- **Vitesse** sur environ 23 000 titres : compteurs de filtres, listes de Découvrir et rangées de l'Accueil mémorisés
  (ouvrir les filtres : 192 → 32 ms ; Accueil : 272 → 71 ms sur un téléphone lent simulé).
- **Swipe, « Plus de critères »** : les 8 services ; ceux qui ne sont pas chargés sont grisés.

## 3.8.1 — 8 décembre 2026
Périodes de sortie : des décennies entières, sans chevauchement.
- **Roulette du Swipe** : 24 derniers mois (défaut), 2020 à aujourd'hui, 2010 – 2019, 2000 – 2009, 1990 – 1999, 1980 – 1989,
  1970 – 1979, Peu importe. « 5 dernières années » disparaît (une réponse gardée avec cette valeur devient « 2020 à aujourd'hui »).
  Une décennie que le catalogue ne couvre pas du tout n'est pas proposée.
- **Découvrir, filtre « Sortie »** : mêmes tranches (« 2020 à aujourd'hui » remplace « 2024 et après » et « 2020 – 2023 »),
  plus « Avant 1970 » s'il y a des titres.
- « Élargir » depuis « 24 derniers mois » propose « 2020 à aujourd'hui ».

## 3.8.0 — 8 décembre 2026
« Swipe guidé » : trois questions, puis les cartes. Pensé pour le pouce (réponses dans la moitié basse de l'écran).
- **Accueil** : le bouton devient « 💘 Trouve ton film ou ta série de ce soir / en 30 secondes → ». Sur un écran peu haut,
  l'affiche du carrousel rétrécit (`--hcw`) et le bouton reste collé au-dessus des onglets : il est toujours visible sans défiler.
- **Trois questions, une par écran** (points de progression, retour, « Passer », nombre de titres restants en direct) :
  1. *Humeur* (plusieurs choix) : Rire, Me poser, Frissonner, Réfléchir, M'évader, Émotion, En famille, Peu importe. Chaque humeur
     regroupe des genres ; plusieurs humeurs = union. Titre selon l'heure, humeur la plus probable en premier, humeur sans titre
     grisée. Lien « Choisir les genres moi-même ».
  2. *Film ou série* : un tap fait avancer.
  3. *Période* : roulette à crans (doigt, tap, clavier), « 24 derniers mois » par défaut, puis 5 dernières années, décennies,
     Peu importe. Lien « Plus de critères » (plateformes, note, langue).
- **Dates au mois près** : nouveau champ compact `ym` (AAAAMM) sur les titres venus de TMDB. Un titre sans mois (catalogue de
  secours, cache enregistré avant la 3.8.0) est compté au milieu de son année, jusqu'au prochain rafraîchissement.
- **Passer n'est pas masquer** : glisser à gauche / ✕ = « Pas ce soir ». Le titre rejoint la liste des *passés* du profil
  (clé `pass`, 2000 titres au plus) : il reste visible sur l'Accueil et dans Découvrir, mais ne revient plus dans le Swipe.
  Nouveau bouton 🚫 « Ne plus jamais proposer » = le masquage définitif (avec la confirmation habituelle). ↩ annule les trois gestes.
  Les titres de Ma liste ne sont jamais proposés (l'ancienne case à cocher disparaît).
- **Écran de fin**, jamais vide : « Revoir les N titres passés » (les plus anciens d'abord), « Élargir : … +N » (le relâchement
  unique qui ajoute le plus de titres) et « Changer mes réponses ».
- **Comme la dernière fois** : les réponses sont gardées par profil (clé `swq`) ; une carte les relance en un geste.
- Au 1er ❤️ : barre « Ajouté · ▶ Regarder maintenant » (ouvre la fiche). Aide des gestes à la 1re utilisation seulement.
- **Pour toi** : un titre passé compte comme un petit signal négatif (4 fois plus faible qu'un masquage).
- **Profil** : ligne « Titres passés · N » avec « Remettre à zéro ». **Transférer mes données** : les passés et les dernières
  réponses voyagent dans le code (champs facultatifs, les anciens codes restent valables).
- Un même titre présent deux fois dans le catalogue ne donne plus qu'une carte.
- Retour Android / Échap pendant les questions : question précédente, puis fermeture.

## 3.7.0 — 7 décembre 2026
« On repart propre » : remise à zéro unique et fin de la compatibilité avec les anciennes versions.
- **Effacement unique** à la 1re ouverture de la 3.7.0 (marqueur `orq_reset`) : toutes les clés localStorage `orq_…`
  (profils, Ma liste, masqués, réglages, caches), la base IndexedDB `bingebuddy` (catalogue, relevé des nouveautés) et le cache
  d'affiches `orq-img-…`. **Gardé** : les clés API saisies (`orq_tmdb_key`, `orq_omdb_key`). Fait avant toute lecture
  (pas de flash de l'ancien profil) ; ce qui n'a pas pu finir (IndexedDB muet) est repris au lancement suivant, sans jamais
  réeffacer le localStorage. L'app Vocaux (même site : `vocaux-settings`, base `vocaux`, caches `vocaux-…`,
  `transformers-cache`) n'est jamais touchée.
- **Code retiré** : reprise des données d'avant les profils, anciennes clés de titres (`?|titre`, titre seul), Horreur + Animation
  exclus d'office pour les profils d'avant la 3.1.0, migration des prénoms, ménage d'anciennes clés de cache.
- **« Surprends-moi » retiré** (bouton de l'Accueil, tirage au sort et sa fenêtre) : le bouton « Mode Swipe » occupe
  toute la largeur. Le Swipe devient l'entrée unique pour choisir quoi regarder.
- Un réglage de langues sans mode (profil ou code de transfert d'avant la 3.6.0) prend le défaut « Afficher seulement ».
  Le transfert n'accepte plus que des titres `film|…` ou `serie|…`.

## 3.6.0 — 7 décembre 2026
Filtres permanents : les langues originales ont deux modes.
- **Afficher seulement** : seules les langues cochées apparaissent partout (Accueil, Découvrir, Swipe, Surprends-moi,
  Pour toi, Arrivés cette semaine). Langues cochées en couleur d'accent. C'est le mode d'un nouveau profil.
- **Exclure** : les langues cochées n'apparaissent jamais, comme avant (en rouge).
- Dans les deux modes, rien de coché = toutes les langues. Changer de mode convertit la liste en son complément
  (langues du catalogue) : le résultat reste le même.
- Profils existants : mode « Exclure », exclusions gardées telles quelles. Les codes de transfert d'avant la 3.6.0
  s'importent en mode « Exclure » ; les nouveaux codes emportent le mode.

## 3.5.0 — 7 décembre 2026
Personnalisation, nouveautés, transfert et hors ligne.
- **Rangée « ✨ Pour toi »** en tête de l'Accueil : profil de goût tiré de Ma liste et des masqués (genres, langue, film/série,
  époque, plateforme, comparés à leur part dans le catalogue), score goûts + note pondérée + popularité, genres variés
  (jamais 3 du même genre à la suite). 18 titres, ligne « Parce que tu as aimé… ». Sous 3 titres aimés : carte d'invitation
  qui ouvre le Swipe. Mise à jour sur place après un ♥ ; recalcul en ~7 ms (processeur ×4).
- **« 🆕 Arrivés cette semaine »** : l'app note le jour où elle voit chaque titre de l'étage récent pour la 1re fois (IndexedDB).
  Rangée après « Pour toi », badge « Nouveau » (rangées, Découvrir, fiche, annoncé aux lecteurs d'écran), « Voir tout » filtré.
  Le 1er lancement sert de référence (repli sur les sorties des 14 derniers jours) ; les classiques ajoutés en arrière-plan,
  un étage qui s'agrandit et un titre revenu après une courte absence ne comptent pas. Relevé en temps libre, démarrage inchangé.
- **📦 Transférer mes données** (Profil) : Ma liste, masqués et réglages du profil en code compressé (≈ 4 100 caractères pour
  300 titres), partagé par lien `#import=…`, copié, ou enregistré en fichier `.json`. Import par lien, code collé ou fichier,
  toujours avec confirmation : fusionner, remplacer la liste et les réglages (prénom gardé), ou nouveau profil.
  Validation stricte (tailles, types, valeurs connues), tout ce qui est importé est échappé. Aucun serveur.
- **🖼️ Affiches hors ligne** : cache d'images dédié dans le service worker (~500 affiches, gardé d'une version à l'autre,
  réponses CORS uniquement pour ne pas gonfler le quota) ; sans réseau, une autre taille de la même affiche sert de secours.
- **Roulette** : le gagnant est tiré d'avance ; puces et boutons gardent leur place pendant le tirage, plus de saut au résultat.
- L'ancienne rangée « Nouveautés » (triée par année) prend l'emoji 📅 pour ne pas se confondre avec « Arrivés cette semaine ».
- Corrigé : relevé des nouveautés perdu si IndexedDB répondait après plus de 3 s ; prénom long qui élargissait la carte du Profil ;
  « undefined » affiché pour un profil sans année.

## 3.4.0 — 6 décembre 2026
Expérience et performance sur mobile. Mesures avec processeur ralenti ×4 (téléphone milieu de gamme), environ 4 200 titres.
- **Ouverture** : emplacements animés (squelettes) à la forme de l'Accueil pendant le chargement, au lieu de la sélection
  de secours qui changeait sous le doigt. 1er affichage en 0,3 s (avant 0,7-0,8 s). Animation coupée si « réduire les animations ».
- **2e lancement** : lecture IndexedDB lancée dès le début, récents et classiques fusionnés en un seul rendu, Découvrir dessiné
  pendant un temps libre. Accueil complet en ~0,76-0,79 s (avant ~1,26 s).
- **Recherche** : index normalisé calculé une fois par catalogue. Calcul par frappe 47 → 21 ms (médiane), délai d'attente 140 → 100 ms.
- **Images** : taille TMDB choisie selon l'endroit et la densité de l'écran (srcset 1x/2x/3x), préconnexion aux serveurs TMDB,
  1re affiche du carrousel prioritaire, chargement différé ailleurs. Grandes affiches (Swipe, tirage) en haute définition
  seulement en Wi-Fi ; tout plafonné en mode économie de données. Accueil sur ordinateur : −61 % d'octets.
  Le reflet de chargement ne tourne plus sur les affiches déjà chargées (fil principal libre au repos).
- **Vibrations** (Android) : ♥ / ✕ du Swipe, ajout/retrait de Ma liste, masquage. Réglage « Vibrations » dans Profil (par profil, masqué
  si l'appareil ne vibre pas).
- **Partager** : bouton sur la fiche (partage du téléphone, sinon copie du lien).
- **Installer l'app** : ligne dans Profil, toujours disponible (Android via le navigateur, iPhone/iPad avec les 3 étapes) ;
  masquée si l'app est déjà installée. La bannière n'apparaît plus par-dessus « Surprends-moi » en haut de l'Accueil.
- **Retour Android après rechargement** : les entrées d'historique laissées par la session précédente sont reprises ;
  un appui sur Retour n'est plus perdu (24 scénarios testés).
- L'Accueil garde sa position de défilement quand on y revient.
- Thème Rose plus contrasté ; bannière d'installation lisible dans tous les thèmes ; zones de toucher d'au moins 44 px
  (sans changer le look).
- Robustesse : IndexedDB lent ou muet (bug connu de Safari iOS) → repli sur le stockage local, les classiques se chargent quand même ;
  squelettes visibles aussi sur les anciens navigateurs (iOS < 16.2).

## 3.3.0 — 6 décembre 2026
Catalogue à deux étages, pour remonter plus loin dans les années sans ralentir l'app :
- **Sorties récentes** (2023 → aujourd'hui) : chargées en entier comme avant, au lancement.
- **Grands classiques 1980 → 2022** : les titres les plus votés sur TMDB (au moins 200 votes, environ 15 pages
  par plateforme et par type), chargés **en arrière-plan** après les récents, gardés 30 jours puis rafraîchis.
  Un chargement incomplet n'est pas gardé, il est retenté au lancement suivant.
- Accueil : nouvelle rangée « 🎞️ Grands classiques » (triée par nombre de votes, « Tout voir » → Découvrir).
- Filtre Sortie : « Années 90 », « Années 80 », « Avant 1980 » et « 🎞️ Classiques ».
- Le catalogue est stocké dans **IndexedDB** (plus de place que le stockage local, migration automatique) :
  la mémoire ne sature plus.
- Profil : le statut indique « N titres + M classiques » et, si le chargement est incomplet, « nouvel essai au prochain lancement ».
- Performance : calcul des périodes du filtre mémorisé (il était refait pour chaque titre). Sur un téléphone lent simulé,
  un appui sur un filtre passe de 450 à 100 ms et l'ouverture du Swipe de 2,5 s à 40 ms.

## 3.2.1 — 2 décembre 2026
Correctifs d'un audit indépendant de la 3.2.0 (16 points + 1) :
- **Mémoire pleine** : le cache des fiches est plafonné (250), celui des notes aussi (600). Si la mémoire du navigateur
  est saturée, les caches sont libérés en priorité pour que Ma liste, les masqués et les réglages soient toujours
  enregistrés (avant : le favori affichait « Ajouté » mais était perdu au redémarrage). Message si l'écriture échoue quand même.
- **Homonymes** : liste et masqués utilisent désormais la clé « type|titre » (migration automatique des anciennes clés) ;
  un film et une série du même nom ne sont plus confondus. Chaque titre affiche sa propre affiche.
- **Cœurs synchronisés partout** (carrousel, Découvrir, liste, fiche) après un changement dans n'importe quelle vue.
- **Profil → Titres masqués** : liste des titres masqués, « Réafficher » titre par titre, ou tout réafficher.
- **Ma liste** : les titres hors du catalogue actuel sont listés et retirables (le badge correspond à la liste).
- **Découvrir** garde sa position après « Masquer », « Annuler », « Réafficher » ou un rafraîchissement du catalogue ;
  le carrousel garde son affiche après un rafraîchissement.
- Synopsis sur l'affiche : plus coupé à 2 lignes quand le délai expirait pendant qu'on était sur un autre onglet.
- Swipe : ✕ sur un titre de Ma liste le retire aussi de la liste (↩ le remet) ; les flèches du clavier n'agissent plus
  sur une carte de l'ancien paquet depuis l'écran de réglage.
- « Ne plus me demander » ne fait plus disparaître le « Annuler » de la notification.
- Flèches › / → du carrousel : les appuis rapides ne se perdent plus.
- Bannière d'installation : la fin des pages n'est plus cachée dessous. Fiche du Swipe : plus de bande sous ✕ / ♥.
- Profil : le nombre de titres par plateforme tient compte des masqués et des filtres permanents.

## 3.2.0 — 2 décembre 2026
- Accueil : l'affiche au centre du carrousel reste en pleine lumière pendant 1,5 s, puis se couvre d'un voile sombre
  à 70 % et affiche son synopsis, coupé proprement (« … ») pour tenir dans l'affiche sans rétrécir le texte.
  Changer d'affiche relance le cycle. Année, VO, 👎, ♡ et le toucher pour ouvrir la fiche restent disponibles.
- Profil → « Synopsis sur l'affiche » : Non, 1 s, 1,5 s (par défaut), 2,5 s ou 4 s (réglage par profil).

## 3.1.1 — 2 décembre 2026
- Le bouton et les messages « masquer un titre » utilisent 👎 au lieu de 🙈 (carrousel, fiche, Ma liste, Profil).
- Confirmation avant de masquer (👎 du carrousel et « Masquer » de la fiche) : « Ne plus voir « … » ? », avec une case
  « Ne plus me demander ». Réactivable dans Profil → « Confirmer avant de masquer ». Le geste ✕ du Swipe n'est pas concerné.

## 3.1.0 — 2 décembre 2026
- Carrousel de l'Accueil : année de sortie en haut à gauche, VO (drapeau + langue originale) en haut à droite,
  🙈 masquer en bas à gauche (avec « Annuler »), ♡ / ♥ Ma liste en bas à droite. Les boutons agissent sur l'affiche
  centrale ; toucher une affiche voisine la centre toujours.
- **Profil → 🚫 Filtres permanents** (par profil) : genres et langues originales à ne jamais afficher, appliqués partout
  (Accueil, Découvrir, Swipe, Surprends-moi), avec le nombre de titres concernés.
- Horreur et Animation ne sont plus exclues pour tout le monde : un nouveau profil voit tout le catalogue. Les profils
  qui existaient avant la 3.1.0 gardent Horreur + Animation cochés (ce qu'ils excluaient déjà), décochables.

## 3.0.4 — 1er décembre 2026
- Mode Swipe façon Tinder : boutons ↩ · ✕ · ⓘ (au milieu) · ♥ (à droite).
- Glisser la carte vers le haut ouvre la fiche détaillée (indice « ⌃ Détails » sur la carte) ; sur ordinateur,
  molette vers le bas ou flèche ↑.
- Fiche ouverte depuis le Swipe : barre « ✕ Passer / ♥ J'aime » en bas, pour décider sans revenir à la carte.
- Cartes Swipe et roulette : les initiales ne s'affichent plus par-dessus l'affiche chargée.
- Fiche : le synopsis passe juste après la note, avant « Regarder sur… » et la distribution ; limité à 4 lignes
  avec « Lire la suite » pour garder le bouton « Regarder » visible.

## 3.0.3 — 1er décembre 2026
- Mises à jour immédiates : le service worker redemande toujours la page et les données au serveur
  (`cache: "no-cache"`, simple vérification 304 si rien n'a changé) au lieu de reprendre la copie du cache HTTP
  du navigateur, que GitHub Pages garde 10 minutes. Avant, une ancienne version pouvait s'afficher après une publication.
- App rouverte depuis l'arrière-plan (le téléphone la reprend sans la recharger, donc dans son ancienne version) :
  elle lit le numéro de version publié ; s'il a changé, elle se recharge seule si elle est restée cachée plus de
  10 minutes sans fenêtre ouverte, sinon elle propose « Recharger ».
- Nouveau bouton **Profil → « Forcer la mise à jour »** : vérifie s'il existe une nouvelle version et recharge
  l'app (liste, profils et réglages conservés).

## 3.0.2 — 1er décembre 2026
- Ordinateur uniquement (souris / pavé tactile) : flèches ‹ › sur le carrousel de l'Accueil et sur chaque rangée
  (elles apparaissent au survol et disparaissent en bout de liste) ; flèches ← → du clavier sur le carrousel.
  Rien ne change sur téléphone (on glisse au doigt).

## 3.0.1 — 1er décembre 2026
- L'app est renommée **BingeBuddy** (titre, nom sous l'icône, en-tête). Les données enregistrées sur le téléphone
  (liste, profils, réglages) gardent leurs clés et sont conservées.
- Nouveau thème 🎩 **Noir & or** (anthracite, accents dorés, texte foncé sur l'or pour la lisibilité),
  en plus de Violet et Rose (Profil → Thème).

## 3.0.0 — 1er décembre 2026
Nouvelle interface « app de streaming », en violet profond (le thème rose Pucinette reste disponible).
- **Barre d'onglets en bas** : Accueil, Découvrir, Ma liste, Profil. « Retour » sur Android ramène à l'Accueil, puis quitte l'app.
- **Accueil** : onglets Tendances / Nouveautés / Films / Séries ; grand carrousel d'affiches (toucher l'affiche
  voisine la centre, toucher l'affiche centrale ouvre la fiche) ; Surprends-moi et Mode Swipe ; rangées
  « Pour toi » (d'après les genres de ta liste), « Mieux notés », « Nouveautés » et par genre, avec « Voir tout ».
- **Fiche plein écran** : image de fond, bouton ▶ bande-annonce, date de sortie, durée / saisons, âge, note avec
  nombre de votes, notes Rotten Tomatoes / IMDb / Metacritic, distribution avec photos, réalisation, synopsis.
  Fermeture par ‹, par « retour » ou en glissant l'image vers le bas.
- **Fiches complètes aussi pour la sélection curée** : l'identifiant TMDB est retrouvé par recherche.
- **Profil / réglages** : catalogues à afficher (interrupteurs Netflix / Prime Video / Disney+, retirés de l'écran
  principal), vue de Découvrir, thème, état et mise à jour du catalogue, clés API, titres masqués, « Quoi de neuf ? ».
- **Ma liste** : un onglet avec ses statistiques (« Mes goûts ») ; badge du nombre de titres sur l'onglet.
- « Mieux notés » ne met plus en avant des notes obtenues sur trop peu de votes.
- Police Plus Jakarta Sans (repli sur la police du téléphone hors connexion).

## 2.2.0 — 30 novembre 2026
- « Mes goûts » se ferme à nouveau : le message « Pas encore de goûts » recouvrait le bouton ✕. Le panneau devient un tiroir.
- Le cœur ♡ des tuiles de la grille répond au toucher (il était recouvert par le titre).
- Tiroirs (Filtres, Mes goûts) et fiche : fermeture en glissant vers le bas ; vrai bouton ✕ sur la fiche.
- Boutons de fermeture agrandis à 40 px.
- Le service worker ne supprime plus les caches de l'app Vocaux et ne répond plus à sa place.
- Page et données chargées depuis le réseau en priorité (cache si hors ligne) : la dernière version arrive tout de suite.
- Numéro de version visible, « Quoi de neuf ? », notification après mise à jour et proposition de recharger.
- La bannière « Installer l'app » est masquée quand une fenêtre est ouverte (elle bloquait Like/Nope, « Voir les N titres »…).
- Swipe : l'état est mis à jour dès le geste ; « Annuler » juste après un geste annule bien la bonne carte ;
  « Masquer » depuis la fiche ouverte en Swipe s'annule avec ↩ (favori compris).
- Catalogue live : 6 requêtes TMDB à la fois, nouvel essai sur 429/5xx ; un catalogue incomplet est affiché
  mais n'est plus mis en cache 7 jours.
- Grille rendue par paquets de 90 titres (le catalogue live en compte plusieurs milliers).
- Notifications : pleine largeur, et en haut de l'écran quand une fenêtre est ouverte.
- Prénoms composés acceptés ; données locales abîmées ignorées au lieu de bloquer l'app.
- OMDb : pause d'une heure quand le quota est atteint ; requêtes partagées.
- Retirer un favori depuis la fiche met « Ma liste » à jour ; « Recharger » proposé seulement si utile.
- Tuiles : titre sur toute la largeur, cœur en haut à gauche ; cœur de la vue liste en 44 px.
- Sécurité : code de langue inconnu échappé avant affichage.
- Après avoir fermé une fiche en la glissant, ou passé une carte Swipe au doigt, l'appui suivant n'est plus
  « avalé » (le navigateur lançait un défilement par inertie que cet appui servait à arrêter).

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
