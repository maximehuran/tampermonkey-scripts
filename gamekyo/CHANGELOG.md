# Changelog — Gamekyo Modern

Toutes les versions sont aussi publiées dans les [Releases](https://github.com/maximehuran/tampermonkey-scripts/releases).

## 1.16.1 — Écrire un article

### Corrections
- « Écrire un article » était cassé : Gamekyo a refait ce parcours en 4 étapes (sujet, plateforme, jeu, article) et son style se trouve dans une feuille que le script désactive. Résultat : icônes géantes, étapes en liste, formulaire en vrac. Le script habille maintenant les 4 étapes à ses couleurs, en clair comme en sombre, sur ordinateur et sur téléphone.
- Formulaire d'article : l'aperçu en direct, le compteur du titre, le sélecteur de smileys et les tags en pastilles sont de retour dans la nouvelle mise en page.

### Développement
- `tests/layout.test.mjs` parcourt les 4 étapes et vérifie l'envoi du formulaire (intercepté, rien n'est publié). Avec la 1.16.0, 7 contrôles échouent.

## 1.16.0 — Téléphones et blogs (refonte de Gamekyo, suite)

Gamekyo sert maintenant une version mobile à part (sans colonnes ni menu) aux téléphones et tablettes, et a simplifié ses pages de blog pour les membres connectés.

### Corrections
- Téléphone : news, vidéos, tests, listes et accueil s'affichaient dans la version mobile du site, que le script ne reconnaissait pas (plus de bandeau dégradé sous le titre, menu du site avec des icônes géantes, plus de menu compte). Le script ouvre désormais la version complète du site (paramètre officiel `?version=standard`, ajouté aux liens au clic) : tout redevient comme avant, fiche du jeu et news populaires comprises.
- Les blogs ignorent ce paramètre et restent en version mobile : le script réorganise la page (barre du haut avec ses rubriques, menu compte, commentaires, « C'est votre article », formulaire « Modifier »).
- Ordinateur, connecté : les pages de blog n'ont plus qu'une colonne (profil et bloc Administration retirés par le site) et l'article se retrouvait dans la colonne étroite de gauche. Il reprend toute la largeur.
- « Modifier » sur ses articles ne s'ouvrait plus : le site ne permet plus de modifier le titre après publication. Le formulaire s'ouvre, titre en lecture seule ; texte, source et tags restent modifiables.

### Nouveautés
- Réglage « Sur téléphone » : version complète (par défaut) ou version mobile du site, remise aux couleurs du script.

### Développement
- `tests/layout.test.mjs` teste aussi un téléphone (identifiant Firefox Android) et le formulaire « Modifier » sur ordinateur. Avec la 1.15.1, 14 contrôles échouent ; tous passent avec la 1.16.0.

## 1.15.1 — Mode nuit du site et commentaires

Nouvelle vague de modifications de Gamekyo : un mode nuit officiel (`dark.css`, bouton lune) et une fiche de jeu refaite.

### Corrections
- Commentaires affichés dans de gros blocs bleus en thème sombre : le mode nuit du site s'activait avec la même classe que le thème du script (`gk-dark`) et redessinait les commentaires, le formulaire, les listes… Sa feuille de style est désactivée quand le script est actif, les commentaires retrouvent leur affichage.
- Le mode nuit du site (réglé dans son propre bouton) pouvait forcer le sombre alors que le script était réglé sur « Clair » : le réglage du script garde le dernier mot.
- Fiche d'un jeu refaite par le site (carte avec jaquette, éditeur, boutons) : couleurs claires codées en dur, illisibles en sombre. Elle suit maintenant le thème.
- Le site utilise désormais lui aussi les classes `gk-btn` et `gk-label` : celles du script sont renommées pour éviter que les deux styles se mélangent.

### Développement
- `tests/layout.test.mjs` vérifie aussi les commentaires (pas de fond imposé), la feuille `dark.css` et le cas « mode nuit du site + thème Clair du script ». Avec la 1.15.0, 15 contrôles échouent ; tous passent avec la 1.15.1.

## 1.15.0 — Compatibilité avec la refonte de Gamekyo (décembre 2026)

Gamekyo a modernisé une partie de son site début décembre 2026. Plusieurs changements cassaient le script.

### Corrections
- Barre du haut vide et menu du site affiché en dessous : le nouveau menu de Gamekyo porte le même identifiant que celui du script (`gk-nav`). Il est maintenant renommé et masqué, et ses liens (rubriques, liens du compte) alimentent la barre du haut comme avant.
- Listes illisibles en mode sombre (une ligne sur deux sur fond blanc, titres sombres sur fond sombre), texte des articles presque invisible, notifications en couleurs claires : les nouvelles feuilles de style du site (`likes.css`, `cadres_arrondis`), qui redessinent tout avec des centaines de `!important`, sont désactivées quand le script est actif. Le thème du script reprend la main.
- Accueil : la colonne de droite (News populaires, Tests) se retrouvait tout en bas de la page, à cause d'un bloc HTML fermé trop tôt par le site. Elle est remise dans la grille.
- Accueil : la liste des news, sortie du cadre du diaporama, retrouve son style de carte.
- Notifications : le nouveau format du site est reconnu (titre, membres en pastilles, croix de fermeture).
- Menu du compte : nouvelle jauge d'XP, pastille de niveau et pastilles XP / niveau / classement prises en charge.
- Logo « D'origine » : reprend le nouveau logo du site.
- Profil : séparateurs clairs du bloc « Blog » adaptés au thème sombre.

### Adaptations
- Nouveau diaporama « À la une » du site : couleurs du thème, plus grand, version mobile allégée ; le réglage « Masquer le diaporama » s'y applique.
- Nouvelles pastilles de plateforme (MULTI, NS, PS5…) à la place des icônes : tailles harmonisées avec le script.
- Pastilles de commentaires « chaudes » (flamme) et pastilles de note du site conservées.

### Développement
- Nouveau test `tests/layout.test.mjs`, qui détecte ce type de casse : il échoue sur 69 contrôles avec la 1.14.1, et tous passent avec la 1.15.0.

## 1.14.1 — Commentaires animés et auto-refresh

### Corrections
- Un commentaire posté n'apparaissait plus (ni son animation), et les nouveaux commentaires de l'auto-refresh restaient invisibles : la 1.14.0 renommait leur identifiant, que les scripts d'animation du site utilisent. L'identifiant n'est plus touché ; la suppression d'un commentaire tout juste posté envoie directement le bon numéro au serveur.

### Développement
- Test de non-régression `tests/comments.test.mjs` (Playwright, Firefox, réponses serveur simulées).

## 1.14.0 — Modifier ses commentaires

### Améliorations
- Ses propres commentaires : un clic sur le texte n'ouvre plus l'éditeur. Seul le bouton « Modifier » ouvre un formulaire (texte, aperçu, @mentions) avec « Enregistrer » et « Annuler », qui reste ouvert jusqu'à l'un des deux.
- Plus de double saut de ligne après une modification (le serveur renvoie deux `<br />` par ligne).

### Corrections
- « Supprimer » sur un commentaire qu'on vient de publier ne faisait rien côté serveur (identifiant temporaire du site) : il est maintenant bien supprimé, sans recharger la page.

### Limite connue
- Gamekyo n'enregistre pas les modifications de commentaires, même sans le script : le nouveau texte s'affiche, mais l'ancien revient au rechargement.

## 1.13.1 — Liens colorés

### Corrections
- Liens illisibles en mode sombre quand l'auteur leur a forcé une couleur (souvent un bleu pur) : dans les articles et les commentaires, les liens gardent la couleur du thème.

## 1.13.0 — Modifier ses articles simplement

### Nouveautés
- Sur ses propres articles, le mode « Modifier » affiche un vrai formulaire à la place de l'article : titre, texte (barre d'outils, smileys, aperçu en direct), source (nom + lien) et tags, avec un seul bouton « Enregistrer » et « Annuler ». Plus de champs qui s'ouvrent et se ferment au clic, plus de décalage de la page.
- Tags en pastilles : Entrée ou virgule pour ajouter, × pour retirer. Aussi sur la page de création d'article.
- Page de création : nom et lien de la source sur une même ligne, lien complété automatiquement avec `https://`.

## 1.12.3 — Ajouter une source facilement

### Améliorations
- Sur ses propres articles, en mode « Modifier » : un petit formulaire « Source » (nom, lien, bouton Enregistrer) remplace les champs du site, qui s'ouvraient pré-remplis avec « ajouter une source », sans bouton, et enregistraient ce texte dès qu'on cliquait ailleurs.
- Le lien reçoit automatiquement `https://` s'il manque. Un message confirme l'enregistrement.

### Corrections
- Les textes d'invite du site (« ajouter une source », « ajouter un lien source ») ne sont plus affichés comme une vraie source, ni pour l'auteur ni pour les visiteurs.

## 1.12.2 — Sources des articles

### Corrections
- Sur ses propres articles de blog, la source était invisible : le site l'affiche à l'auteur en texte modifiable (sans lien) et le script la masquait. Elle est maintenant visible en « Vue visiteur » (lien cliquable) comme en « Modifier ».
- En « Modifier », une source vide propose « + nom de la source » et « + lien de la source » : un clic ouvre le champ pour l'ajouter après la publication, comme sur le Gamekyo classique.
- Visiteurs : une source sans lien mais avec un nom s'affiche aussi.

## 1.12.1 — Colonne des news

### Corrections
- News et vidéos : grand espace entre la fiche du jeu et la liste des news, dû aux emplacements publicitaires (600 px réservés même vides). Ils passent maintenant sous la liste des news.

## 1.12.0 — Mise en page des news

### Changements
- News et vidéos : la colonne de droite (fiche du jeu, news populaires…) passe à gauche, avec la liste des dernières news en dessous. L'article prend toute la largeur restante à droite. Sur mobile, ces blocs restent sous l'article.
- Le mode lecture de la 1.11.0 (bouton et réglages « Pages de lecture ») est retiré au profit de cette mise en page. Les réglages « Masquer la colonne de gauche / de droite » restent disponibles pour tout le site.

## 1.11.1 — Alerte de mise à jour fiabilisée

### Corrections
- L'alerte de mise à jour pouvait annoncer une ancienne version (1.9.6 au lieu de 1.11.0) : GitHub ne trie pas les releases par numéro de version. Le script retient maintenant la version la plus haute.
- Après une mise à jour du script, la vérification est refaite tout de suite au lieu d'attendre 6 heures.

## 1.11.0 — Mode lecture

### Nouveautés
- Réglages « Pages de lecture » : masquer la colonne de gauche et/ou de droite seulement sur les news, vidéos et articles de blog, sans toucher à l'accueil ni aux listes.
- Bouton « Mode lecture » à côté du temps de lecture : masque les deux colonnes d'un clic (« Afficher les colonnes » pour revenir). Le choix est mémorisé.
- En mode lecture, l'article est centré sur une largeur confortable (980 px), y compris pour les articles de blog.

## 1.10.0 — Alerte de mise à jour

### Nouveautés
- Bandeau en haut de page quand une nouvelle version est disponible, avec un bouton « Mettre à jour » qui installe directement la nouvelle version et un lien vers les nouveautés.
- La croix masque le bandeau jusqu'à la version suivante. Option « Prévenir des nouvelles versions » dans les Réglages (activée par défaut).
- Vérification discrète : au plus une fois toutes les 6 heures, auprès des releases GitHub.

## 1.9.6 — Blogs sur tablette

### Corrections
- Blogs sur tablette (860 à 1240 px de large) : l'article était coincé dans une colonne étroite et la fiche du jeu prenait toute la largeur. L'article passe maintenant en pleine largeur, avec la fiche et le profil en dessous, côte à côte.

## 1.9.5 — Marge des listes d'articles

### Corrections
- Liste des articles d'un blog : les boutons « Ajouter un commentaire » et « Commentaires » touchaient le bas de la carte, ils ont maintenant une marge.

## 1.9.4 — Vidéos dans les listes d'articles

### Corrections
- Le grand espace autour des vidéos est aussi corrigé sur les listes d'articles (page d'un blog, etc.), pas seulement sur la page de l'article.

## 1.9.3 — Espacement des vidéos

### Corrections
- Vidéos dans les articles : les sauts de ligne qui les entourent sont retirés, l'espacement est maintenant fixe (20 px) au-dessus et en dessous, quel que soit le navigateur.

## 1.9.2 — Ses propres articles

### Corrections
- Sur ses propres articles de blog, la barre « Vue visiteur / Modifier » empêchait de reconnaître la page d'article : le grand espace sous les vidéos, le temps de lecture et la barre de progression ne s'appliquaient pas.

## 1.9.1 — Espace après les vidéos

### Corrections
- Grand espace vide sous les vidéos YouTube / Dailymotion (et les citations) dans les articles : le saut de ligne en trop qui les suit est retiré.

## 1.9.0 — Bandeau en fond du titre

### Nouveautés
- News et vidéos : le bandeau du jeu passe en fond du titre, avec un fondu vers la couleur de la page (clair ou sombre), au lieu d'occuper une bande au-dessus.

### Corrections
- Le bandeau d'en-tête n'était pas aligné sur les bords de la carte et affichait un liseré gris.

## 1.8.0 — Répondre depuis la messagerie

### Nouveautés
- « Répondre au commentaire » depuis la messagerie : sur l'article, le champ de commentaire est pré-rempli avec `@pseudo` de l'expéditeur, le commentaire concerné est mis en évidence, et un bandeau « Réponse à @pseudo prête » mène directement au champ.
- Les bandeaux d'information s'adaptent à la largeur de l'écran sur mobile.

## 1.7.2 — Bandeaux d'articles

### Corrections
- Image d'en-tête des news et vidéos déformée : ces bandeaux très fins (environ 750 × 65 px) étaient agrandis et recadrés au format 16/7. Ils gardent maintenant leurs proportions d'origine.

## 1.7.1 — Recherche

### Corrections
- Page de recherche cassée : le pied de page se retrouvait au milieu de la mise en page (bloc HTML non fermé par le site) et les résultats étaient écrasés dans une colonne étroite.

### Nouveautés
- Onglets de recherche (Jeu, News, Vidéos, Membres, Blogs…) en pastilles, l'onglet actif en surbrillance.
- Résultats en liste propre, avec avatars pour les membres et les blogs ; message « Aucun résultat » si la liste est vide.
- La barre de recherche du haut reprend la requête en cours.

## 1.7.0 — Affichage des listes

### Nouveautés
- Réglage **Affichage des listes de l'accueil** :
  - **Complète** : grandes images et résumé (comme avant) ;
  - **Moyenne** : petites vignettes, résumé sur deux lignes (une vignette à gauche sur mobile) ;
  - **Condensée** : titres seuls, sans image ni résumé, pour tout parcourir d'un coup d'œil.
  S'applique au fil d'actus, à la liste des blogs et aux tuiles « News populaires ».
- Réglage **Masquer le diaporama de l'accueil** : les news commencent directement en haut de page.

## 1.6.0 — Commentaires

### Nouveautés
- Actions des commentaires toujours visibles (mobile compris) : **Répondre**, et sur vos commentaires **Modifier** et **Supprimer** (suppression native du site, avec confirmation). Vos commentaires portent un badge « vous ».
- **Autocomplétion des pseudos** : tapez `@` dans un commentaire pour proposer les membres de la discussion (commentateurs, auteur, membres cités, likes) ; flèches + Entrée/Tab pour choisir.
- Après l'envoi d'un commentaire, le champ est vidé et la page défile jusqu'au nouveau commentaire, mis en évidence.
- **Émojis** : convertis automatiquement en smileys Gamekyo (😂 → `:lol:`, 👍 → `:good:`, ❤️ → `:love:`…) ; ceux sans équivalent sont retirés, car le site ne les enregistre pas. Un message signale la conversion.
- Bouton like : neutre si vous n'avez pas aimé, rouge si vous avez aimé.
- Liste des blogs sur mobile : auteur avec pastille d'initiale au-dessus du titre.
- Liste d'articles d'un blog : « Ajouter un commentaire » et « Commentaires (n) » en boutons.

### Corrections
- La « Vue visiteur » s'activait sur l'article d'un autre membre dès qu'on y avait commenté, ce qui empêchait de modifier son propre commentaire.

## 1.5.1 — Édition directe

### Nouveautés
- Le bouton **Modifier** ouvre directement l'éditeur du texte de l'article, avec l'aperçu en direct, et fait défiler la page jusqu'à lui.

### Corrections
- Champ d'édition sur place au fond crème, illisible en mode sombre.

## 1.5.0 — Vue visiteur

### Nouveautés
- Sur vos propres articles de blog, une barre « C'est votre article » propose **Vue visiteur** / **Modifier**.
- **Vue visiteur** (par défaut) : l'article s'affiche comme pour les autres membres. Un clic ne déclenche plus l'éditeur, les liens restent cliquables, le survol et l'infobulle d'édition disparaissent, les éléments réservés à l'auteur (croix de suppression des commentaires, tags vides, source vide) sont masqués.
- **Modifier** : retour à l'édition sur place habituelle (titre, texte, source).

## 1.4.2 — Messagerie

### Nouveautés
- Messages privés en cartes : badge « Nouveau » et liseré orange pour les non lus, sujet mis en avant, aperçu du texte encadré.
- Smileys (`:good:`, `:D`…) et @mentions affichés dans les messages au lieu du code brut.
- Actions en boutons (« Répondre » en principal, « Ignorer » en secondaire), pleine largeur sur mobile.
- Bouton « Nouveau message » dans l'en-tête de la boîte de réception, message affiché quand la boîte est vide.

### Corrections
- Petits liens d'action avec icônes GIF difficiles à toucher sur mobile.
- Espace vide en bas de la liste des messages.

## 1.4.1 — Notifications

### Nouveautés
- Notifications (requêtes, messages) en carte : icône, texte, membres en pastilles cliquables, bouton fermer.
- Pastille rouge sur l'icône Messages tant qu'une notification est affichée.
- Avatar du compte placé juste avant le menu burger (ordre : écrire, messages, thème, avatar).

### Corrections
- Notification centrée et mal découpée sur mobile.

## 1.4.0 — Réglages

### Nouveautés
- Panneau **Réglages** (bouton ⚙︎ dans la barre du haut, dans le menu burger sur mobile), appliqué en direct et mémorisé :
  - thème Automatique / Clair / Sombre ;
  - logo Classique, Minimal ou D'origine ;
  - taille du texte des articles (Normale, Grande, Très grande) ;
  - masquer la colonne de gauche et/ou de droite (le contenu principal s'élargit) ;
  - masquer des rubriques du menu (Accueil, News, Blogs, Vidéos, Tests) ;
  - CSS personnalisé, appliqué après celui du script.
- Compatibilité **Dark Reader** : en thème sombre, le script ajoute `darkreader-lock` pour éviter un double assombrissement ; en thème clair, Dark Reader reste libre d'agir.

## 1.3.0 — Finitions visuelles

### Nouveautés
- Logo aux couleurs historiques de Gamekyo (jaune sur bleu).
- Icônes de plateforme (MULTI, NS2, PS5…) plus discrètes.
- « Qui a aimé ? » affiché sur la même ligne que le bouton like.

### Corrections
- Bouton like, titre « Commentaires » et galerie d'un article collés au bord gauche.
- « Qui a aimé ? » affiché même sans aucun like.
- Petites icônes du site (commentaire, répondre, supprimer, tags, flèches) illisibles en mode sombre.
- Bloc Facebook blanc (module abandonné) : désormais masqué.

## 1.2.0 — Rédaction

### Nouveautés
- Aperçu en direct du BBCode : nouvel article, modification d'un article publié, commentaires, messages privés.
- Raccourcis Ctrl/Cmd + B / I / U.
- Sélecteur de smileys dans l'éditeur d'article.
- Compteur de caractères du titre, champ de texte qui s'agrandit avec le contenu.
- Barre d'outils BBCode modernisée.

### Corrections
- Survol des zones modifiables sur place (titre, texte, source) surligné en crème, rendant le texte illisible en mode sombre.

## 1.1.0 — Mode connecté

### Nouveautés
- Menu compte dans la barre du haut : avatar, barre d'expérience, statut « défilante », liens du compte, déconnexion.
- Raccourcis « Écrire un article » et « Messages ».
- Styles de l'espace membre : menu d'administration, fils d'activité, demandes et amis en ligne, gestion des amis et groupes, édition du profil, galeries, messagerie, autocomplétion.

### Corrections
- Bloc compte (avatar, expérience, statut) invisible une fois connecté.
- Bandeau vide en haut des pages de profil.
- Libellés du menu compte mal capitalisés.

## 1.0.0 — Première version

### Nouveautés
- Barre de navigation fixe avec recherche, design en cartes.
- Mode sombre avec bouton et mémorisation, suivi du thème système.
- Mise en page responsive (3 → 2 → 1 colonnes), menu burger, ajout de la balise viewport.
- Accueil : diaporama titré, fil d'actus en cartes, tuiles populaires et avis.
- Images en meilleure résolution, chargement différé.
- Articles : typographie, temps de lecture, barre de progression, vidéos responsives, spoilers au clic.
- Commentaires, listes, fiches jeu, profils, groupes et galeries modernisés.
- Notes en badges colorés, bouton retour en haut, liens externes dans un nouvel onglet.

### Corrections
- Messages en bulles (inscription, murs de profil, messagerie) au fond jaune illisible en mode sombre.
