# MonacOut — Instructions pour Claude

## Projet
App de sorties Monaco. React + Vite. Déployée automatiquement sur Vercel via git push to `main` (repo: jetayre/MonacOut).

> **URL / domaines (important)** : le projet Vercel qui reçoit les déploiements est **`monac-out.vercel.app`** (AVEC tiret) — c'est la version à jour. `monacout.vercel.app` (sans tiret) est un ancien déploiement qui peut être en retard. Le code fetch encore les données live sur `monacout.vercel.app` (les deux servent les mêmes données). **Domaine propre : `monacout.com`** (OVH, DNS Vercel, propriété de Stéphanie) — vérifié dans Resend pour l'envoi d'emails.

### 🔴 Les trois règles qui ne se négocient pas

1. **Tout PrinciPocket, sans exception.** Chaque événement de `principocket.com` se tenant à Monaco doit être dans l'app. Les seules sorties : hors Monaco, heure non publiée (mise en attente dans le registre), ou déjà présent. → **règle 12**
2. **Une fiche `ongoing` sans `until` disparaît en silence.** `until` est obligatoire, au format `AAAA-MM-JJ`. → § « Fiches EN COURS »
3. **Ne jamais inventer** une date, une heure, un numéro ou un lien. Une heure d'apéro inconnue s'écrit `"En soirée"`. → **règles 17 et 18**

Et une règle de méthode, apprise le 11 août 2026 : **vérifier l'affichage ailleurs que sur le fil du jour.** Les expositions étaient toutes présentes dans les données et pourtant invisibles dans « Ce week-end » et dans le calendrier. Une donnée correcte mais inaccessible est une donnée absente.

## Journal — 21-24 oct 2026 (les dates fausses, et ce qui les empêche de revenir)

**🚨 LE PLUS GROS DÉFAUT TROUVÉ À CE JOUR : plus de 80 horaires faux.** Une ancienne
version de `import-principocket.mjs` lisait l'heure LOCALE comme du TEMPS UNIVERSEL.
Résultat : **une heure trop tôt**, et **un jour trop tôt** dès que l'événement commençait
tôt dans la soirée.

| | Affiché | Réel |
|---|---|---|
| Grigory Sokolov | mer 16 déc 18h30 | **jeu 17 déc 19h30** |
| AS Monaco–PSG | ven 29 jan 20h00 | **sam 30 jan 21h00** |
| Siegfried | 4, 7, 10, 14 avr | **5, 8, 11, 15 avr** |
| Ligue 1, tous les matchs | 20h00 | **21h00** |

⚠️ **Une fiche fausse ne lève AUCUNE alerte** : elle fait simplement venir quelqu'un la
veille, et personne ne le dit jamais. C'est le pire genre de défaut. Et les doublons
restaient invisibles tant que la copie fautive portait une date d'un jour plus tôt —
les corriger les a révélés d'un coup : **une cinquantaine de fiches fantômes retirées**.

### Les cinq contrôles qui tournent désormais chaque jour

| Script | Ce qu'il empêche |
|---|---|
| `verifie-importees.mjs` | rouvre LA PAGE SOURCE de chaque fiche importée et compare date + heure |
| `detecte-doublons.mjs` | la même soirée deux fois, **même sous deux libellés de lieu différents** |
| `fiches-en-periode.mjs` | une fiche qui annonce « jusqu'au X » sans s'afficher pendant cette période |
| `theatre-des-muses.mjs` | la saison du TPG régénérée depuis sa table, jamais perdue |
| `check-links.mjs` | un lien mort — **mais un 5xx n'en est pas un**, voir plus bas |

**🚨 LES QUATRE GARDE-FOUS DE `verifie-importees`, tous appris en les voyant manquer :**
1. **Un titre porté par plusieurs fiches ne se recale pas.** « Musical Happy Hour »
   revient 7 fois dans la saison : on ne sait pas quelle page va à quelle fiche.
2. **LA PLACE VISÉE DOIT ÊTRE LIBRE** — *date + heure + lieu*. Le Théâtre des Muses et le
   TPG jouent **lundi ET mardi** : déplacer le lundi sur le mardi écrasait une
   représentation et en faisait disparaître une autre. *Une correction qui supprime une
   date n'est pas une correction.* ⚠️ Et l'HEURE fait partie de la place : une
   médiathèque accueille un atelier à 14h30 et une conférence à 18h30 le même jour.
3. **Il ne supprime JAMAIS seul.** Une date se défait, une suppression non.
4. **Au-delà de 40 corrections d'un coup, il n'écrit rien** : c'est le script qui déraille.

### Les règles de contenu posées ces jours-là

**19. Un 5xx n'est PAS un lien mort.** Le site de la Mairie est passé en maintenance et
répondait 503 : le contrôle a déclaré **108 fiches mortes** et fait échouer le CI. Un 404
dit « cette page n'existe pas », un 503 dit « revenez plus tard ». Les 5xx sont désormais
« injoignables pour le moment », signalés sans faire échouer. Seuls DNS introuvable, 404,
410 et page vide restent des morts. *Une alarme qui sonne à chaque maintenance d'un site
officiel finit par ne plus être lue.*

**20. Les données contiennent les DEUX apostrophes** — la droite `'` et la typographique
`’`. Un contrôle qui ne cherche que la première ne voit qu'une partie des cas, **en
silence**. Toujours écrire `/['\u2019]/`.

**21. « Tous les mercredis jusqu'au 28 octobre » n'est PAS une période continue.** C'est
une série, dont la dernière fiche tombe légitimement le dernier jour annoncé. La rendre
`ongoing` l'afficherait **tous les jours**, donc à de fausses dates. Avant de corriger un
signalement, vérifier qu'il décrit un vrai défaut.

**22. La description ne doit pas recommencer par le titre.** « Titre. Lieu. Téléphone. »
n'apprend rien : le titre dit DE QUOI il s'agit, la description doit dire OÙ et CE QU'IL
FAUT SAVOIR — que l'atelier est gratuit sur réservation, que l'entrée est libre, qu'il
faut venir en avance. **Et on ne recopie JAMAIS le français dans `descEn`** : un
anglophone préfère une ligne courte en anglais à un paragraphe qu'il ne lit pas.

**23. 🎬 CHAQUE FILM A SON RÉSUMÉ.** Réalisateur, année, et de quoi ça parle en une ou
deux phrases — pas « Projection au Théâtre des Variétés ». Stéphanie, 24 oct : « rajoute
un résumé pour chaque fiche de film, tu le faisais avant ». Les projections de l'Institut
Audiovisuel au Théâtre des Variétés sont des **CINÉMA**, pas des SPECTACLE.

**24. 🏷️ UN ATELIER NE DIT PAS TOUJOURS « ATELIER ».** « Animation démonstration
dégustation petits farcis » et « ChatGPT plongez dans le monde de l'IA » tombaient dans le
fourre-tout SPECTACLE. `categorie()` reconnaît désormais *animation, démonstration,
dégustation, initiation, prise en main, plongez, découverte, apprendre, cours de* — et
surtout, **quand le titre ne dit rien, elle rend la main et l'importeur prend la catégorie
du LIEU** (le tableau des sources la donne déjà). Plus solide que d'allonger la liste de
mots indéfiniment.

**25. 📍 « DIRECTION » REMPLACE LE SITE DU LIEU.** Le site d'un restaurant n'aide pas à
s'y rendre ; l'itinéraire, si. ⚠️ Ouvert **comme le téléphone**, par `window.location.href`,
jamais avec `target="_blank"` — voir l'écran noir du 7 août. Et vers **`maps.apple.com` sur
iPhone**, pas Google Maps : Google Maps n'est pas toujours installé, et la page s'ouvrirait
alors DANS la vue web de l'app. Sur navigateur, Google Maps. Voir `src/lib/itineraire.js`.

**26. 🎬 Une sous-fiche de cinéma ne rouvre pas sa fiche-mère.** Toucher le titre d'un film
ramenait à la liste des douze films. Ailleurs le geste garde du sens.

⚠️ **APRÈS `npm run ota`, COMMITTER `public/capgo` EN ENTIER** — le zip ET `latest.json`.
Le 23 octobre, un `git reset --hard` avant le commit a annulé la mise à jour de
`latest.json` : le paquet était en ligne, le pointeur annonçait encore l'ancienne version,
et **les téléphones n'auraient jamais pris la mise à jour**. Même piège que le 15 août.
Toujours vérifier que le fichier servi bascule vraiment.

## Journal — 13 août 2026 (Jack Monaco a fermé — retiré partout)

**🔒 JACK MONACO EST DÉFINITIVEMENT FERMÉ** (Stéphanie, 13 août 2026 : « c'est
definitively closed »). **Ne pas le remettre**, sous aucune forme.

Le signal était un lien mort qui passait le CI au rouge : `jackmonaco.playfun.tv`
répondait **200** mais ne servait que **663 octets** — un script d'orientation, sans
titre ni texte. ⚠️ **Un code HTTP 200 ne prouve rien : c'est le CONTENU qui tranche.**
J'ai d'abord annoncé un faux positif sur la foi du 200, à tort. `jack.mc`, que citent
encore les moteurs de recherche, ne résout plus.

**Le retrait a demandé neuf endroits** — en oublier un seul aurait fait revenir les
fiches à la nuit suivante :

| Fichier | Ce qui y était |
|---|---|
| `scripts/restore-nightlife-monthly.mjs` | les 2 récurrences (APÉRO 1ᵉʳ ven, SOIRÉE 1ᵉʳ sam) |
| `scripts/soirees-du-jour.mjs` | « APERO JACK MONACO » dans la liste fermée des titres génériques |
| `autofix-events.mjs` | 2 attentes jour/catégorie |
| `auto-events.mjs` | libellé, quartier, catégorie par défaut, **et un scraper pointé sur `jack.mc` mort** |
| `CLAUDE.md` | la ligne du tableau des sources (qui **pilote le robot**) + celle des récurrences |
| `src/data/events.js` | 6 fiches SOIRÉE |
| `soirees-du-jour.json` | 6 entrées du registre |
| les récapitulatifs « CE SOIR » | le lieu figurait dans 6 fiches, **avec le compte affiché dans le titre** |

⚠️ `lieux-ids.json` garde volontairement `"Jack Monaco": 39`. Le registre est
**append-only** : un numéro attribué n'est jamais réattribué, sinon les
participations déjà enregistrées glisseraient sur un autre lieu.

**Leçon générale** : un lieu récurrent n'est pas rangé à un seul endroit. Avant de
déclarer un retrait terminé, chercher son nom dans **tout** le dépôt
(`grep -rn -i "<lieu>" --include="*.mjs" --include="*.md" --include="*.json"`), pas
seulement dans `src/data/events.js`.

## Journal — 9 juil 2026 (session email + social + design)
- **Fix critique auth** : lien magique cassé en natif (`emailRedirectTo` valait `capacitor://localhost` → « adresse invalide » Safari). Corrigé : redirige vers `https://monac-out.vercel.app` en natif (`useAuth.js`) + `appUrlOpen` récupère la session (`setSession`/`exchangeCodeForSession`) dans `App.jsx`.
- **Emails à la marque** : domaine `monacout.com` vérifié dans **Resend** (EU). **Supabase → Custom SMTP** activé (host `smtp.resend.com`, port 465, user `resend`, pass = clé Resend, sender **`bonjour@monacout.com`**). Chaîne testée OK (email « Your sign-in link » delivered). Supabase URL Config : Site URL + Redirect URLs incluent `https://monac-out.vercel.app`. ⚠️ Régénérer la clé Resend (collée en clair pendant la session). Voir mémoire [[project-email-domain-monacout]].
- **Email de connexion redessiné** à la marque (à coller dans Supabase Templates Magic Link + Confirm signup si besoin).
- **Prénom** : salutation « Bonjour, <prénom> » dans le menu (Shell) ET sous le logo sur l'accueil (HomeScreen, prop `userName`). Le prénom vient de `profiles.display_name` (saisi à la 1ʳᵉ connexion). AuthScreen/App demandent le prénom si `!auth.profile?.display_name` (pas seulement si profil absent).
- **Fiches événement (EventCard)** : bouton lien = icône website seule (retrait du mot RÉSERVER/INFOS) à côté du tel ; **icône amis toujours visible** (grise si personne, dorée + avatars si des amis y vont) **collée au cœur** à droite ; cadre « J'y vais » en or ; « J'y vais » collé à « Mon calendrier » (au lieu de « Ajouter au calendrier »). `FriendAvatars` : 3 avatars max + « +N ».
- **Détail événement (Shell popup)** : affiche les amis qui y vont (« Léa et Marc y vont »), via prop `social`.
- **Email de contact** : `contact@monacout.com` dans le code (App fallback, Shell « Proposer un événement », FriendsScreen suppression compte, confidentialite.html). ⚠️ `public/notif-config.json` garde `eventsmonacout@gmail.com` tant que la **réception** de contact@ n'est pas active (ImprovMX à faire).
- **iOS v1.9 build 20** archivée (`~/Library/Developer/Xcode/Archives/2026-07-09/MonacOut-1.9.xcarchive`, com.monacout, pas de widget parasite). Reste : upload via Xcode Organizer + Submit for Review.
- **Captures App Store** régénérées (anglais, 1179×2556) dans `~/Desktop/MonacOut_AppStore_Screenshots_NEW/` : 01-home (favori/cœur rouge + 2 amis), 02-sport (10 amis), 03-nightlife (Happy Hours & soirées, 8 amis).

## Journal — 29 juil 2026 (complétion massive + fix carte cinéma)
- **43 événements ajoutés à la main** (ids 4724-4766), vérifiés lieu + date + heure, Le Policier FEU VERT, en ligne. Scripts : `scripts/add-batch-2026.mjs` (20 culturels : concerts Disney/Star Wars ciné-concerts, Thursday Live Sessions, théâtre TPG, cinéma d'été Médiathèque, Roma de Massenet, récital Jansen & Kantorow…) + `scripts/add-batch2-2026.mjs` (14 religieux CHANTS paroisse Saint-Charles, 2 Vuelta Grand Départ, 2 Soirées Musicales Estivales, 5 conférences pro). Les 24 opéras OPMC 26-27 (4700-4723) avaient été ajoutés juste avant.
- **⚠️ FIX carte cinéma hebdo (id 1004031)** : elle avait **disparu** car `scripts/refresh-cinema.mjs` (lancé chaque jour par daily-check.yml) redatait un **id codé en dur `2050` devenu inexistant** (la carte est régénérée avec un nouvel id). Corrigé : le script cible désormais le **marqueur stable `weeklyFilms:true`**. ⚠️ RÈGLE : **ne jamais cibler la carte cinéma par son id** (il change) — toujours par `weeklyFilms:true`.

## Journal — 3 août 2026 (photo de profil + tri chronologique)

**📸 PHOTO DE PROFIL (OTA v0.0.63 → v0.0.65).** Optionnelle, jamais imposée. La photo est **recadrée en carré au centre, réduite à 96×96 en JPEG (~5 Ko)** par `src/lib/avatar.js`, puis stockée **en data URL dans `profiles.avatar_url`** (colonne ajoutée le 3 août : `alter table profiles add column if not exists avatar_url text;`). **Pourquoi pas Supabase Storage** : pas de « bucket » ni de règles d'accès à maintenir, pas de CORS, et surtout **la photo disparaît AVEC le compte** à sa suppression (obligation légale réglée sans effort). Refusée au-delà de 40 Ko. ⚠️ À revoir seulement si l'audience atteint des milliers de comptes.
- **Sélecteur de photos standard du navigateur** (`<input type="file">`), PAS le plugin appareil photo natif → **aucune validation Apple nécessaire**, tout passe en OTA.
- Trois emplacements, **ronds** (essai en carré abandonné après retour de Stéphanie) : **accueil 40 px** à gauche de « Bonjour, X » (rien n'est affiché s'il n'y a pas de photo), **menu 32 px** (tapable → c'est le SEUL endroit où les comptes déjà créés peuvent en ajouter une, l'écran d'inscription ne se rouvrant jamais), **inscription 64 px**, **amis sur les fiches 20 px**, **invitation 72 px**.
- **Invitation ciblée** : message unique montré UNIQUEMENT aux personnes **connectées, avec un prénom, sans photo** — 2 fois maximum espacées de 14 jours, 1 seul message par visite, jamais avant 12 s (compteurs `monacout_photo_asks` / `monacout_photo_last_ask`). Sans elle, personne n'aurait su que la photo existait. Mesures PostHog : `photo_prompt_shown`, `photo_added`, `photo_later`.
- **Garde-fous anti-casse** : `useSocial` interroge `profiles` avec `select('*')` et NON une liste figée de colonnes (sinon la liste d'amis échouerait si `avatar_url` manquait) ; `saveProfile` réenregistre **sans la photo** si l'écriture échoue → personne ne peut perdre son prénom à cause d'une photo. **Personne n'a eu à se réinscrire.**

**↕️ TRI STRICTEMENT CHRONOLOGIQUE (OTA v0.0.66) — changement important.** L'app triait chaque journée en **trois étages** (`_sortTier` : événements, puis fiches annuaire `pinLast`, puis APÉRO/SOIRÉE en dernier). Conséquence absurde : un happy hour de **15h30 s'affichait après un concert de 20h30**, et le bien-être de 8h du matin arrivait en fin de journée. **Les étages sont supprimés** : `_sortTier` renvoie toujours 0, le tri se fait uniquement à l'heure.
- **Horaires en toutes lettres** (`_eventHour` dans events.js) : **« En journée » → 11h**, **« En soirée » → 21h**. Sans ça, faute d'heure chiffrée, ces fiches tombaient tout en bas de la journée.
- **La carte cinéma passe de 10h30 à 14h00** — dans `update-cinema.mjs` (donc pour toutes les régénérations du mercredi) ET dans les fiches déjà en place.

**👁️ RAPPEL — MUSÉES ET SPAS NE SONT PAS DANS LE FIL** (OTA v0.0.62, à ne pas défaire). Les deux fiches d'annuaire permanentes (« Musées de Monaco ouverts », « Bien-être : spas & studios ») sont retirées du défilement et n'apparaissent **que** sous les filtres **Musée** et **Bien-être**. Règle dans `HomeScreen.jsx` : `e.pinLast === true && e.cat !== "CINÉMA"` masqué quand aucun filtre de catégorie n'est actif. **La carte cinéma reste dans le fil** : son contenu change chaque semaine, ce n'est pas une information permanente.

**🏷️ Libellé** : le bouton sous « Aujourd'hui / Semaine / Week-end / Agenda » s'appelle **« Musée/Ciné/Atelier »** (au lieu de « Culture/Ateliers ») — plus parlant, contenu du filtre inchangé. Même libellé pour les centres d'intérêt à l'inscription.

**📣 Bandeau du soir** : passé du format colonne (texte centré, bouton dessous → presque carré) au **rectangle plat** — texte à gauche, bouton à droite sur la même ligne, coins à 3 px, largeur 92 %.

**🔳 QR CODES — état vérifié le 3 août** (décodés avec le moteur Vision de macOS, script dans le scratchpad) :
- ✅ **Flyer A4, cartes de visite, chevalet, porte-addition** → tous encodent `https://apps.apple.com/fr/app/monacout/id6774785049`. C'est la bonne cible : **25,3 % des visiteurs de la fiche App Store installent l'app**.
- ⚠️ **`~/Desktop/MonacOut-QR.png` (12 juin) → `https://monacout.vercel.app`** : l'ANCIEN projet Vercel (sans tiret) et le *site*, pas l'App Store. **À remplacer s'il a été imprimé quelque part.**
- **✅ RÉGLÉ le 3 août — ⚠️ NE PAS SUPPRIMER cette redirection.** Le QR du 12 juin est affiché dans un lieu très passant : impossible de le réimprimer, mais on a changé la destination de son adresse. `vercel.json` renvoie désormais **la racine de l'hôte `monacout.vercel.app` vers l'App Store** (307, temporaire). La règle est volontairement étroite : elle ne vise **que cet hôte et que la racine**, donc `monacout.com` reste le site, et `events.json`, `notif-config.json`, `capgo/latest.json`, l'AASA et les liens `?invite=` / `?event=` passent à travers sans être touchés (les six ont été vérifiés après coup). Si un jour cette redirection semble inutile, se souvenir qu'un QR imprimé en dépend.
- **🩹 Piège rencontré** : `vercel.json` est **validé strictement** — une simple clé `_comment` a mis **les DEUX projets en ERROR** (monac-out ET monacout). Les sites ont continué de servir le dernier déploiement réussi (aucun utilisateur n'a rien vu), mais plus aucune mise à jour n'aurait pu partir. **Ne jamais mettre de commentaire dans un fichier de configuration JSON** ; et après toute modification de `vercel.json`, vérifier l'état des déploiements (`readyState`), pas seulement que le site répond 200.
- Règle : pour obtenir des installations, diffuser le **lien App Store** ; garder `monacout.com` pour montrer le produit en dix secondes (à un commerçant par exemple).

## À FAIRE — partager le JOUR d'une participation (identifié le 11 août 2026)

**Le défaut** : la table Supabase `participations` ne contient que `user_id` et
`event_id`. **Aucune date.** Une exposition ouverte des mois n'a qu'un identifiant :
impossible de savoir quel jour une amie y est allée. Stéphanie voyait donc « Nadège »
sur le Mariage du siècle **d'aujourd'hui** alors qu'elle y était allée la semaine
précédente.

**Contournement en place** : aucune amie n'est affichée sur une fiche `ongoing` dans le
fil (`HomeScreen`, prop `friendsGoing`). Elles restent visibles dans la fiche qu'on
ouvre, où aucun jour n'est sous-entendu. Le jour que l'utilisatrice choisit pour
elle-même est retenu en local (`monacout_jours_participation`), donc jamais partagé.

➜ **La même technique d'identifiant composé pourrait régler ce cas** (`id × 1000 +
n° du jour`, cf. `lib-lieux.mjs`) : c'est la prochaine étape pour remettre Nadège au bon
jour du Mariage du siècle au lieu de la masquer.

**Le vrai correctif**, quand Stéphanie pourra exécuter une requête dans Supabase
(SQL Editor) :

```sql
alter table participations add column if not exists jour date;
alter table participations add column if not exists lieu text;
```

Ensuite, côté code : `toggleParticipation(eventId, jour)` écrit `jour`,
`useSocial` le relit, et `friendsGoingTo(eventId, date)` ne renvoie que les amies
inscrites CE jour-là. On peut alors réafficher les amies sur la bonne journée, dans le
fil comme dans la fiche. **Ne pas encoder le jour dans `event_id`** (par exemple
`id * 1000 + n° du jour`) : ça casserait les favoris et les participations existantes.

## Journal — 11 août 2026 (ter) — « où sont les expos ? »

**❓ Question de Stéphanie, en apparence anodine.** Les expositions étaient bien là — 9 en cours dans le fil. Mais en vérifiant j'ai trouvé la panne qu'elle décrivait depuis des jours sans qu'on l'identifie : *« quand je cherche à partir du calendrier je ne les vois pas »*. Je croyais à des événements manquants. C'était un défaut d'affichage.

**Le mécanisme.** Une fiche `ongoing` ne porte **qu'une seule date : celle du jour**, réécrite chaque nuit. Elle sortait donc du fil dès qu'on demandait autre chose qu'aujourd'hui :
- « Ce week-end » → **aucune** exposition, alors qu'elles sont toutes ouvertes samedi et dimanche
- calendrier au 11 septembre → **aucune** exposition, alors que Victor Brauner est ouvert jusqu'en janvier 2027

**Le correctif ne se contente pas de rustiner l'affichage : il coupe la dépendance au script de nuit.** Une fiche `ongoing` est désormais retenue tant que `until` n'est pas passée, dans les quatre endroits listés au § « Fiches EN COURS ». Mesuré : week-end du 15-16 août 44 → 56 fiches ; 11 septembre 17 → 27 ; 3 octobre 18 → 26, avec les origamis et le Mariage du siècle correctement retirés puisque terminés.

**⚠️ Le vrai danger était ailleurs, et il était silencieux.** `cleanup-events.mjs` supprimait **définitivement** toute fiche datée d'avant-hier, sans exception pour les `ongoing`. Un seul passage de CI manqué et une exposition ouverte jusqu'en janvier disparaissait pour de bon, sans alerte, sans trace. Simulation à 3 jours sans script : **13 fiches en cours effacées**. Le nettoyage refuse maintenant de toucher une fiche dont `until` est à venir, et `quality-check.mjs` signale toute fiche `ongoing` sans `until` ou avec un `until` illisible.

**🖐️ Bug signalé par Stéphanie dans la foulée : « l'image de l'app bouge de gauche à droite avec le doigt ».** `src/index.css` ne contenait aucune protection sur l'axe horizontal — la page entière se laissait tirer de côté. Verrou `overflow-x: hidden` + `overscroll-behavior-x: none` sur `html`, `body` et `#root`. Les rangées qui défilent VRAIMENT de côté (les filtres, `overflow-x` local) continuent de fonctionner : le verrou ne porte que sur la page.

**Leçon.** Une question de Stéphanie qui commence par « où sont… » ne signifie pas forcément qu'il manque des données. Ici les données étaient complètes depuis le début : c'est le chemin pour y accéder qui était cassé. **Vérifier l'affichage sur les autres filtres et sur une date future, pas seulement sur le fil du jour.**

## Journal — 11 août 2026 (bis) — les plannings de piscine se lisent tout seuls

**❓ « Comment faire pour que tu aies toujours ça tous les jours exactement sans que j'intervienne ? »** Les 133 fiches aquagym/pilates venaient de PDF que Stéphanie m'avait envoyés et que j'avais lus à la main. Ça ne tient pas : les plannings changent à chaque saison et les fiches s'arrêtaient au 7 octobre.

**🏊 `scripts/piscines.mjs`, câblé dans `daily-check.yml`.** Deux fois par jour, il ouvre les pages des deux piscines sur mairie.mc, y trouve les PDF de planning, **reconstitue les tableaux par la POSITION des mots** dans le document (une extraction de texte ordinaire perd les colonnes et rend le tableau inexploitable), puis régénère les fiches.
- **Il choisit le PDF dont la PÉRIODE couvre aujourd'hui.** Première version : il prenait le premier PDF lisible et a servi le **planning de juin le 11 août**. Il lit maintenant « Du 1er juillet au 7 octobre 2026 » en tête de document et ne retient que celui-là. La date de fin des fiches suit la période du PDF, elle n'est plus écrite en dur.
- **⚠️ GARDE-FOU : si un PDF devient illisible, le script NE TOUCHE À RIEN et alerte.** Éprouvé en simulant des PDF introuvables : 136 fiches avant, 136 après, deux alertes. **Mieux vaut un planning d'hier qu'un fil vide** — un script qui efface du bon contenu parce qu'il n'a pas su lire est pire que pas de script.
- **Idempotent par marqueur `psc:`** — il ne retire que ses propres fiches, jamais celles des autres (leçon du 7 août sur le générateur nightlife).
- Le passage quotidien **échoue visiblement** si une lecture rate.

**Résultat : le filtre Bien-être passe de 1 événement sur 7 jours à 151 fiches.**
- **Stade Nautique** (plein air, Port Hercule, jusqu'au 7 oct) : aquabike lun 7h15+12h30, mar 12h30+18h30, mer 7h15+12h30 + **aquagym 18h30**, jeu 12h30+18h30, ven 12h30, sam et dim 8h.
- **Piscine Saint-Charles** (couverte 28-32°C + salle de sport, **fermée en août**) : Aquagym, Aquatonic, Aquabike, Aquarelax, Aquatrampo, ATF, Aquapower+ dans l'eau ; Pilates, Oxygène, Stretching, Body Sculpt, Spinning en salle.
- **Une fiche par jour et par piscine**, jamais une par cours : sept fiches quotidiennes noieraient le fil, exactement le défaut reproché aux apéros.

**🔎 Le breathwork reste introuvable.** Hoolon Wellness est une boutique de massages sans planning en ligne ; Pilates Fit Club, Yoga Monte-Carlo et Yoga Solstice passent par des systèmes de réservation fermés ou par Instagram. Rien à importer automatiquement de ce côté.

## Journal — 11 août 2026 (la reprise de PrinciPocket ne dépend plus de personne)

**❓ LA QUESTION DE STÉPHANIE** : « que peut-on faire pour être sûr que tu mets tous les events qui sont dans PrinciPocket, sans mon intervention ? » Elle avait testé trois événements au hasard : un absent (rentrée des catéchistes), deux introuvables faute du bon nom (salon du livre, Pesquet).

**🐛 POURQUOI L'ANCIEN SCAN RATAIT DES CHOSES.** `principocket-scan.mjs` comparait les **titres** avec un rapprochement flou : **deux mots communs de 4 lettres suffisaient** à déclarer un événement « déjà présent ». « Journée de rentrée 2026 des catéchistes » était confondue avec « Heure du conte rentrée Médiathèque » (*rentrée* + *2026*). C'est un **faux NÉGATIF** — il cache un manque au lieu d'en inventer un, ce qui est bien pire, car rien ne le signale jamais.

**✅ CE QUI REMPLACE — `scripts/import-principocket.mjs`, câblé dans `daily-check.yml`.** Trois principes :
1. **Comparaison par DATE + LIEU, jamais par titre seul.** Deux événements le même jour au même endroit sont le même ; deux titres qui se ressemblent ne le sont pas.
2. **Deux sources, pas une** : la liste paginée `/en/events?page=N` ET les pages mois par mois `/en/events-for/AAAA-MM` sur 12 mois. Elles ne contiennent pas la même chose.
3. **Une fiche par JOUR** pour les événements sur plusieurs jours (le stage de gravure du 9 au 11 n'existait que le 9).
Il reconnaît aussi les fiches **`ongoing`**, qui couvrent une période mais ne portent que la date du jour — sans ça il croyait manquants Victor Brauner, Heritage at Risk, Toumaï, Magies d'ailleurs et le Mariage du siècle.

**📒 LE REGISTRE — c'est lui qui garantit qu'on ne perd rien.** `principocket-registre.json`, **commité** à chaque passage, garde pour CHAQUE événement PrinciPocket la date où il a été vu la première fois et son sort (`importe` / `deja` / `ecarte` + motif). Sans registre, un événement écarté ne laisse **aucune trace** : il est réexaminé et réécarté chaque nuit, en silence, indéfiniment. **Un écart de plus de 3 jours fait échouer le passage quotidien** — visible en rouge sur GitHub.

**Résultat du premier passage : 169 événements lus, 26 importés** (Monaco Card Show, Café Littéraire, Picnic Music Live, LUXE PACK, SPORTEL, BNI, Shrek, Shishkin, et toute la saison 2027 de l'OPMC — Netrebko, Volodos, Schiff, Dutoit, Stutzmann, Le Tricorne), **8 écartés** pour heure non publiée ou lieu inexploitable, tous inscrits au registre.

**🎺 LES THÈMES DES LIEUX D'APÉRO — limite à connaître.** Balayage des sites des 47 lieux d'apéro/brunch à la recherche de rendez-vous thématiques récurrents : **un seul** (le Twiga) publie son programme sur son site — il annonce vendredi ET samedi, le samedi manquait, 26 fiches → 52. **Tous les autres annoncent sur Instagram**, illisible par un script. Les captures d'écran de Stéphanie restent donc irremplaçables : c'est ainsi qu'on a eu Trumpet Nights et Formula 1 Live chez Sexy Tacos.

**📛 NOMMER LES FICHES COMME LES GENS LES CHERCHENT.** Deux événements bien présents étaient introuvables : le « Salon du livre Monaco » (cherché sous *international book fair* → renommé **Salon International du Livre de Monaco**) et la conférence spatiale du 11 septembre (cherchée sous *Pesquet*, absent du titre). **Règle : le titre doit contenir le nom que le public retiendra** — l'artiste, l'appellation officielle.

## Journal — 8-9 août 2026 (d'où viennent vraiment les gens + le lien d'invitation mène à l'app)

**🔍 ON SAIT ENFIN PAR OÙ LES GENS ARRIVENT — et ce n'est pas Instagram.** En listant les adresses réellement ouvertes (PostHog, `$current_url`) :
| Adresse | Personnes (14 j) |
|---|---|
| `capacitor://localhost` (app installée) | 76 |
| **`monac-out.vercel.app/?invite=4750b5`** | **14** |
| **`monacout.com/?utm_source=chatgpt.com`** | **13** |
- **Le lien d'invitation de Nadège, à lui seul, a amené 14 personnes.** C'est le premier canal d'acquisition, devant tout le reste. ⚠️ Un lien d'invitation ouvre **le SITE**, jamais l'App Store : ces gens découvrent Monac'Out sans jamais l'installer. C'est ce qui explique qu'il y ait plus de nouveaux appareils que de téléchargements.
- **ChatGPT envoie du monde** : 13 personnes avec la marque `utm_source=chatgpt.com`. Personne n'a rien fait pour ça. À surveiller, ça peut devenir un vrai canal.
- **42 personnes sur 118 utilisent l'app depuis un navigateur**, sans l'avoir installée.
- Deux liens d'invitation ouverts avec des codes **inexistants** (`3413x0`, `3i1390`) : recopie manuelle fautive ou lien tronqué par une messagerie.

**📲 LE LIEN D'INVITATION MÈNE MAINTENANT À L'APP (OTA v0.0.76).** Les 20 personnes ayant ouvert une invitation étaient toutes dans un **vrai navigateur** (Safari 10, Chrome iOS 7, bureau 3) — pas dans un navigateur intégré. Elles n'avaient pas l'app et **rien ne leur proposait de l'installer**.
- Carte affichée avec le **prénom de l'amie** (lu dans `profiles` via le code du lien — jamais écrit en dur), le bouton App Store, et **le code affiché en clair** : l'App Store ne peut pas transporter le code, sans lui l'amitié serait perdue après installation.
- **Étendu à TOUS les visiteurs du site sur iPhone** (pas seulement les invités) : même carte après 8 s, **3 fois maximum espacées de 7 jours** (`monacout_install_asks`).
- **Pas de « continuer sur le site »** — décision de Stéphanie. Une croix discrète reste : un écran sans issue est ce qui a produit la page noire du 7 août.
- ⚠️ **iPhone UNIQUEMENT** : envoyer un Android vers l'App Store d'Apple ne mène nulle part tant que l'app Android n'est pas publiée. Jamais affichée dans l'app installée. 8 cas simulés.
- Mesures : `invite_web_shown` (props `source`), `invite_install_clic`, `invite_web_ferme`.

**🗺️ RAPPEL DE PÉRIMÈTRE — « Monte-Carlo » dans le nom ne veut PAS dire Monaco.** Deux exclusions le même jour, toutes deux découvertes en allant à l'adresse officielle : **Mission XY** (Cap d'Ail 06320) et **La Vigie Zanoni** — malgré « Monte-Carlo Beach », son adresse est **Roquebrune-Cap-Martin 06190**. Règle 15. **Toujours vérifier le code postal sur le site de l'établissement, jamais se fier au nom.**

**🪤 FICHES D'ANNUAIRE : elles sont en SÉRIE, pas redatées.** « Musées de Monaco ouverts » et « Bien-être » existent en **une fiche par jour sur 338 jours**. En les voyant datées de la veille j'ai cru qu'elles n'étaient plus mises à jour et je les ai passées en `ongoing` — ce qui créait un doublon **chaque jour**. Rattrapé par le contrôle des ids en double avant publication. ⚠️ Une fiche datée d'hier n'est pas forcément cassée : c'est peut-être simplement celle d'hier, que `cleanup-events.mjs` supprimera.

**🎐 POP-UP DE L'ÉTÉ SBM (campagne « Monte-Carlo Glow Up 2026 »)** — inventaire fait le 9 août :
- ✅ **Jardin Belle Époque by Perrier-Jouët**, Square Beaumarchais face à l'Hermitage, 14h-20h (12h le week-end), jusqu'en octobre
- ✅ **Origamis géants** : oiseaux et papillons en fibre peinte, depuis le 9 juin, au Casino, Hôtel de Paris, Hermitage, Monte-Carlo Bay, Casino Café de Paris et avenue des Beaux-Arts. Illuminés la nuit, **libre d'accès**. ⚠️ **Date de fin NON COMMUNIQUÉE** par SBM (campagne « printemps-été ») : bornée au 22 septembre, **à revérifier fin septembre**.
- ✅ **Las Brisas, soirées créoles** au Monte-Carlo Bay, du 10 juillet au 23 août, dîners en musique au coucher du soleil
- ✅ **Kids Club éphémère** du Monte-Carlo Bay avec Petit VIP, jusqu'au 31 août
- ❌ **La Vigie Zanoni** : adresse officielle **Roquebrune-Cap-Martin 06190**, en France malgré « Monte-Carlo Beach » → règle 15
- ❌ **Coupe du Monde FIFA** dans les bars SBM : terminé le 19 juillet, passé

**⚖️ DEUX DOUBLONS ASSUMÉS, à ne pas « corriger »** : le ven 14 août au **Twiga** (soirée générique + DJ set nommé de Notre Dame) et **Las Brisas** le dimanche (brunch de midi + dîner créole du soir). Le contrôle qualité les signale ; ce sont bien deux choses différentes au même endroit. **Stéphanie a tranché le 5 août : on ne fusionne pas.**

**➕ Ajouts du 9 août** : Gucci × La Rose des Vents (en cours jusqu'au 31 oct), fiche annuaire **Jardin Exotique et Grotte** (rouvert le 30 mars après 6 ans, horaires par saison, 12/18 €, gratuit pour les Monégasques), **visites patrimoniales** des 12 et 19 août (Place du Casino, 16h-18h — le Policier a refusé le lien `culture.mc`, règle 16, bascule sur `gouv.mc`), **Jardin Belle Époque by Perrier-Jouët** et **Kids Club éphémère** du Monte-Carlo Bay. **Le Fernet** ajouté au tableau des sources (aucun événement publié à ce jour). Le salon art3f des 11-13 sep était **déjà présent** avec les bons horaires.

## Journal — 7 août 2026 (le lien d'invitation vide + liens suivis par canal)

**📣 LE BANDEAU DU HAUT EST SUPPRIMÉ — l'annonce devient un carré central (OTA v0.0.73).** Le rectangle se plaçait **au-dessus du logo** et, la croix ne mémorisant rien, il **revenait à chaque ouverture de l'app**. Stéphanie : « il bloque le logo et est agaçant ». ⚠️ **Ne pas le remettre en haut.**
- Même facture que les messages qu'elle apprécie (fond ivoire, filet or, coins arrondis, fond assombri) : surtitre doré « Ce soir » / « Demain soir », le titre de l'événement, bouton « Voir », puis « Fermer ». Fermeture aussi en appuyant à côté.
- **Une apparition PAR PHASE, deux par événement maximum** : une fois la veille, une fois le jour J. Mémorisé dans `localStorage.monacout_annonces_vues` (clé `id|phase`, 30 dernières). Vérifié en simulant 6 ouvertures successives.
- **Sort à 2,8 s**, donc AVANT la demande de notifications (3,5 s), et pose `promptedThisSessionRef` → **jamais deux messages empilés** dans une visite. L'annonce est du contenu, elle passe avant les demandes.
- Mesure PostHog : **`annonce_vue`** (props `annonce`, `phase`). Le pilotage reste `public/notif-config.json` → `announcements[]`, inchangé (git push suffit, pas de passage par Apple).

**🚨 ÉCRAN NOIR — `target="_blank"` EST DANGEREUX DANS L'APP NATIVE.** La v0.0.73 mettait un bouton « Découvrir » sur le carré, repris tel quel de l'ancien bandeau, qui ouvrait le site du lieu avec `target="_blank"`. Sur iPhone, ça ouvre une fenêtre **sans barre d'adresse ni bouton retour** : **écran noir, impossible de revenir dans l'app**. Stéphanie l'a vécu quelques minutes après la publication. Désactivé en urgence (v0.0.74), refait proprement (v0.0.75).
- **Ma faute, et la leçon** : j'avais simulé l'affichage du carré, jamais le CLIC. **Un lien qui marche dans un navigateur ne marche pas forcément dans l'app native** — c'est le même code, ce n'est pas le même environnement.
- ⚠️ **`target="_blank"` est utilisé AILLEURS**, notamment sur les boutons **« Réserver »** et **« Voir »** des fiches (`EventCard.jsx` l. 337/380, `Shell.jsx` l. 221/222/275, `EventCard.jsx` l. 33 `window.open`). **À vérifier sur un vrai iPhone avant d'y toucher** — s'ils produisent le même écran noir, c'est bien plus grave que l'annonce, et ça expliquerait peut-être le très faible taux d'ouverture de fiche. Non corrigé au 7 août : ne pas casser ce qui marche peut-être.
- **RÈGLE POSÉE PAR STÉPHANIE (7 août)** : « je veux un carré avec l'info SUR le carré, **je ne veux pas inciter les gens à sortir de l'app** ». Le carré porte donc **titre + lieu + heure (+ ENTRÉE LIBRE)**, lus dans la fiche via l'id de l'annonce (`auto-2067` → fiche 2067), et **un seul bouton « J'ai vu »**. ⚠️ **Ne jamais y remettre de lien sortant.**


**💌 LE LIEN D'INVITATION POUVAIT PARTIR SANS CODE (OTA v0.0.72).** Samantha s'inscrit à 11h54, partage aussitôt son lien ; Stéphanie l'ouvre → « Code introuvable ». Cause : `FriendsScreen.jsx` construisait le lien avec **`auth.profile?.invite_code || '…'`**. Profil pas encore chargé → lien contenant l'**ellipsis**, amitié perdue **en silence** (aucune erreur nulle part, personne ne signale une amitié qui ne s'est pas faite). Le code de Samantha, `578eaa`, était parfaitement valide.
- **Corrigé** : `codePret` valide le code (`/^[a-z0-9]{4,}$/i`) avant toute construction de lien, et `shareInvite()` refuse de partir en affichant « Un instant, ton code arrive… ». Message d'échec réécrit : « Ce code n'existe pas — demande à ton amie de renvoyer son lien » (« Code introuvable » laissait croire à une panne).
- **🪤 BOMBE À RETARDEMENT DÉSAMORCÉE AU PASSAGE** : la redirection du QR du 12 juin (`monacout.vercel.app/` → App Store) **avalait les liens d'invitation**. Un `source: "/"` dans `vercel.json` ne compare **que le chemin**, jamais la query — donc `/?invite=xxx` partait vers l'App Store. Le journal du 3 août affirmait que ces liens avaient été vérifiés : ils l'avaient été sur `monacout.com`, pas sur l'hôte concerné. Corrigé avec `missing: [{query invite}, {query event}]`. **Leçon : vérifier une règle d'hôte SUR CET HÔTE, pas sur un autre.**
- **🛡️ POUR QUE ÇA NE REVIENNE PAS — `scripts/check-invitations.mjs`, câblé dans `daily-check.yml`.** Il contrôle les **trois maillons**, qui cassent indépendamment : (1) chaque profil a un code exploitable et unique ; (2) le garde-fou est toujours dans `FriendsScreen.jsx` — il est **épinglé par une expression régulière**, donc le retirer fait échouer le CI ; (3) chaque hôte du lien répond **200** et ne redirige pas. **Validé en réintroduisant volontairement le bug sous ses deux formes** : sortie en code 1 à chaque fois, 0 quand tout va bien. L'étape finale du workflow échoue visiblement s'il crie.

**🔗 LIENS SUIVIS PAR CANAL** — 171 téléchargements sans savoir d'où ils venaient. `monacout.com/insta`, `/story`, `/fb`, `/app` passent par `public/go.html` : la page enregistre le canal (événement PostHog **`lien_suivi`**, propriété `canal`) puis redirige vers l'App Store.
- **Pourquoi une page et pas une redirection** : une redirection 307 n'exécute aucun code, donc ne peut rien compter. L'événement part avec `keepalive` pour survivre à la navigation immédiate.
- ⚠️ **Le canal se lit dans le CHEMIN, jamais dans `?s=`** : la réécriture Vercel est **côté serveur**, l'adresse du navigateur reste `/insta` et `location.search` est VIDE. Premier essai : les quatre liens remontaient « inconnu ». Simulé sur les 6 adresses possibles avant publication.
- **Les flyers imprimés ne passent pas par là** (ils encodent l'App Store en direct et ne sont pas réimprimables) — décision de Stéphanie le 7 août.
- Complément possible, non fait : les **liens de campagne Apple** (App Store Connect → App Analytics → Acquisition), qui comptent les *installations* et non les clics. Exigent un jeton propre au compte Apple.

## Journal — 5 août 2026 (mesure du défilement, e-mails, groupes Facebook)

**📘 NOUVELLE SOURCE DE DÉCOUVERTE : LES GROUPES FACEBOOK MONÉGASQUES.** Stéphanie y trouve des événements qui n'existent sur AUCUN agenda officiel ni sur PrinciPocket — **« Les mamans et papas de Monaco »** et **« Awakened Monaco »** ont donné trois fiches en une fois. Ces groupes annoncent le tissu associatif et parascolaire (stages enfants, bien-être, collectifs) que les agendas institutionnels ignorent. ⚠️ Comme pour Poivre & Sel : le groupe sert à **repérer**, jamais de `link` — remonter au site officiel du lieu ou de l'organisateur. Et **ne jamais publier le portable personnel** d'un particulier qui organise : mettre le téléphone du LIEU (règle 14).
- **Vérifier l'affiche par ses cohérences internes** : celle de l'Étoile de Monaco annonçait « du lundi 17 au vendredi 21 août » — les quatre jours de semaine tombaient juste, le téléphone et l'adresse correspondaient au site officiel. C'est ce qui l'a rendue publiable alors que le site du club ne mentionne pas les stages d'été.
- **Ajoutées ce jour** (ids 4775-4786) : **Notre Dame en DJ set au Twiga** ven 14 août (producteur parisien, label Paranormal, billets dès 80 €) ; **immersion au gong** au Stars of Monaco sam 8 août (participation libre) ; **stage de trampoline de l'Étoile de Monaco**, dès 5 ans, **une fiche par jour** sur les deux semaines (17-21 et 24-28 août) — sinon le stage serait introuvable du mardi au jeudi, exactement le bug de Nadège.
- **Non retenu** : les cours d'échecs particuliers annoncés dans le groupe. Ni lieu fixe, ni date, ni horaire — « à domicile ou en ligne », réservation par message privé Facebook. La règle 13 exige une salle précise et la règle 16 interdit un lien Facebook. Un cours particulier n'est pas une sortie.

**🪤 PIÈGE DÉSAMORCÉ DANS `restore-nightlife-monthly.mjs`.** Le script supprimait chaque nuit non seulement ses propres fiches (`nlg:1`) mais **toute fiche dont le `source:` correspondait à un de ses 36 lieux**. Conséquence : une soirée exceptionnelle écrite à la main dans un club récurrent (le DJ set de Notre Dame au Twiga) **aurait disparu la nuit suivante, sans erreur ni trace**. Vérifié avant de corriger : cette règle ne concernait plus aucune fiche existante (c'était un nettoyage d'avant le marqueur `nlg:1`). Le script ne supprime désormais **que ce qu'il a lui-même écrit**. Contrôlé après coup : 1 359 fiches nightlife régénérées, total inchangé, fiches manuelles intactes. **Règle générale : un script ne doit jamais supprimer une ligne qu'il n'a pas écrite.**

**⚖️ DOUBLON ASSUMÉ, À NE PAS « CORRIGER »** : le ven 14 août, le Twiga a **deux fiches** — la soirée du vendredi générée automatiquement, et le DJ set nommé de Notre Dame. Le contrôle qualité le signale et **c'est normal** : la fiche générique ne dit pas qui joue, la fiche nommée est celle qui donne envie. Même décision que pour le Columbus le 28 août (concert Los Chulos + apéro terrasse Tavolo) : **Stéphanie a tranché le 5 août, on ne fusionne pas.**

**📬 E-MAILS DE CONNEXION — CE QUI A ÉTÉ VÉRIFIÉ.** 58 comptes existent dans Supabase Authentication pour seulement 37 profils : **21 personnes (36 %) demandent un code sans jamais finir**. ⚠️ Supabase crée la ligne du compte **dès la demande du code**, avant toute validation — donc « 58 utilisateurs » ne veut PAS dire 58 inscrits.
- Hypothèse « ça part en spam » **non confirmée** : contrôle de la boîte Gmail sur 60 jours → **aucun code en indésirables, aucun rebond**, expéditeur bien `bonjour@monacout.com`, et le code figure **dans l'objet** du mail. Ça ne dit rien des autres messageries (iCloud, Orange) que l'on ne peut pas observer.
- ~~**Suspect principal : la panne du 1er août**~~ — **TRANCHÉ LE 16 AOÛT 2026, ET C'ÉTAIT FAUX.** La clé `service_role` a permis de lire `auth.users` : sur **67 comptes, les 67 ont validé leur code**. Personne n'a jamais été bloqué par un e-mail non reçu. La panne du 1ᵉʳ août n'a laissé aucune victime.

**🧪 D'ABORD : RETIRER NOS PROPRES TESTS, SINON TOUT EST FAUX.** La base contient **17 comptes de test** (`jetayre+…`, `@example.com`) dont 3 sont allés jusqu'au prénom (`TestPhoto`, `AprèsMaj`, `TestV65`). Question de Stéphanie, le 16 août : *« ceux sont tes tests ? »* — et oui, ils l'étaient. J'avais d'abord annoncé « 22 abandons, 33 % », dont **14 étaient mes propres essais**. Le pic du 24 juillet était à 7/9 des tests.
➜ **Filtrer sur `/\+|test|fix\d|example\.com/` avant tout calcul sur les comptes.**

**🎯 LA PERTE EST AU DERNIER ÉCRAN, PAS DANS L'E-MAIL.** Une fois les tests retirés :
**50 personnes réelles, 42 prénoms → 8 (16 %) reçoivent leur code, le saisissent, se
connectent, puis ferment l'écran « Comment tu t'appelles ? » sans répondre.** Elles ont un
compte valide et inutilisable : sans prénom, elles n'existent pour aucune amie.
- Réparties **une par jour environ, sur un mois** (12 et 22 et 26 juillet, 2 le 24, puis 1ᵉʳ, 2 et 9 août). Un filet régulier, pas un incident.
- **1 seule est revenue** un autre jour. L'écran se réaffiche pourtant à chaque ouverture tant que le prénom manque.
- ⚠️ **Leur renvoyer un code ne sert à RIEN** : elles en ont déjà eu un et il a marché. Et un code de connexion **expire en ~1 h** — un envoi groupé arrive mort, ce qui prouverait à ces gens que l'app est cassée. Le levier est l'écran, pas l'e-mail.

**Comment relire ces chiffres** (la clé `service_role` est dans `.env.local` sous `SUPABASE_SERVICE_KEY`) :
```bash
curl -s "$U/auth/v1/admin/users?per_page=200" -H "apikey: $S" -H "Authorization: Bearer $S"
```
Comparer les `id` avec ceux de `profiles` : la différence, ce sont les comptes sans prénom.
- **✅ DMARC AJOUTÉ le 5 août 2026** (il manquait ; DKIM et SPF étaient déjà là). `TXT _dmarc.monacout.com` = **`v=DMARC1; p=none`** (rec_ea3b38d17b4b510dd955e04b). **`p=none` ne bloque rien** : il déclare la politique, ce que Gmail, Yahoo et iCloud regardent en premier depuis 2024. ⚠️ **Volontairement SANS `rua=`** : la première version envoyait les rapports XML sur `contact@`, Stéphanie ne veut pas être encombrée. La protection est identique, on renonce simplement à la visibilité sur les rejets. Ne pas « corriger » en remettant `rua`.
- **🧪 CHAÎNE D'INSCRIPTION TESTÉE DE BOUT EN BOUT après le changement DNS** (méthode à réutiliser, elle ne crée AUCUN compte parasite) : envoyer un code à une adresse **qui a déjà un compte** (`jetayre+fix1785580701@gmail.com`) → `POST /auth/v1/otp` doit rendre **200** (500 = envoi cassé), le mail arrive en quelques secondes **en boîte de réception**, puis `POST /auth/v1/verify` avec le code rend un `access_token`. Vérifier ensuite que le nombre de profils n'a pas bougé. Le 5 août : 200, mail reçu, session ouverte, 37 profils avant et après.
  - **Comment le DNS se modifie** (pas d'accès par l'outil Vercel de Claude, qui ne gère pas le DNS) : `npm i --no-save vercel` puis `./node_modules/.bin/vercel dns add|ls monacout.com …`. Le compte `jetayre` est **déjà connecté** sur cette machine (`~/Library/Application Support/com.vercel.cli/`). ⚠️ Installer la CLI **en local** avec `--no-save` : l'install globale demande sudo, et `--no-save` évite de polluer `package.json`.
  - **Toujours faire `vercel dns ls monacout.com` AVANT d'ajouter**, et revérifier après coup que les **MX ImprovMX** (réception de `contact@`), le **SPF de `send.`** et le **DKIM Resend** sont intacts — ce sont eux qui font marcher les codes de connexion.
- **OTA v0.0.71** : l'écran du code indique désormais où chercher — « Rien dans ta boîte ? Regarde dans les **indésirables** — l'email vient de **bonjour@monacout.com** ». Donner l'adresse exacte permet de **rechercher** le mail au lieu d'abandonner.

**📊 LE TRAFIC SUIT LES PUBLICATIONS INSTAGRAM, RIEN D'AUTRE.** 19 nouvelles personnes le 2 août, 13 le 4 août — et **0 le 5 août**, jour sans publication. Sur 7 jours : 66 arrivées en direct, 1 via Google, 1 via Facebook. Rétention réelle (535 appareils, calculée côté serveur) : **18,3 % reviennent un 2ᵉ jour, 11,6 % à J+7, 6 % à J+28**, et **64 % n'ouvrent l'app qu'une seule fois**. Apple annonce 6,5 % / 0,3 % mais son graphique est « Opt-in Only » : quelques personnes à peine, non représentatif.
- ⚠️ **PIÈGE HogQL** : l'API PostHog renvoie **100 lignes maximum par défaut**. Une première mesure de rétention faite en récupérant les personnes ligne par ligne portait donc sur 100 appareils sur 535. **Toujours agréger côté serveur** (`countIf`, `count(DISTINCT …)`), jamais compter des lignes rapatriées.

## Journal — 4 août 2026 (les 24 fiches signalées reprises une par une → 0 signal)

**Le contrôle qualité (`scripts/quality-check.mjs`) est retombé à ZÉRO signal** sur 2 497 fiches. Ce que la reprise manuelle a révélé — utile pour la prochaine fois :

- **🐛 LE BUG DE FOND : le robot date une exposition à son DERNIER JOUR.** PrinciPocket publie « du 6 juillet au 26 février » et le robot n'en retient qu'une date. L'expo était donc **invisible pendant toute la période où l'on pouvait y aller** (c'est le bug qu'a rencontré Nadège). Corrigées ainsi (`ongoing:true` + `until:"AAAA-MM-JJ"`, redatées chaque jour) : **Victor Brauner** (Villa Paloma, jusqu'au 3 jan 2027), **Un Mariage sous les projecteurs** (Institut Audiovisuel, jusqu'au 26 fév 2027), **Patrimoine en danger** (jusqu'au 4 oct 2026). → **Signe qui doit alerter : une fiche EXPOSITION sans `ongoing`.**
- **🗺️ DEUX ERREURS DE LIEU dues au rapprochement par mot-clé** — le robot associe un mot du titre à un lieu du tableau et se trompe :
  - « Heritage at Risk » était mise dans l'**Église Saint-Martin** ; elle est en réalité **sur les grilles des Jardins Saint-Martin** (expo photo en plein air, gratuite).
  - « Stages pratiques amateurs — gravure pointe sèche » était mise au **Foyer Sainte Dévote** (c'est ce que dit PrinciPocket) ; elle a lieu au **Pavillon Bosio**, 1 av. des Pins (École Supérieure d'Arts Plastiques de la Mairie, prof. Laure Fissore, 9-11 sep 10h-17h, `esap@mairie.mc`, +377 9330 1839). **Leçon : toujours recouper le lieu sur le site de l'organisateur, PrinciPocket se trompe aussi sur le lieu, pas seulement sur la date.**
- **💸 UN CONCERT GRATUIT ANNONCÉ PAYANT.** Le « Concert de Noël » du 23 déc à l'Église Saint-Charles était en `free:false` : or **tous les « concerts spirituels » de l'OPMC sont à entrée libre** (série faite avec le Diocèse). Corrigé, et le programme réel ajouté (dir. Peter Szüts, Elenor Bowers Jolley soprano, Gérald Rolland trompette — Bach, Scarlatti, Haendel, Vivaldi). **En vérifiant, un 2ᵉ concert spirituel manquait totalement** : Haydn, « Les Sept Dernières Paroles du Christ en croix », **jeu 18 mars 2027 20h, entrée libre** (id 4767) → ajouté. Source fiable et complète pour cette série : `https://opmc.mc/venue/eglise-saint-charles-monaco/`.
- **🎭 UNE FICHE COMPLÈTEMENT MAL CLASSÉE.** « Positive Energy » (1ᵉʳ oct, Auditorium Rainier III) était en `CONCERT` avec le lien de l'OPMC : c'est en réalité un **spectacle caritatif de l'association Dessine un Papillon** (matériel médical pour enfants hospitalisés), joué par la troupe **Les Échos-liés** — chorégraphies, acrobaties, comédie, 23-35 €. Passée en `SPECTACLE`, lien `dessineunpapillon.com`. **Le piège** : le robot met le lien de l'OPMC dès que l'Auditorium est cité, alors que la salle est aussi louée à des tiers. **Ne pas déduire l'organisateur de la salle.**
- **📞 Téléphone du Théâtre des Variétés corrigé** dans ce tableau : **+377 9325 6783** (l'ancien +377 9330 1861 était faux). Les 5 fiches concernées pointent vers `monservicepublic.gouv.mc` (page officielle du théâtre) — ⚠️ **`theatredesvarietes.fr` est le théâtre de PARIS**, ne jamais l'utiliser.
- **Méthode qui a marché** : le contrôle qualité liste, on cherche chaque fiche sur le site **de l'organisateur** (pas l'agrégateur), on écrit la vraie description, et **on écrit le fichier après CHAQUE fiche** — un script qui garde ses corrections en mémoire jusqu'à la fin perd tout s'il plante avant d'écrire (déjà vécu).

**📏 ON MESURE MAINTENANT LE DÉFILEMENT, PAS LES CLICS (OTA v0.0.70, 5 août).** Constat : le 4 août, **20 personnes ont ouvert l'app, une seule a ouvert une fiche**. J'en ai fait une alerte ; Stéphanie a tranché — « ce n'est pas grave si elles n'ouvrent pas, l'important c'est de scroller ». Elle a raison : la carte du fil porte déjà le nom, la date et le lieu ; ouvrir la fiche ne sert qu'à réserver ou téléphoner. **`event_opened` n'est donc PAS un indicateur de succès** et un taux faible ne doit pas être présenté comme un problème.
- **Le 7 août elle l'a étendu aux INSCRIPTIONS** : « les comptes c'est pas grave, ce qu'il faut c'est que les gens scrollent ». Trois jours sans nouveau compte (5→7 août) ne sont donc pas une alerte non plus — le compte ne sert qu'aux favoris et aux amis, l'app remplit sa fonction sans connexion. **Deux indicateurs, deux seulement : le nombre de personnes distinctes qui ouvrent l'app, et `scroll_depth`.** Corollaire : quand les chiffres sont bas, le sujet est la **distribution**, jamais la conversion.
- Nouvel événement **`scroll_depth`**, props `{fiches, affichees}` — jalons à **5, 10, 20, 40 fiches parcourues**. Compté **en nombre de fiches, pas en pourcentage** : selon le filtre le fil fait 6 ou 200 fiches, « 50 % » ne voudrait rien dire.
- **Une seule mesure par jalon et par visite** (`jalonsEnvoyes`, un Set) → 4 événements maximum par visite, les allers-retours ne comptent pas double. Rien n'est envoyé si la personne ne scrolle pas, ni si le fil est trop court pour défiler.
- Calcul **différé d'une frame** (`requestAnimationFrame`) : le défilement doit rester parfaitement fluide. Le capteur est greffé sur le listener de scroll existant de `HomeScreen.jsx` (celui qui masque les filtres), il n'en ajoute pas un second.
- `track()` vit désormais dans **`src/lib/track.js`** (partagé) ; celui d'`App.jsx` reste en place, inchangé.
- **Ce qu'on cherche à savoir** : quelle part des visiteurs dépasse 5 fiches (= ils parcourent vraiment), et jusqu'où vont ceux qui restent. Premiers chiffres exploitables ~3 jours après le 5 août, le temps que les apps installées prennent l'OTA.

**📈 Repère App Store au 3 août** : **167 premiers téléchargements**, 32 réinstallations, **1 240 impressions → 468 vues de fiche → 25 % de conversion** (une app Lifestyle tourne plutôt à 3-5 %). 448 mises à jour = les OTA arrivent bien. La fiche App Store convertit très bien : c'est **le lien App Store** qu'il faut diffuser, pas le site.

## Journal — 1-2 août 2026 (le robot passe de 15 à 142 lieux + réception email)

**🤖 LE ROBOT SURVEILLE MAINTENANT TOUT LE TABLEAU DES SOURCES.** Il ne connaissait que **15 lieux écrits en dur** sur ~148 documentés : tout le reste était jeté en silence (« Les Lives du Summer Bar » au Columbus, l'expo du Palais Princier, deux expos du Musée d'Anthropologie… rejetés depuis des semaines pour « lieu inconnu »). Nouveau module **`scripts/venues-from-sources.mjs`** : il lit le tableau ci-dessus et en fait la table du robot → **142 lieux surveillés**. Garde-fous : agrégateurs exclus (règle 16) ; un lieu n'est retenu que s'il a un **mot distinctif unique**, sinon on exige **tous** ses mots (sépare « Théâtre Princesse Grace » d'« Académie Princesse Grace ») ; accents ignorés à la comparaison (PrinciPocket écrit « Théâtre ») ; les lieux sans mot distinctif sont **signalés, jamais devinés**. Vérifier : `node scripts/venues-from-sources.mjs`.

**📌 RÈGLE 3 DU ROBOT MODIFIÉE (2 août) — un lieu inconnu ne fait plus perdre l'événement.** Avant : skip. Maintenant : publication avec le **vrai nom du lieu donné par la source**, **sans jamais inventer de lien ni de téléphone**, et le lieu est inscrit dans `lieux-a-completer.txt` pour que ses coordonnées officielles soient ajoutées au tableau. Skip conservé uniquement quand il n'y a **aucun lieu exploitable** (« ? », « Principauté de Monaco »). ⚠️ **Un script ne sait pas chercher un site officiel : cette recherche reste humaine** — c'est ce garde-fou qui évite de publier un mauvais numéro.

**⏰ HEURE NON PUBLIÉE : mention honnête au lieu de perdre l'événement** (esprit de la règle 18, qui n'autorise ça que pour l'heure, jamais pour la date). Table `SANS_HEURE` : **« En journée »** pour EXPOSITION / MARCHÉ / SALON / CINÉMA / ATELIER, **« En soirée »** pour APÉRO / SOIRÉE / DJ SET / JAZZ LIVE. Les autres catégories continuent d'exiger une heure. Aussi : PrinciPocket écrit en anglais → « **Exhibition** » reconnu comme EXPOSITION.

**↕️ TRI : « En journée » se place APRÈS les brunchs et AVANT les apéros** (`_eventHour` dans events.js → 16h ; 12h si c'est un BRUNCH). Sans ça, faute d'heure chiffrée, ces fiches tombaient tout en bas de la journée, après les concerts du soir.

**Résultat immédiat : 8 événements entrés automatiquement** — Les Lives du Summer Bar (Columbus), Wedding of the Century (Palais Princier), From Toumaï to Sapiens + Magies d'ailleurs (Musée d'Anthropologie), Victor Brauner (NMNM), Un mariage sous les projecteurs (Institut Audiovisuel), gravure pointe sèche (Foyer Sainte Dévote), Heritage at Risk (Saint-Martin). **9 lieux ajoutés au tableau** : Palais Princier, Musée d'Anthropologie, Institut Audiovisuel, Hôtel Columbus, Quai Albert Ier, Foyer Sainte Dévote, 99 Sushi Bar, Le Vivaldi, Société Nautique.

**🍸 NOUVEAUX LIEUX RÉCURRENTS** (dans `scripts/restore-nightlife-monthly.mjs`, régénérés chaque jour) : **99 Sushi Bar** — apéro « Afterlight » tous les jours 18h-19h, Mareterra ; **Le Vivaldi** — bar à cocktails du Port Hercule, mar→dim 18h-2h (fermé le lundi), pas de site web → lien Instagram officiel ; **Brasserie de Monaco** — DJ résident tous les soirs, ven/sam jusqu'à 3h ; **Restaurant de la Société Nautique** (club d'aviron) — brunch samedi 11h-15h, **ouvert à tous**. ⚠️ La Brasserie était fichée **à Fontvieille avec un mauvais téléphone** et son ancien domaine est hors ligne → corrigé (Port Hercule, brasseriedemonaco.com, +377 9798 5120).

**🎆 FEUX D'ARTIFICE — état vérifié.** Été 2026 = **2 soirées seulement** (25 juil 22h, 1er août 21h30), au **Quai Albert Ier** : le concours international (Monaco Art en Ciel) semble abandonné, son site officiel `monaco-feuxdartifice.mc` ne résout plus. Un **doublon faux** (1er août 22h, c'était l'horaire du 25 juillet) a été retiré. **Ajoutés** : soirée pop-rock après le feu + châteaux gonflables 18h-21h (le programme de la Mairie détaille l'avant et l'après, PrinciPocket non), et **le réveillon du 31 décembre** (Village de Noël, DJ 21h-2h, feu à minuit) qui n'existait pas du tout. ⚠️ **À REVOIR FIN OCTOBRE** : la fiche « feu Fête Nationale » est datée du **19 nov**, alors qu'en 2025 le tir avait lieu **le 18 à 20h10** (la veille, tradition). Non déplacée car le programme 2026 n'est pas publié — ne pas inscrire une date non confirmée (règle 17).

**🔎 RECHERCHE CORRIGÉE (OTA v0.0.60).** La barre cherchait la **suite exacte de caractères** : « monte carlo summer festival » ne trouvait rien puisque les fiches écrivent « Monte-**C**arlo ». Désormais accents et ponctuation ignorés, et **tous les mots cherchés dans n'importe quel ordre** (`normalizeForSearch` dans HomeScreen.jsx). Testé sur les fiches réelles : 0 → 12 résultats.

**📣 SOLLICITATIONS ÉLARGIES (OTA v0.0.61).** PostHog montrait que la demande de notifications n'avait été vue que par **20 personnes sur 202** — elle exigeait 2 fiches ouvertes dans la même visite, or **85 % des visiteurs n'en ouvrent aucune**. Taux de refus mesuré : **zéro**. Nouveaux déclencheurs : notifs = 2 fiches/visite **ou** 3 fiches cumulées **ou dès la 3ᵉ ouverture de l'app** ; inscription = 1er favori **ou** 3 fiches **ou dès la 4ᵉ visite**. Garde-fous : 1 seul message par visite ; notifs reposables **3× max espacées de 7 j** (« plus tard » ≠ « plus jamais ») ; inscription **2× max espacées de 10 j** ; jamais avant 12 s après l'ouverture. Compteurs persistants : `monacout_sessions`, `monacout_card_opens`, `monacout_notif_asks`, `monacout_signup_asks`. **À mesurer vers le 15 août** : `notif_prompt_shown` doit décoller, `notif_permission=denied` doit rester à zéro.

**📬 `contact@monacout.com` REÇOIT ENFIN** (ImprovMX, catch-all `*@monacout.com` → jetayre@gmail.com, MX chez Vercel). `notif-config.json` bascule sur cette adresse. ⚠️ **La clé API Resend est AUSSI le mot de passe SMTP de Supabase** : la régénérer sans la recoller dans Supabase casse **toutes les inscriptions**, silencieusement (arrivé le 1er août, réparé en 20 min). Diagnostic : `POST /auth/v1/otp` → 500 = envoi cassé.

## Journal — 31 juil 2026 (CI mort 2 jours + cinéma qui s'auto-détruisait)
- **🩹 `daily-check.yml` ne tournait plus depuis le 29 juil 17h** : un `:` non protégé dans un `name:` d'étape (« robot déterministe : ajoute… ») rendait le YAML illisible → GitHub refusait le workflow **sans alerte** (aucun email, juste un « failure » de 0 s sur chaque push). Le nettoyage/Police de 6h et 18h était donc à l'arrêt. Corrigé en mettant le nom entre guillemets. ⚠️ **TEST RAPIDE de santé des workflows : `gh workflow list -R jetayre/MonacOut` — si un workflow s'affiche par son CHEMIN au lieu de son nom, il est cassé.** Toujours entourer de guillemets un `name:` contenant « : ».
- **🎬 CARTE CINÉMA — RÈGLE ESSENTIELLE : `update-cinema.mjs` génère UNE FICHE PAR JOUR** (aujourd'hui → mardi, ~5-7 fiches, décidé le 12 juil, commit 1895e29) pour que le cinéma apparaisse dans « Aujourd'hui » **chaque jour**. Ce n'est PLUS la carte unique re-datée du 14 juin. → **`refresh-cinema.mjs` NE DOIT PAS redater les fiches `weeklyFilms:true` quand il y en a plusieurs**, sinon les 7 s'écrasent sur le jour même, `dedup-events.mjs` en supprime 6, et la survivante ne tient plus que par le job quotidien : dès qu'il ne tourne pas (cf. panne ci-dessus), elle passe dans le passé et `cleanup-events.mjs` la supprime → **plus aucun cinéma dans l'app**. C'est ce qui est arrivé le 31 juil. Le script ne redate donc plus que s'il n'y a **qu'une seule** fiche (ancien format). Les fiches vivent sur leurs vraies dates et survivent à une panne de l'automatisation.
- **FIX Marine (id 4741)** : PrinciPocket la donnait au 27 fév ET 13 fév 2027 → doublon avec mauvaise date. Vérifié (jds.fr) : **une seule date, sam 13 fév 2027 20h30**. Le 27 fév était faux. ⚠️ **RÉCIDIVE LE 17 AOÛT 2026** : PrinciPocket annonce TOUJOURS le 27 février, et le robot d'auto-complétion l'a recréée (id 800012). Il y avait alors DEUX fiches au 27 et aucune au 13. Revérifié sur jds.fr : **sam 13 février 2027, 20h30, Grimaldi Forum**. Doublon retiré, fiche 4741 redatée. **Si une fiche Marine au 27 février réapparaît, c'est encore PrinciPocket : la supprimer.** Les deux dates tombent un samedi, ce qui rend l'erreur invisible à l'œil. Leçon : PrinciPocket peut avoir des dates dupliquées/erronées → recouper si un même titre apparaît 2× à des dates proches.
- **Méthode PrinciPocket (pour l'agent de complétion)** : `node principocket-scan.mjs` liste les manquants (titre + date seulement). Pour lieu + heure exacts → **GET la fiche** `https://www.principocket.com<slug>` : le **titre** = balise `<h1>`, le **lieu** = 1er lien `/en/places/…`, la **date+heure** = texte « `<Jour> D <Mois> YYYY from HH:MM to HH:MM` ». ⚠️ Le scan a des **faux positifs** : (a) opéras déjà présents re-signalés car titre ≠ (« la vie parisienne opera » vs « LA VIE PARISIENNE OFFENBACH ») → **dédupliquer par date+lieu, pas par titre** ; (b) events sans lieu/heure sur la fiche → **skipper + signaler** (ne rien inventer). Toujours recouper le site officiel du lieu (table des sources ci-dessus).
- **Skippés le 29 juil** (à retenter) : ateliers CycloShow & Mission XY (lieu absent de PrinciPocket, introuvable officiellement), Stage gravure pointe sèche au Foyer Sainte Dévote (heure non confirmée). Conférences pro fermées : finalement INCLUSES sur demande de Stéphanie (Les Assises, BNI ×2, Ministres du Sport, Forbes Summit).
- **🤖 ROBOT DE COMPLÉTION DÉTERMINISTE** — `scripts/auto-complete-events.mjs`, câblé dans **daily-check.yml** (tourne chaque jour, avant Le Policier ; le push existant du CI publie). SANS LLM, donc 100 % fiable et sans souci de droits git (remplace l'agent cloud CCR qui ne pouvait pas `git push`). Il scanne PrinciPocket, lit chaque fiche (titre h1 + lieu /places/ + date+heure « from HH:MM »), et **n'ajoute QUE** si : lieu présent dans sa table `VENUES` (avec link/phone officiels) ET heure connue ET pas déjà présent (dédup par DATE+LIEU et par TITRE). Recalcule le jour de semaine par code. Ids en bande dédiée **7xxxxx**. Tout le reste est skippé + écrit dans `auto-complete-report.txt`. **Pour élargir la couverture** : ajouter des lieux à la table `VENUES` du script (les lieux inconnus sont skippés, jamais inventés). Conçu selon « un événement manquant vaut mieux qu'un faux ».

## Rôle de Claude
Vérifier les sources officielles **2 fois par jour** (6h et 18h), identifier les nouveaux événements, mettre à jour `src/data/events.js`, puis builder et pousser.

---

## Sources officielles à vérifier (exhaustif)


> **🔎 SOURCES DE DÉCOUVERTE DE LIEUX (jamais un `link` de fiche — règle 12/16).** En plus de PrinciPocket, l'agent chercheur balaie **Poivre & Sel Riviera** (`https://www.poivre-et-sel-riviera.fr`), guide gastronomique de la Côte d'Azur, rubriques **Restaurants · Cocktails · Métiers de bouche · Découvertes**. Ses articles monégasques portent le **code postal 98000** dans l'URL (ex. `/post/le-vivaldi-bar-à-cocktails-98000-monaco`) — c'est le repère pour ne retenir que Monaco. C'est ainsi qu'on a trouvé **Le Vivaldi**, absent de partout ailleurs. ⚠️ Ces sites servent UNIQUEMENT à repérer un établissement : le `link` publié doit toujours être le **site officiel du lieu** (ou son Instagram officiel s'il n'a pas de site). `venues-from-sources.mjs` les exclut automatiquement.

> **⚙️ CE TABLEAU PILOTE LE ROBOT (depuis le 1er août 2026).** `scripts/venues-from-sources.mjs` le lit à chaque passage : **ajouter une ligne ici suffit à ce qu'un lieu soit couvert** par la complétion automatique (avant, le robot ne connaissait que 15 lieux écrits en dur et jetait tout le reste — « Les Lives du Summer Bar », l'expo du Palais Princier… étaient rejetés pour « lieu inconnu »). Format à respecter : `| Nom | https://site-officiel | CATÉGORIES + précisions | +377 ... |`. La **1ʳᵉ catégorie citée** devient la catégorie par défaut du lieu ; le **quartier** est déduit s'il est mentionné dans la ligne. Les agrégateurs (visitmonaco, culture.mc, principocket…) sont automatiquement exclus comme lien (règle 16). Un lieu dont le nom n'a aucun mot distinctif est signalé, jamais deviné. Vérifier avec `node scripts/venues-from-sources.mjs`.


| Source | URL | Catégories | Contact lieu |
|--------|-----|------------|--------------|
| Opéra de Monte-Carlo — concerts | https://opmc.mc/en/concert/ | CONCERT, OPÉRA | +377 9200 1370 | ⚠️ **opmc.mc bloque le proxy — passer par WebSearch** (ex: `"opéra Monte-Carlo ballet juillet 2026"`) |
| Opéra de Monte-Carlo — saison lyrique | https://opmc.mc/en/season-25-26/ | OPÉRA, MUSICAL | +377 9200 1370 | ⚠️ **opmc.mc bloque le proxy — passer par WebSearch** |
| Culture Monaco | https://culture.mc/en/what-s-on | THÉÂTRE, CONCERT SACRÉ, EXPOSITION | +377 9200 1370 |
| Mairie de Monaco — agenda | https://www.mairie.mc/agenda | SPECTACLE (espaces publics), FÊTE NATIONALE, SPORT (espaces publics), Feux d'artifice, Marchés | +377 9315 2828 |
| Club Bouliste Monégasque | https://cbmonaco.org | SPORT pétanque | +377 9205 9217 |
| Sporting Monte-Carlo | https://meetings.montecarlosbm.com/en/sporting-monte-carlo | DANSE (Salle du Sporting) | +377 9806 7071 |
| Théâtre des Variétés | https://www.monte-carlo.mc/fr/sorties/spectacles/theatre-des-varietes | DANSE, ATELIER (Théâtre des Variétés) | +377 9325 6783 |
| Théâtre Princesse Grace | https://www.tpgmonaco.mc | DANSE (Salle Princesse Grace), THÉÂTRE | +377 9325 3227 |
| Paroisse Sacré-Cœur Monaco | https://saintmartin.diocese.mc | CHANTS (Église du Sacré-Cœur) | +377 9330 7526 |
| Cathédrale Saint-Nicolas | https://www.maitrisecathedrale.mc/fr/prochaines-dates | CONCERT, CHANTS (Cathédrale) | +377 9999 1400 |
| Paroisse Saint-Charles | https://saintcharles.diocese.mc/ | CHANTS (Heure Sainte, Bénédiction des malades, messes) — Église Saint-Charles, Monte-Carlo | +377 9330 7490 |
| Eglise Réformée de Monaco | https://menton-monaco.epudf.org/ | CHANTS, CONCERT — temple protestant (Église Protestante Unie de France, paroisse Menton-Monaco), série « Les Concerts de la Voûte », 9 rue Louis Notari · Monte-Carlo (La Rousse/Saint-Roman) ; culte dim 11h | +377 9330 2927 |
| St Paul's Anglican Church _(ajoutée le 23 nov 2026 — agent chercheur)_ | https://stpaulsmonaco.com | CONCERT, CHANTS — église anglicane, culte dominical (10h30, Family Communion) et concerts accueillis (Ristretto Singers, récitals), 22 av. de Grande-Bretagne · Monte-Carlo (La Rousse/Saint-Roman) ; terrain donné par la famille princière en 1921, consacrée en 1925. ⚠️ Nommée en anglais ici : c'est le nom exact que PrinciPocket et `auto-complete-events.mjs` utilisent (« LIEU NOUVEAU » signalé dans `auto-complete-report.txt` du 23 nov 2026, fiche du Messie de Haendel du 28 nov déjà publiée sans lien ni téléphone faute de cette ligne) — déjà citée dans la fiche Ristretto Singers ci-dessous (même site, même téléphone) mais sous un autre nom, donc jamais reconnue comme lieu par `venues-from-sources.mjs` | +377 9330 7106 |
| Paroisse Saint-Martin / Sacré-Cœur | https://saintmartin.diocese.mc | CHANTS (messes, célébrations) | +377 9330 7526 |
| Diocèse de Monaco | https://diocese.mc | CHANTS (fêtes diocésaines, caté, service santé) | |
| Auditorium Rainier III | https://opmc.mc/en/concert/ | CONCERT, OPÉRA (Orchestre Philharmonique, Auditorium Rainier III · Monte-Carlo) | +377 9200 1370 |
| Soirées Musicales Estivales (Mairie) | https://www.mairie.mc/programme-estival-2026 | CONCERT gratuit en plein air (Square Gastaud · La Condamine, ~19h30, juil-août) | +377 9315 2828 |
| La Vuelta — Grand Départ Monaco 2026 | https://www.lavuelta.es/en | SPORT cyclisme (22 août CLM Place du Casino · 23 août départ Jardin Exotique) | |
| Espace Léo Ferré | https://www.espaceleoferre.mc/ | CONCERT, DANSE, SPECTACLE (Fontvieille) | +377 9310 1210 |
| Chapiteau de Fontvieille | https://www.chapiteau-monaco.com/ | SPECTACLE cirque — chapiteau permanent depuis 1986, 5 av. des Ligures · Fontvieille ; accueille le Festival International du Cirque (janv) | +377 9205 2600 |
| AS Monaco Basket | https://billetterie.asmonaco.basketball/fr | BASKET | |
| Salle Gaston Médecin | https://www.stadelouis2.mc/en/sports-facilities/sports-hall | BASKET, SPORT — salle omnisports du Stade Louis II (AS Monaco Basket, BKT EuroCup, judo, gym), 3 av. des Castelans · Fontvieille | +377 9205 4011 |
| AS Monaco FC | https://billetterie.asmonaco.com/ | FOOTBALL | |
| La Note Bleue | https://lanotebleue.mc/en/ | JAZZ LIVE, DJ SET, BRUNCH, APÉRO | |
| FIA Formula E | https://www.fiaformulae.com/ | FORMULE E | |
| Grand Prix Monaco F1 | https://monaco-grandprix.com/ | FORMULE 1 | |
| Monte-Carlo Masters (Tennis) | https://www.montecarlomasters.com/ | TENNIS | |
| Herculis Diamond League | https://monaco.diamondleague.com/ | SPORT | |
| Printemps des Arts de Monte-Carlo | https://www.printempsdesarts.mc/ | FESTIVAL, CONCERT — le grand festival de musique de la Principauté, **chaque printemps**. ⚠️ **AUCUNE FICHE AU 21 NOV 2026, ET C'EST JUSTE** : l'édition 2026 s'est tenue **du 11 mars au 19 avril 2026**, elle est passée ; le site n'affiche encore que « Programme 2026 » et rien pour 2027. 🔔 **C'EST UN GROS GISEMENT À NE PAS MANQUER** — plusieurs dizaines de concerts sur six semaines, dans des salles variées. Surveillé par `scripts/a-verifier.mjs` : dès que « 2027 » apparaît sur le site, il faut reprendre toute la programmation. ⚠️ Sa billetterie passe par montecarloticket.com, qui accepte le cadre : les boutons « Réserver » seront posables | +377 9898 2000 |
| Grimaldi Forum | https://www.grimaldiforum.com/ | GALA, EXPOSITION, ENCHÈRES, ATELIER | |
| Metropole Shopping Monte-Carlo | https://metropoleshoppingmontecarlo.com/ | EXPOSITION, SALON — galerie commerçante de luxe (Carré d'Or), expositions temporaires (ex. Kenny Scharf × Opera Gallery, été 2026) et pop-up stores, 17 av. des Spélugues · Monte-Carlo ; lun-sam 10h-19h30 | +377 9216 7701 |
| Francis Bacon MB Art Foundation | https://www.mbartfoundation.com/activities/exhibitions/ | EXPOSITION — fondation privée dédiée à Francis Bacon, 21 bd d'Italie · Monte-Carlo. ⚠️ Ne publie NI horaires NI dates de fin d'exposition : borner court un `until` et revérifier, et dire dans la fiche d'appeler avant de se déplacer | +377 9330 3033 |
| Café de Paris Monte-Carlo | https://www.montecarlosbm.com/en/restaurant-monaco/cafe-de-paris-monte-carlo | BRUNCH, APÉRO, SOIRÉE — brasserie SBM de la Place du Casino · Monte-Carlo ; brunch le dimanche, et l'OKTOBERFEST chaque automne (9-18 oct en 2026) | +377 9806 7623 |
| Espace 22 | https://www.espace22.mc/ | EXPOSITION — galerie d'art contemporain, expositions temporaires, 24 bd d'Italie · Monte-Carlo ; lun-ven 9h-18h | +377 9216 5164 |
| Hartford Fine Art Lampronti Gallery | https://lamprontigallery.com/ | EXPOSITION — galerie d'art ancien (maîtres anciens italiens, vedute vénitiennes), ouverte avril 2026, 21 bd Princesse Charlotte · Monte-Carlo | +39 335 3333 25 |
| Hauser & Wirth Monaco | https://www.hauserwirth.com/monaco/ | EXPOSITION — galerie d'art contemporain internationale (depuis juin 2021), Place du Casino · Monte-Carlo ; mar-sam 10h-19h, visite sur rendez-vous | +377 9200 0420 |
| Almine Rech Monaco | https://www.alminerech.com/ | EXPOSITION — galerie d'art contemporain internationale (ouverte mai 2024), 20 av. de la Costa · Monte-Carlo ; lun-ven 10h-18h. Aucun téléphone publié pour l'antenne monégasque au 1er oct 2026 | |
| Dean & Deluca Monte-Carlo | https://deandeluca.mc/ | BRUNCH — épicerie fine et restauration rapide gourmet américaine (1ère implantation en Europe, ouverte janv. 2025), viennoiseries et plats à déguster sur place ou à emporter, 1er étage du Metropole Shopping, 17 av. des Spélugues · Monte-Carlo ; lun-ven 8h-19h30, sam 9h-19h30, fermé dimanche | +377 9992 5047 |
| TV Festival Monte-Carlo | https://www.tvfestival.com/ | FESTIVAL | |
| HVMC — enchères | https://hvmc.com/ventes-a-venir/ | ENCHÈRES | |
| RM Sotheby's Monaco | https://rmsothebys.com/auctions/mc26/ | ENCHÈRES | |
| Bonhams Monaco | https://www.bonhams.com/ | ENCHÈRES | |
| Monaco Legend Auctions | https://www.monacolegendauctions.com/ | ENCHÈRES | |
| Artcurial Monaco | https://www.artcurial.com/en/specialties/artcurial-monaco | ENCHÈRES | |
| Crédit Mobilier de Monaco | https://creditmobilierdemonaco.com/ventes-aux-encheres/ | ENCHÈRES — mont-de-piété, ventes aux enchères publiques trimestrielles, 15 av. de Grande-Bretagne · Monte-Carlo | +377 9350 5208 |
| Gadoury Auctions | https://www.gadouryauctions.com/en | ENCHÈRES numismatique — Maison Gadoury, fondée 1973, 57 rue Grimaldi · La Condamine | +377 9325 1296 |
| Hermitage Fine Art | https://hermitagefineart.com/ | ENCHÈRES — maison de ventes (art, montres, bijoux, vins), Le Park Palace, 25 av. de la Costa · Monte-Carlo | +377 9777 3980 |
| Accademia Fine Art | https://www.accademiafineart.com/ | ENCHÈRES — maison de ventes publiques depuis 1999 (dir. Joël Girardi), tableaux et sculptures de Maîtres Anciens (Renaissance, maniérisme, baroque), 27 bd des Moulins · Monte-Carlo | +377 9999 8670 |
| Wannenes Monaco (Art Contact) | https://wannenesgroup.com/montecarlo/ | ENCHÈRES — maison de ventes italienne (fondée 2001 à Gênes, à Monaco depuis 2018), ventes de bijoux/montres/accessoires de luxe organisées à l'Hôtel Métropole, bureau 6 av. Saint Michel · Monte-Carlo | +377 9990 4626 |
| Théâtre Princesse Grace | https://www.tpgmonaco.mc/fr/programme | THÉÂTRE, SPECTACLE | +377 9325 3227 |
| Théâtre des Muses Monaco | https://www.letheatredesmuses.com/ | THÉÂTRE, SPECTACLE, ATELIER | |
| Théâtre Fort Antoine | https://www.theatrefortantoine.com/ | THÉÂTRE | |
| Théâtre des Variétés Monaco | https://www.monte-carlo.mc/fr/sorties/spectacles/theatre-des-varietes | THÉÂTRE, SPECTACLE | +377 9325 6783 |
| Thermes Marins Monte-Carlo | https://www.montecarlosbm.com/en/wellness-sport-monaco/thermes-marins-monte-carlo | BIEN-ÊTRE | |
| Odéon Spa | https://odeonspa.com/ | BIEN-ÊTRE | |
| Monte-Carlo SBM (restos/bars) | https://www.montecarlosbm.com/ | BRUNCH, APÉRO, SOIRÉE | |
| 99 Sushi Bar Monaco | https://www.99sushibar.com/en/99-sushi-bar-monaco/ | APÉRO « Afterlight » tous les jours 18h-19h, bar à saké — 16 Quai du Petit Portier, Mareterra | +377 9992 5102 |
| Le Vivaldi (bar à cocktails) | https://www.instagram.com/vivaldi_monaco/ | APÉRO, DJ — 6 av. de la Piscine, Port Hercule, mar→dim 18h-2h, **fermé le lundi**, pas de site web | +33 6 63 07 20 20 |
| Maison Gigi Monte-Carlo | https://www.instagram.com/maisongigimontecarlo/ | APÉRO, SOIRÉE (trattoria italienne + bar à cocktails, ambiance festive le week-end) — 32 route de la Piscine, Port Hercule / La Condamine, pas de site officiel → lien Instagram officiel | +377 9798 3456 |
| Café Semplice | https://www.cafesemplice.com/en/home-en/ | APÉRO bar à vins et cocktails 17h-20h (côté café-restaurant italien en journée) — 25 bd Albert 1er, Port Hercule / La Condamine, lun→sam | +377 3770 0658 |
| Pulcinella | https://pulcinella.mc/ | APÉRO soirée musique live tous les vendredis 19h (apéritif offert) — restaurant italien depuis 1979, 17 rue du Portier, Monte-Carlo | +377 9330 7361 |
| La Table d'Élise _(ajoutée le 9 nov 2026 — agent chercheur)_ | https://www.instagram.com/latabledelise_monaco/ | SOIRÉE — restaurant gastronomique méditerranéen (options sans gluten et végan), 2 rue du Portier · Monte-Carlo ; horaires divergents selon les annuaires (12h-14h15/19h-22h30 fermé dimanche, ou 12h-14h30/19h-21h30 selon une autre source) — non vérifiés directement, site officiel non résolu depuis cet environnement — lien Instagram officiel en attendant | +377 9330 2070 |
| Frenk | https://www.instagram.com/frenk.mc/ | APÉRO italien, cocktails, tous les jours 8h-23h (dim 9h-23h) — 32 quai Jean-Charles Rey, Port de Fontvieille, pas de site officiel → lien Instagram officiel | +377 9992 5838 |
| Bella Vita | https://www.bellavita.mc/ | APÉRO happy hour 18h-20h (brasserie italienne, service continu, petit-déj jusqu'à 11h) — 21 rue Princesse Caroline, La Condamine | +377 9350 4202 |
| Bistro Coe | https://bistrocoe.mc/ | APÉRO cocktails (bistrot méditerranéen face à la mer, tous les jours 9h-23h) — Complexe Balnéaire du Larvotto, Larvotto | +377 9992 2790 |
| Café Maï | https://www.instagram.com/cafemai.mc/ | BRUNCH samedi (bistrot français sous les arcades, pas de site officiel → lien Instagram officiel) — Place d'Armes, La Condamine | +377 9992 3534 |
| Neptune Monaco Beach | https://www.neptunemonaco.com/ | BRUNCH, APÉRO — plage privée, restaurant méditerranéen et bar à cocktails, Plage du Larvotto | +377 9330 0551 |
| Giacomo (Big Mamma) | https://bigmammagroup.com/en/trattorias/giacomo | APÉRO, SOIRÉE — trattoria/pizzeria italienne du groupe Big Mamma (première adresse du groupe en bord de plage, ouverte 2022), pâtes fraîches et pizzas, terrasse les pieds dans le sable, Plage du Larvotto · Larvotto ; lun-jeu 12h-14h30 / 19h-22h, ven-dim 12h-17h / 19h-23h | +377 9992 1255 |
| La Môme Monte-Carlo | https://www.lamomemontecarlo.com/en/ | SOIRÉE, APÉRO — rooftop méditerranéen, DJ/pianiste/chanteur tous les soirs, vue Port Hercule — 7 av. J.F. Kennedy (Port Palace Hôtel), La Condamine | +377 9992 1193 |
| Caffè Milano | https://www.caffemilano.mc/ | BRUNCH dimanche (restaurant italien vue port, ouvert tous les jours 12h-21h30) — 1 Quai Albert 1er, Port Hercule / La Condamine | +377 9350 7721 |
| Baretto Monte-Carlo | https://www.barettomontecarlo.com/ | APÉRO aperitivo & cocktails (restaurant italien chic, service continu lun-ven 8h30-22h, sam 9h30-22h) — 24 bd Princesse Charlotte, Monte-Carlo | +377 9992 4422 |
| Huit et Demi | https://www.huit-et-demi-restaurant-italien-monaco.com/ | APÉRO cocktails & cuisine italienne (restaurant à thème cinéma, terrasse, service continu midi et soir) — 4 rue Langlé, La Condamine | +377 9350 9702 |
| La Rascasse | https://www.montecarlosbm.com/en/bar-nightclub-monaco/la-rascasse | SOIRÉE, APÉRO — bar dansant de la SBM sur le virage mythique du Grand Prix, concept sports bar, musique live puis DJ, **1 quai Antoine-Ier · Port Hercule / La Condamine**. Happy hour mar→ven 17h30-22h et sam 19h-22h ; soirée « Live & DJ » le vendredi. Adresse confirmée par le relevé de Stéphanie du 8 nov 2026 | +377 9806 1616 |
| Sass Café | https://www.sasscafe.com/fr/monaco/ | SOIRÉE, APÉRO — institution de la nuit monégasque depuis 1993, dîner festif, **musique live et DJ**, 11 av. Princesse Grace · Larvotto. **OUVERT TOUS LES JOURS À PARTIR DE 20h30** (vérifié sur sasscafe.com le 8 nov 2026). Code vestimentaire chic casual, réservation par téléphone. 🚨 **ABSENT DE L'APP au 8 nov 2026 : ZÉRO fiche**, alors qu'il ouvre tous les soirs — seul un « apéro du mardi » figurait dans la liste des titres génériques, sans rien pour le produire. C'est la leçon du lieu disparu qui ne crie pas | +377 9325 5200 |
| Stars of Monaco | https://starsofmonaco.com | APÉRO, JAZZ LIVE, SOIRÉE — 6 quai Antoine Ier · La Condamine, rouvert juin 2026. **Happy hour lun→ven 17h30-19h30, hors jours fériés** (liste vérifiée par Stéphanie le 11 oct 2026). ⚠️ L'établissement annonce aussi une soirée à thème le mardi et de la musique live le vendredi, **sans publier d'horaire** : rien n'est publiable pour ces soirs-là (règle 18) | +377 9797 9595 |
| NMNM (Villa Paloma + Villa Sauber) | https://www.nmnm.mc/en/visit/visites-et-ateliers/ | ATELIER, EXPOSITION | |
| Académie de Musique Prince Rainier III | https://academierainier3.mc/en | ATELIER | |
| Ballet de Monte-Carlo | https://www.balletsdemontecarlo.com/ | DANSE | |
| Philomonaco | https://philomonaco.com | CONFÉRENCE | |
| Médiathèque de Monaco | https://www.mediatheque.mc/ | CONFÉRENCE, MUSICAL | +377 9898 8008 |
| La Bookinerie _(ajoutée le 1 nov 2026 — agent chercheur)_ | https://www.labookineriemonaco.com | ATELIER, CONFÉRENCE — librairie-café indépendante (Arthur et Camille Laure), ouverte août 2025, inaugurée par le Prince Albert II et la Princesse Caroline le 10 nov 2025 ; ateliers d'écriture, club de lecture mensuel (depuis déc. 2025), café/boissons sur place, Promenade Honoré II (Jardins d'Apolline) · La Condamine ; lun-ven 10h-19h, sam jusqu'à 16h d'après la presse (horaires non vérifiés directement — site officiel non résolu depuis cet environnement). Repérée via PrinciPocket (atelier peinture céramique parent-enfant) et la presse locale (Monaco Tribune, news.mc). ⚠️ Aucun téléphone publié trouvé | |
| Cinémas 2 Monaco | https://www.cinemas2monaco.com | CINÉMA | +377 9325 3681 |
| Musée Océanographique | https://musee.oceano.org/ | ATELIER | |
| Monaco Run | https://www.monacorun.com/ | SPORT | |
| Foyer Sainte Dévote | https://diocese.mc | ATELIER, CONFÉRENCE — 3 rue Philibert Florence, La Condamine (salle paroissiale, pas de site propre) | +377 9797 7020 |
| Crèche de Monaco-Ville | https://www.mairie.mc/les-espaces-parents | CONFÉRENCE, ATELIER — service Petite Enfance et Familles de la Mairie, échanges/ateliers parentalité ; a déménagé au 2ᵉ étage du **Foyer Sainte Dévote**, 3 rue Philibert Florence · La Condamine (pas de site propre) | +377 9797 7035 |
| Les Jardins d'Apolline & Allée Lazare Sauvaigo | https://www.mairie.mc/agenda | SPORT, FESTIVAL — jardin public et promenade, événements familiaux/caritatifs en plein air (ex. Monaco Trott'n'Roll, Fondation Flavien), 1 Prom. Honoré II · La Condamine (pas de site propre) | |
| Palais Princier de Monaco | https://www.visitepalaisdemonaco.com/ | EXPOSITION, SPECTACLE — Grands Appartements, cour d'honneur (concerts d'été), Monaco-Ville | +377 9325 1831 |
| Musée d'Anthropologie Préhistorique | https://map.gouv.mc/ | EXPOSITION, ATELIER — entrée par le Jardin Exotique, 56 bis bd du Jardin Exotique | +377 9898 8006 |
| Institut Audiovisuel de Monaco | https://institut-audiovisuel.mc/ | CINÉMA, EXPOSITION, CONFÉRENCE — 83-85 bd du Jardin Exotique | +377 9798 4326 |
| Jardin Exotique de Monaco | https://www.jardin-exotique.mc/ | EXPOSITION, ATELIER — jardin botanique, grotte de l'Observatoire, conférences/ateliers nature (« Garden club ») — 62 bd du Jardin Exotique, Monaco | +377 9315 2980 |
| Marché de la Condamine | https://www.mairie.mc/le-marche-de-la-condamine | MARCHÉ alimentaire quotidien — halle couverte (en travaux 2026, commerçants relocalisés Place d'Armes), La Condamine | +377 9315 2832 |
| Centre de Conférences - One Monte-Carlo | https://meetings.montecarlosbm.com/en/one-monte-carlo-meeting | CONFÉRENCE, SALON — 1 place du Casino, Monte-Carlo | +377 9806 1717 |
| Pavillon Bosio (École Supérieure d'Arts Plastiques) | https://pavillonbosio.com/ | ATELIER arts plastiques & scénographie, stages amateurs — 1 av. des Pins, Monaco-Ville | +377 9330 1839 |
| Hôtel Columbus Monte-Carlo | https://www.columbushotels.com/ | APÉRO, CONCERT — « Les Lives du Summer Bar », terrasse Tavolo, Fontvieille | +377 9205 9000 |
| Quai Albert Ier (espace public) | https://www.mairie.mc/les-soirees-feux-dartifice-au-quai-albert-1er | SPECTACLE, SOIRÉE — feux d'artifice, animations enfants, soirées DJ de la Mairie | +377 9315 2828 |
| Port Hercule de Monaco (espace public) | https://www.mairie.mc/agenda | SPECTACLE, FESTIVAL — port et quais de La Condamine, animations saisonnières de la Mairie (L'Été au Port Hercule chaque été, foire d'automne, Village de Noël) ; pas de page mairie.mc dédiée et permanente, seul l'agenda général est disponible — repéré via PrinciPocket (robot de complétion, 13 oct 2026) | +377 9315 2828 |
| Société Nautique de Monaco — restaurant | https://www.restaurantsocietenautique.club/ | BRUNCH samedi 11h-15h, déjeuners en semaine — club d'aviron, Port Hercule, **ouvert à tous** (pas réservé aux membres) | +377 9350 5130 |
| Monaco Classic Week (YCM) | https://monacoclassicweek.com/ | SPORT voile classique — biennale années impaires (2027, 2029…) | +377 9310 6300 |
| CREM Monaco | https://www.club-residents-etrangers-monaco.com/ | APÉRO, SOIRÉE, GALA — Club des Résidents Étrangers de Monaco. « Lounge Bar » TOUS LES MERCREDIS dès 18h30 : rencontre entre résidents, expatriés et professionnels. ⚠️ Ouvert aussi aux NON-MEMBRES et aux visiteurs — ne pas l'annoncer comme réservé. ⚠️ C'est le club dont la newsletter a amené 22 personnes sur l'app le 23 oct 2026. ⚠️ **L'adresse crem.mc est PÉRIMÉE** (vérifié le 11 oct 2026) : utiliser club-residents-etrangers-monaco.com. Agenda en ligne mais SANS horaires ni salles — inexploitable tel quel par un script | |
| Monaco Energy Boat Challenge | https://energyboatchallenge.com/ | SPORT nautique — énergie alternative | +377 9315 2600 |
| Monaco Yacht Show | https://www.monacoyachtshow.com/ | SALON | |
| Jimmy'z Monte-Carlo | https://www.montecarlosbm.com/en/nightlife/jimmyz-monte-carlo | SOIRÉE, DJ SET — la boîte de nuit historique de la Riviera depuis plus de 50 ans, Le Sporting, 26 av. Princesse Grace · Larvotto. 🚨 **FERMÉ ACTUELLEMENT — « Jimmy'z Monte-Carlo will reopen its doors in 2027 »** (sa propre page, lue le 8 nov 2026). **NE PAS CRÉER DE FICHE** tant que la saison 2027 n'est pas annoncée avec ses dates. ✅ Contrôlé le 8 nov : zéro fiche dans l'app, rien à retirer. ⚠️ Il figure pourtant au tableau des récurrences (« mensuel sam, mai 2026→mai 2027 ») : cette ligne décrit une saison passée, pas la situation | |
| New Moods Monte-Carlo | https://www.montecarlosbm.com/en/spectacles/new-moods | CONCERT, DJ SET | |
| The Marlow Monaco | https://www.montecarlosbm.com/en/restaurant-monaco/marlow | BRUNCH | |
| Em Sherif Monte-Carlo | https://www.montecarlosbm.com/en/restaurant-monaco/em-sherif-monte-carlo | SOIRÉE, APÉRO — restaurant libanais/méditerranéen, DJ live le soir, Hôtel de Paris, place du Casino · Monte-Carlo | +377 9806 8875 |
| Amazónico Monte-Carlo | https://www.montecarlosbm.com/en/restaurant-monaco/amazonico-monte-carlo | SOIRÉE, APÉRO — rooftop latino-tropical du groupe Amazónico (depuis avril 2024), DJ et orchestre live tous les soirs, cigar lounge, terrasse 1000 m² sur le toit du Café de Paris, Place du Casino · Monte-Carlo ; tous les soirs 19h-2h (jusqu'à 3h jeu-sam) | +377 9806 1414 |
| Selva Monte-Carlo | https://www.montecarlosbm.com/en/bar-nightclub-monaco/selva-monte-carlo | SOIRÉE, DJ SET — club nocturne haut de gamme du groupe Amazónico (ouvert mai 2025), accès via le restaurant Amazónico Monte-Carlo, Place du Casino · Monte-Carlo ; jeu-sam 0h-5h, fermé dim-mer | +377 9806 1414 |
| Cedric Grolet Monte-Carlo | https://www.montecarlosbm.com/en/restaurant-monaco/cedric-grolet-monte-carlo | BRUNCH — salon de thé et boutique du pâtissier Cédric Grolet, patio de l'Hôtel de Paris, av. des Beaux-Arts · Monte-Carlo ; tous les jours 9h30-19h. Aucun événement récurrent publié au 26 août 2026 | |
| Le Grill (Hôtel de Paris) _(ajouté le 9 déc 2026 — agent chercheur)_ | https://www.montecarlosbm.com/fr/restaurant-monaco/le-grill | SOIRÉE — restaurant gastronomique français au rooftop de l'Hôtel de Paris (8ᵉ étage, toit ouvrant, vue sur la Principauté et la côte italienne), Place du Casino · Monte-Carlo ; ouvert tous les jours, déjeuner 12h15-13h15, dîner 19h15-21h15 d'après une page meetings.montecarlosbm.com (horaires non vérifiés directement, site officiel non résolu depuis cet environnement). ⚠️ Téléphone confirmé par recoupement de deux sources indépendantes (montecarlosbm.com, OAD Guides). Repéré par recherche presse, pas via Poivre & Sel Riviera (domaine injoignable depuis cet environnement ce jour, voir note réseau) | +377 9806 8888 |
| Rampoldi _(ajouté le 9 déc 2026 — agent chercheur)_ | https://www.rampoldi.mc | SOIRÉE — institution gastronomique italienne de Monte-Carlo depuis 1946, abrite aussi le restaurant étoilé Michelin « La Table d'Antonio Salvatore » (chef Antonio Salvatore, 1 étoile Michelin depuis 2021, même adresse), 3 av. des Spélugues · Monte-Carlo ; ouvert tous les jours midi et soir, horaires divergents selon les sources (12h-23h ou 12h-22h30) — non vérifiés directement, site officiel non résolu depuis cet environnement. ⚠️ Téléphone confirmé par recoupement de deux sources indépendantes (Gilles Pudlowski, Access.sb). Repéré par recherche presse, pas via Poivre & Sel Riviera (domaine injoignable depuis cet environnement ce jour, voir note réseau) | +377 9330 7065 |
| L'Abysse Monte-Carlo | https://www.montecarlosbm.com/en/restaurant/labysse-monte-carlo | SOIRÉE, GALA — restaurant japonais 2 étoiles Michelin (Yannick Alléno × Yasunari Okazaki), dîners d'exception (Festival des Étoilés), Hôtel Hermitage, 1 sq. Beaumarchais · Monte-Carlo | +377 9806 9494 |
| Blue Bay Marcel Ravin (Monte-Carlo Bay) | https://www.montecarlosbm.com/en/restaurant-monaco/blue-bay-marcel-ravin | SOIRÉE, GALA — restaurant gastronomique 2 étoiles Michelin, chef Marcel Ravin, cuisine caribéenne et méditerranéenne, Monte-Carlo Bay Hotel & Resort, 40 av. Princesse Grace · Larvotto ; dîner uniquement, jours de service variables selon la saison (repéré via Poivre & Sel Riviera, repérage uniquement — vérifier les jours d'ouverture sur montecarlosbm.com avant toute fiche horodatée) | +377 9806 0035 |
| Le Limùn (Hôtel Hermitage) | https://www.montecarlosbm.com/en/restaurant-monaco/le-limun | APÉRO, BRUNCH — bar de l'Hôtel Hermitage, cocktails signature et piano ven/sam soir, déjeuner léger et thé l'après-midi, Square Beaumarchais · Monte-Carlo ; tous les jours 9h-23h (dernières commandes dîner 21h30). Aucun événement récurrent publié au 9 oct 2026 | +377 9806 9848 |
| Les Ambassadeurs by Christophe Cussac (Hôtel Métropole) | https://metropole.com/en/restaurant-montecarlo/les-ambassadeurs-by-christophe-cussac/ | SOIRÉE — restaurant gastronomique 2 étoiles Michelin, chef Christophe Cussac, cuisine méditerranéenne, Hôtel Métropole, 4 av. de la Madone · Monte-Carlo ; dîner uniquement, jours de service variables selon la saison (trouvé via Poivre & Sel Riviera, repérage uniquement — vérifier les jours d'ouverture sur metropole.com avant toute fiche horodatée) | +377 9315 1510 |
| Yoshi (Hôtel Métropole) | https://metropole.com/en/restaurant-montecarlo/yoshi/ | SOIRÉE — restaurant japonais étoilé Michelin (teppanyaki, sushi, sashimi), Hôtel Métropole, 4 av. de la Madone · Monte-Carlo ; dîner uniquement, jours de service variables selon la saison — vérifier sur metropole.com avant toute fiche horodatée | +377 9315 1313 |
| Zia at Odyssey — Negroni Club (Hôtel Métropole) | https://metropole.com/en/restaurant-montecarlo/zia/ | APÉRO — aperitivo quotidien **tous les jours 17h-20h** au bord de la piscine Odyssey by Karl Lagerfeld, cuisine italienne (chefs Manon Santini et Rocco Seminara), Hôtel Métropole, 4 av. de la Madone · Monte-Carlo (programme été 2026, à revérifier en basse saison) | +377 9315 1556 |
| Blue Gin Monte-Carlo Bay | https://www.montecarlosbm.com/en/bar-nightclub-monaco/the-blue-gin | APÉRO, DJ SET | |
| Sunset Monaco | https://www.sunsetmonaco.com/ | DJ SET, SOIRÉE | |
| Twiga Monte Carlo | https://twigaworld.com/montecarlo/ | SOIRÉE, DJ SET — 10 av. Princesse Grace, au Grimaldi Forum · Larvotto. **DEUX RENDEZ-VOUS, PAS UN** (vérifié sur twigaworld.com le 8 nov 2026) : le **dîner par Vesta, mardi→dimanche 20h00–00h00**, puis le **CLUB, mardi→dimanche 00h00–05h00**. **FERMÉ LE LUNDI.** Et un **dinner show les vendredis et samedis dès 22h** (live band d'Alessandro Ristori, « Diamonds Dinner ») — des soirées à nom, qui méritent leur fiche. ⚠️ L'ancienne adresse `twiga-montecarlo.com` est remplacée par `/montecarlo/`. ⚠️ C'est le SEUL club que l'app génère tous les soirs : il paraît donc isolé dans le fil alors que les autres manquent (voir Sass Café) | +377 9999 2550 |
| Equivoque Rooftop | http://www.equivoquemc.com/ | APÉRO, DJ SET | +33 6 07 93 47 45 |
| Trinity Monaco | https://www.instagram.com/trinitymonaco/ | APÉRO, SOIRÉE | |
| U Tapu | https://www.google.com/maps/search/U+Tapu+Marche+Condamine+Monaco | APÉRO (tapas corses-basques, marché Condamine) | +33 6 61 93 89 36 |
| Slammers Monaco | https://www.instagram.com/slammers_monaco/ | APÉRO, SOIRÉE (sports bar) | |
| Ship & Castle Monaco | https://www.instagram.com/shipandcastlemonaco/ | APÉRO (pub britannique, jeudi) | |
| Monaco Brewery (= La Brasserie de Monaco, même établissement) | https://brasseriedemonaco.com | APÉRO craft beer — **happy hour TOUS LES JOURS 18h-20h** (vérifié le 11 oct 2026), bières brassées sur place, afterwork, écrans sportifs et DJ en soirée, route de la Piscine · Port Hercule | +377 9798 5120 |
| La Brasserie de Monaco | https://brasseriedemonaco.com | SOIRÉE, APÉRO, BRUNCH — microbrasserie, 36 route de la Piscine, darse sud du **Port Hercule / La Condamine** (⚠️ PAS Fontvieille, erreur corrigée le 1er août 2026), DJ résident tous les soirs dès 18h, service jusqu'à 3h ven/sam | +377 9798 5120 |
| Panino Club Monaco | https://panino-club.com/ | APÉRO (vendredi, Blvd des Moulins) | |
| Buddha-Bar Monte-Carlo | https://www.buddhabar.com/en/restaurants/buddha-bar-monte-carlo/ | APÉRO, SOIRÉE | +377 9999 8080 |
| Turbo Monaco | https://www.turbomonaco.com/ | SOIRÉE (GP week + saison) | +377 9999 2000 |
| AMU Monte-Carlo | https://amu-montecarlo.com/ | APÉRO, SOIRÉE | +377 9315 4848 |
| Nikki Beach Monte Carlo | https://nikkibeach.com/monte-carlo/ | BRUNCH, SOIRÉE | +377 9330 0700 |
| Le Méridien Beach Plaza | https://www.marriott.com/en-us/hotels/mcmmd-le-meridien-beach-plaza/dining/ | BRUNCH, SOIRÉE, BIEN-ÊTRE (Larvotto) | +377 93 30 98 80 |
| Sen Monaco | https://senmonaco.com/ | SOIRÉE — restaurant japonais gastronomique confidentiel façon speakeasy (ouvert 2026, chef Hiroki Hiyama, famille Kodera), Le Méridien Beach Plaza, 22 av. Princesse Grace · Larvotto ; mar-sam 12h-15h / 19h-23h, fermé dim et lun | +377 3770 4347 |
| The Niwaki _(ajouté le 9 nov 2026 — agent chercheur)_ | https://www.theniwaki.com | SOIRÉE, APÉRO — restaurant japonais « couture cuisine » (ouvert 2022, associé Samy Sass, fondateur de Sass Café), musique live/DJ en soirée, Le Palais de la Plage, 37 av. Princesse Grace · Larvotto ; ouvert tous les soirs, fermé lundi midi et dimanche midi d'après une fiche de 2023 (horaires non vérifiés directement, site officiel non résolu depuis cet environnement — repéré via Monaco Voice, Monacolife et Gilles Pudlowski, pas via Poivre & Sel) | +377 9200 3700 |
| Song Qi _(ajouté le 9 nov 2026 — agent chercheur)_ | https://www.instagram.com/songqi.mc/ | SOIRÉE — premier restaurant chinois gastronomique de la Principauté (créé 2014, groupe Giraudi, même maison que Beefbar et Anahi), dim sum maison et canard pékinois entier, 7 av. Princesse Grace · Larvotto, face au Grimaldi Forum ; ouvert tous les jours midi et soir d'après plusieurs annuaires concordants (horaires non vérifiés directement, le domaine song-qi.mc cité par un tiers n'a pas pu être confirmé — lien Instagram officiel en attendant) | +377 9999 3333 |
| Lilly's Club | https://lillysclub.com/ | SOIRÉE, DJ SET | |
| Amber Lounge Monaco | https://www.amberlounge.com/events/monaco-2026/ | SOIRÉE, GALA | |
| Nobu Monte-Carlo | https://www.fairmont.com/en/hotels/monte-carlo/fairmont-monte-carlo/dining/nobu.restaurant.html | SOIRÉE | |
| Horizon Rooftop (Fairmont Monte-Carlo) | https://www.fairmont.com/monte-carlo/dining/horizon-rooftop-monaco/ | APÉRO, SOIRÉE — bar à champagne et cocktails en rooftop, coucher de soleil sur la Méditerranée, 7ème étage — 12 av. des Spélugues, Monte-Carlo | +377 9350 6500 |
| Amù Fairmont Monte-Carlo _(ajouté le 25 nov 2026 — agent chercheur)_ | https://www.fairmont.com/fr/hotels/monte-carlo/fairmont-monte-carlo/dining/amu.restaurant.html | APÉRO, BRUNCH, SOIRÉE — restaurant méditerranéen décontracté, service en continu toute la journée, terrasse rooftop + piscine (« Amù by the Pool »), même établissement que Horizon Rooftop ci-dessus mais une table DIFFÉRENTE (rooftop restaurant, pas le bar à champagne du 7ᵉ étage) — 12 av. des Spélugues · Monte-Carlo. ⚠️ Horaires NON tranchés : les pages fairmont.com se contredisent (7h-23h30 à l'année selon une version EN, saison mai-octobre selon la version FR, « réouverture printemps 2026 » affichée ailleurs) — site officiel injoignable directement depuis cet environnement, aucun horaire repris ici, à confirmer avant toute fiche horodatée. Repéré en élargissant une recherche sur les rooftops du Fairmont, pas via Poivre & Sel Riviera | +377 9350 6500 |
| Castelroc Monaco | https://www.castelrocmonaco.com/ | BRUNCH, APÉRO (Place du Palais, Monaco-Ville) | +377 93 30 36 68 |
| Étoile de Monaco (gym & trampoline) | https://www.etoiledemonaco.com | ATELIER, SPORT enfants — club de gymnastique et trampoline depuis 1890, Vallon Sainte-Dévote (parking gare) · La Condamine ; stages vacances 10h-12h, inscription `etoile@monaco.mc` | +377 9770 3320 |
| Maison du Numérique de Monaco | https://www.maisondunumerique.mc/agenda | ATELIER numérique **GRATUIT sur réservation** (WhatsApp, iPhone, ChatGPT, MConnect, Monaco Telecom TV…) — Les Jardins d'Apolline, 1 Prom. Honoré II · Monaco ; mar→ven 10h-18h30, sam 10h-14h30 | +377 9226 9226 |
| La Rose des Vents (beach club) | https://larosedesvents.com/the-beach/ | BRUNCH, APÉRO, EXPOSITION — plage du Larvotto, av. Princesse Grace ; saison mars→octobre 9h30-18h30, restaurant midi et soir, transats **sur réservation téléphonique** ; prise de contrôle **Gucci** été 2026 (motif Flora) | +377 9990 6440 ⚠️ LE MÊME SITE PORTE **The Caffè**, wellness caffè & juice bar ouvert TOUS LES JOURS 8h30-19h (matcha, smoothies spiruline/collagène, pancakes protéinés, bowls) : il ne suit donc PAS la saison mars→octobre de la plage. Le site a aussi une page EVENTS à surveiller. ⚠️ Déclaré « mort » à tort par le CI en août 2026 : il répond bien, il refuse les adresses de centres de données |
| Le Fernet | https://www.lefernet.com/ | BRUNCH, APÉRO, SOIRÉE — brasserie française, 1 av. Saint-Charles · Monte-Carlo ; **service continu 12h-23h du lundi au samedi, fermé le dimanche**. Aucun événement récurrent publié au 9 août 2026 | +377 9330 8006 Accueille aussi des soirées de réseau, dont le « JCE Connect » de la Jeune Chambre Économique (apéro networking, dès 18h30, 45 € pour le public). |
| Amici Miei | https://amicimiei.mc/en/ | APÉRO — restaurant italien depuis 1994, cocktails et apéritifs, terrasse vue sur le Rocher, 42 quai Jean-Charles Rey · Port de Fontvieille ; service continu tous les jours 12h-15h / 19h-23h. Aucun événement récurrent publié au 10 août 2026 | +377 9205 9214 |
| La Salière _(ajoutée le 9 nov 2026 — agent chercheur)_ | https://www.instagram.com/lasalieremonaco/ | APÉRO — pizzeria et restaurant italien sur le port, 28 quai Jean-Charles Rey · Port de Fontvieille ; service continu tous les jours 12h-14h30 / 19h30-23h d'après plusieurs annuaires concordants (horaires non vérifiés directement, pas de site officiel trouvé — lien Instagram officiel). ⚠️ Aucun téléphone publié trouvé | |
| Le Relais de Venise | https://relaisdevenise.com/locations/monaco.php | SOIRÉE — bistrot français, entrecôte signature depuis 1959, 4 rue Suffren Reymond · La Condamine ; ouvert tous les jours 12h-14h30 / 19h-23h. Aucun événement récurrent publié au 10 août 2026 | +377 9990 8004 |
| La Montgolfière (Henri Geraci) | https://www.lamontgolfiere.mc/en/ | SOIRÉE — restaurant gastronomique méditerranéen/asiatique, 16 rue Basse · Monaco-Ville ; lun/mar/jeu/ven/sam midi et soir, fermé mer et dim. Aucun événement récurrent publié au 10 août 2026 | +377 9798 6159 |
| Pizzeria Sorrento | https://pizzeriasorrento.mc/ | APÉRO — pizzeria italienne sur place et à emporter, 22 rue Basse · Monaco-Ville. Aucun événement récurrent publié au 10 août 2026 | +377 9992 4334 |
| Les Perles de Monte-Carlo | https://www.perlesdemontecarlo.com/en/ | APÉRO — restaurant de fruits de mer et bar à huîtres, 47-48 quai Jean-Charles Rey · Fontvieille ; ouvert du lundi au samedi. Aucun événement récurrent publié au 10 août 2026 | +377 9777 8431 |
| Beefbar Monaco | https://monaco.beefbar.com | SOIRÉE, DJ SET — restaurant « meat bar » (Wagyu, Black Angus, fondé 2005 par Riccardo Giraudi), soirées DJ live annoncées jeu/ven/sam, vue Port de Fontvieille, 42 quai Jean-Charles Rey · Fontvieille. Horaires non vérifiés sur site officiel (accès bloqué depuis cet environnement) — à confirmer avant toute fiche horodatée. Trouvé via Poivre & Sel Riviera (repérage uniquement, pas de lien). Aucun événement récurrent publié au 30 sep 2026 | +377 9777 0929 |
| U Cavagnetu | https://ucavagnetu.com/ | SOIRÉE — restaurant monégasque traditionnel depuis 1967, 14 rue Comte Félix Gastaldi · Monaco-Ville. Aucun événement récurrent publié au 10 août 2026 | +377 9398 2040 |
| Le Pinocchio _(ajouté le 24 déc 2026 — agent chercheur)_ | https://www.lepinocchiomonaco.com/ | SOIRÉE — restaurant italien traditionnel (cuisine faite maison), à quelques pas du Palais Princier, 30 rue Comte Félix Gastaldi · Monaco-Ville ; jours et horaires non vérifiés directement (site officiel non résolu depuis cet environnement) — aucun horaire repris ici. ⚠️ Téléphone confirmé par recoupement de deux sources indépendantes (Monaco Tribune, Mr Goodfish/Foodle), concordantes. Repéré via Poivre & Sel Riviera, qui le classe « Table Bucolique Typique » (repérage uniquement, pas de lien). Aucun événement récurrent publié au 24 déc 2026 | +377 9330 9620 |
| Polpetta _(ajouté le 27 déc 2026 — agent chercheur)_ | https://www.restaurantpolpetta.com | SOIRÉE, APÉRO — trattoria italienne historique (ouverte en 1977, réputée restaurant préféré du Prince Rainier III), spécialités pâtes maison (tagliatelles à la truffe, spaghetti), 2 rue Paradis · Monte-Carlo d'après le site officiel (restaurantpolpetta.com, non résolu depuis cet environnement) ; service midi 12h-14h et soir 19h30-23h tous les jours sauf samedi midi d'après ce même site (horaires non vérifiés directement, un autre annuaire en donne de différents). ⚠️ ADRESSE ET QUARTIER CONTESTÉS PAR UNE SOURCE ISOLÉE : Monaco Tribune situe l'adresse à 1 Quai Albert Ier, et un annuaire générique jugé peu fiable (Rankeat) le dit en Condamine — le site officiel et la majorité des annuaires indépendants (TripAdvisor, Trip.com, Wanderlog) convergent sur 2 rue Paradis · Monte-Carlo, retenu ici ; à reconfirmer avant toute fiche avec adresse précise. Téléphone confirmé par recoupement de deux sources indépendantes (site officiel, Trip.com), concordantes. Repéré via Poivre & Sel Riviera (repérage uniquement, pas de lien). Aucun événement récurrent publié au 27 déc 2026 | +377 9350 6784 |
| La Pêcherie U Luvassu | https://www.ma-poissonnerie.mc/ | APÉRO — poissonnerie et pêcherie du dernier pêcheur de Monaco (Éric Rinaldi), dégustation sur place, 8 quai de l'Hirondelle · Port Hercule ; poissonnerie lun-sam 6h-16h, dégustation 12h-14h et 19h30-22h, fermé dimanche. Aucun événement récurrent publié au 11 août 2026 | +377 9777 0751 |
| Graziella _(ajouté le 12 déc 2026 — agent chercheur)_ | https://www.graziella-restaurant-italien-monaco.com/ | SOIRÉE, APÉRO — restaurant italien, 42 quai Jean-Charles Rey · Fontvieille, sur le port face au Palais Princier ; ouvert tous les jours, mais les pages du site officiel se contredisent sur les horaires précis (8h-15h/19h-22h30 selon certaines, service continu 8h-22h selon d'autres) — non tranchés, aucun horaire repris ici. ⚠️ Repéré via Poivre & Sel Riviera, qui le classe « Table Italienne au Charme Suranné » (repérage uniquement, pas de lien) ; des annuaires tiers plaçaient l'adresse ailleurs, seul le site officiel a tranché. Aucun événement récurrent publié au 12 déc 2026 | +377 9205 7686 |
| Malizia Mar | https://www.instagram.com/malizia_mar_monaco/ | APÉRO, BRUNCH — restaurant méditerranéen les pieds dans l'eau, Quai Antoine Ier · près du Solarium, La Condamine ; ouvert tous les jours 9h-23h, pas de site officiel → lien Instagram officiel. Aucun événement récurrent publié au 12 août 2026 | +377 9992 4099 |
| Il Terrazzino | https://www.il-terrazzino.com/ | APÉRO — restaurant italien napolitain, 2 rue des Iris · Monte-Carlo ; lun-sam 12h-14h30 / 19h30-23h, fermé dimanche. Aucun événement récurrent publié au 12 août 2026 | +377 9350 2427 |
| La Reginella | https://www.instagram.com/lareginellamontecarlo/ | APÉRO — pizzeria italienne, 22 rue Grimaldi · La Condamine ; pas de site officiel → lien Instagram officiel. Aucun événement récurrent publié au 12 août 2026 | +33 6 43 91 55 49 |
| Il Pacchero _(ajouté le 19 nov 2026 — agent chercheur)_ | https://www.ilpaccheromonaco.com | APÉRO, SOIRÉE — restaurant italien (spécialité pacchero), 18 rue de Millo · La Condamine ; ouvert midi et soir du lundi au vendredi, dîner seulement le samedi, d'après deux annuaires concordants (Pearl, Enprimeur Club) — site officiel non résolu directement depuis cet environnement, horaires non vérifiés sur place. Repéré via Poivre & Sel Riviera en élargissant la recherche italien/Condamine (repérage uniquement, pas de lien). Aucun événement récurrent publié au 19 nov 2026 | +377 9992 4083 |
| La Tavernetta | https://la-tavernetta-monaco.com/en/ | APÉRO — pizzeria-saladerie italienne, 13 rue Basse · Monaco-Ville ; tous les jours 10h-23h (annuaires concordants — non confirmé sur le site officiel). Aucun événement récurrent publié au 21 oct 2026 | +377 9325 5303 |
| Pasta Roca | https://pastaroca.com/ | APÉRO, SOIRÉE — restaurant italien (pâtes fraîches), sur le Rocher depuis près de 25 ans, 23 rue Comte Félix Gastaldi · Monaco-Ville ; horaires saisonniers annoncés par le site officiel (mai-oct 11h-22h30, nov-avr 11h-18h) — non vérifiés directement, accès au site bloqué depuis cet environnement ; plusieurs annuaires concordent sur l'adresse et le numéro. Repéré via Poivre & Sel Riviera (repérage uniquement, pas de lien). Aucun événement récurrent publié au 22 oct 2026 | +377 9330 4422 |
| Anahi Monaco | https://anahi-restaurants.com/ | SOIRÉE, APÉRO — restaurant argentin (grillades), 2ᵉ adresse de l'enseigne parisienne (groupe Riccardo Giraudi, même fondateur que Beefbar), ouvert en 2025 à la place de l'ex-Izakaya Cozza, 11 rue du Portier · Monte-Carlo ; déjeuner 12h-14h30, dîner dès 18h tous les jours d'après le site officiel (horaires non vérifiés directement, accès au site bloqué depuis cet environnement). Aucun événement récurrent publié au 29 oct 2026 | +377 9777 0979 |
| Anoïa Monaco | https://anoiamonaco.com/ | BRUNCH — crêperie bretonne et cuisine monégasque, à la place de l'ex-Loga Café, 25 bd des Moulins · Monte-Carlo ; lun-ven 8h-23h, fermé sam-dim d'après le site officiel (horaires non vérifiés directement, accès au site bloqué depuis cet environnement — sources tierces divergentes sur les jours de fermeture). Aucun événement récurrent publié au 29 oct 2026 | +377 9330 8772 Accueille aussi les apéros mensuels de la British Association of Monaco. |
| Robuchon Monaco | https://robuchonmonaco.com/ | SOIRÉE — restaurant gastronomique (chef Jonathan Larrieu), 1 étoile au Guide Michelin France & Monaco 2026 (cérémonie tenue à Monaco, mars 2026), Esplanade du Portier · Mareterra ; déjeuner 12h-17h, dîner 19h-22h30, fermé dimanche d'après une source datée du 13 avril 2026 (horaires non vérifiés directement, accès au site bloqué depuis cet environnement). Aucun événement récurrent publié au 29 oct 2026 | +377 9992 4473 |
| GAIA Monte-Carlo _(ajouté le 26 nov 2026 — agent chercheur)_ | https://gaia-restaurants.com/montecarlo | SOIRÉE — restaurant gréco-méditerranéen (enseigne internationale fondée à Dubaï, adresse monégasque ouverte depuis 2019), 15 Galerie Charles III, près de la Place du Casino · Monte-Carlo. ⚠️ Horaires non vérifiés directement (site officiel non résolu depuis cet environnement) : aucun horaire repris ici. ⚠️ Téléphone confirmé par recoupement de trois annuaires indépendants (HelloMonaco, Tripaligner, Monaco Tribune), tous concordants. Repéré en élargissant une recherche presse sur les nouvelles adresses gastronomiques de Monte-Carlo, pas via Poivre & Sel Riviera (le site n'a pas pu être consulté ce jour-là, voir note réseau). Aucun événement récurrent publié au 26 nov 2026 | +377 9999 0969 |
| Marius Monaco _(ajouté le 2 déc 2026 — agent chercheur)_ | https://www.instagram.com/marius_monaco/ | SOIRÉE — restaurant gastronomique provençal du chef Sébastien Sanjou (import du concept né à Biarritz), ouvert depuis juin 2024 à l'emplacement de l'ex-Stars'n'Bars/Conscientiae, 6 quai Antoine Ier · La Condamine (Port Hercule) ; déjeuner et dîner, horaires divergents selon les sources (lun-sam 8h30-22h30 selon un article de 2024, 7j/7 midi et soir selon une autre) — non vérifiés directement, aucun site officiel résolu depuis cet environnement. ⚠️ Téléphone confirmé par recoupement de deux annuaires indépendants (En Primeur Club, Foodle/Pearl), concordants. ⚠️ Lien Instagram repéré via un crédit photo de presse (Monaco Tribune, « © Instagram – Marius_Monaco ») — handle non ouvert directement depuis cet environnement, à vérifier. Repéré par recherche presse (Monaco Tribune, Monaco Life, Michelin), pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau). Aucun événement récurrent publié au 2 déc 2026 | +377 9797 9595 |
| Sans Souci | https://www.restaurant-sans-souci.com/ | APÉRO, SOIRÉE — restaurant italien et méditerranéen, institution monégasque depuis 1979, 42 bd d'Italie · Monte-Carlo ; lun-sam 12h-14h / 19h-22h, fermé dimanche d'après plusieurs annuaires concordants — horaires non vérifiés directement sur le site officiel, accès bloqué depuis cet environnement. Repéré via Poivre & Sel Riviera (repérage uniquement, pas de lien). Aucun événement récurrent publié au 22 oct 2026 | +377 9350 1424 |
| Zéphyr Monaco _(ajouté le 4 déc 2026 — agent chercheur)_ | https://www.zephyrmonaco.com/ | SOIRÉE, APÉRO — restaurant grec méditerranéen à partager, avec bar de nuit « Naked & Famous », premier restaurant ouvert dans le nouveau quartier de Mareterra (2026), 24 quai du Petit Portier · Mareterra (Monaco-Ville) ; ouvert tous les jours, service continu 12h-22h30 d'après le site officiel (hello@zephyrmonaco.com), corroboré par OpenTable et Tripadvisor. Repéré par recherche presse sur les nouvelles adresses de Mareterra, pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau). Aucun événement récurrent publié au 4 déc 2026 | +377 9992 6636 |
| Marco Mareterra _(ajouté le 22 déc 2026 — agent chercheur)_ | https://www.instagram.com/marco_mareterra/ | SOIRÉE — restaurant italien et fruits de mer, 18 quai du Petit Portier · Mareterra (Monaco-Ville) ; mer-dim 12h30-14h30 / 19h30-22h, fermé lun et mar d'après deux annuaires indépendants concordants (Monaco1.com, Restaurants-Montecarlo.com) — horaires datés d'environ neuf mois, à reconfirmer par téléphone avant toute fiche horodatée. ⚠️ Pas de site officiel trouvé : seulement Instagram (@marco_mareterra, cité aussi par le dossier de presse gastronomique de VisitMonaco), donc à ne PAS utiliser comme lien de fiche autrement (règle 16). ⚠️ Ne pas confondre avec le 99 Sushi Bar voisin (16 quai du Petit Portier, ligne ci-dessus) : Marco est au 18, avec son propre numéro de téléphone, en dernière colonne de cette ligne. Repéré par recherche presse (dossier VisitMonaco, annuaires), pas via Poivre & Sel Riviera (domaine injoignable depuis cet environnement ce jour, voir note réseau). Aucun événement récurrent publié au 22 déc 2026 | +377 9992 5064 |
| Café Lacoste Monaco _(ajouté le 4 déc 2026 — agent chercheur)_ | https://www.lacoste.com/fr/news/events/cafe-lacoste-meridien-in-monaco.html | PETIT-DÉJ, APÉRO, BRUNCH — café-restaurant à la marque Lacoste, « élégance sportive » en bord de mer, Le Méridien Beach Plaza, 22 av. Princesse Grace · Larvotto (établissement distinct de Sen Monaco, dans le même hôtel) ; ouvert tous les jours, horaires divergents selon les sources (9h-23h30 selon Marriott, 9h-2h selon un annuaire) — non vérifiés directement, aucun site dédié au café trouvé (lien vers la page officielle Lacoste de l'ouverture). ⚠️ Téléphone confirmé par recoupement de plusieurs sources indépendantes (Marriott, Petit Futé, Tripadvisor). Repéré par recherche presse, pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau). Aucun événement récurrent publié au 4 déc 2026 | +377 6 07 93 55 44 |
| Cipriani Monte-Carlo _(ajouté le 5 déc 2026 — agent chercheur)_ | https://cipriani.com/cipriani-monte-carlo | SOIRÉE, APÉRO, BRUNCH — enseigne internationale Cipriani, cuisine italo-vénitienne, immeuble Le Mirabeau, 1 av. Princesse Grace · Monte-Carlo ; service tous les jours 12h-15h et 19h-21h30 d'après le site officiel, brunch dimanche 12h-15h (corroboré par VisitMonaco, L'Officiel Monaco, Monaco Tribune) — non vérifié directement, site officiel bloqué depuis cet environnement. ⚠️ Le bar privé et la terrasse vue mer sont réservés aux membres du Club Cipriani Monte-Carlo ; le restaurant reste ouvert à tous. Repéré par recherche presse, pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau). Aucun événement récurrent publié au 5 déc 2026 | +377 9325 4250 |
| Tip Top Monaco _(ajouté le 10 déc 2026 — agent chercheur)_ | https://tiptop.mc | SOIRÉE, APÉRO — brasserie monégasque historique (1938), l'une des institutions de la vie nocturne de la Principauté, rachetée et rénovée par MC Hospitality Group en mars 2024 (chef Antonio Salvatore), 11 av. des Spélugues · Monte-Carlo ; ouverte tous les jours, horaires divergents selon les sources (12h-6h, fermeture minuit le dimanche selon un guide) — non vérifiés directement, site officiel tiptop.mc non résolu depuis cet environnement. ⚠️ Téléphone confirmé par recoupement de deux annuaires indépendants (eat-list.fr, Wanderlog), concordants. Repéré par recherche presse (Monaco Tribune, Monaco Life), pas via Poivre & Sel Riviera (domaine injoignable depuis cet environnement ce jour, voir note réseau). Aucun événement récurrent publié au 10 déc 2026 | +377 9350 6913 |
| Chez Pierre Monaco _(ajouté le 10 déc 2026 — agent chercheur)_ | https://chezpierre.mc | SOIRÉE — bistrot français chic (ouvert avril 2022), décor néo-rétro, 2ᵉ niveau du Metropole Shopping Monte-Carlo, 4 av. de la Madone · Monte-Carlo ; ouvert midi et soir du lundi au samedi, fermé dimanche d'après plusieurs annuaires concordants (En Primeur Club, Pearl) — non vérifié directement, site officiel chezpierre.mc non résolu depuis cet environnement. ⚠️ Téléphone confirmé par recoupement de ces mêmes sources indépendantes. Repéré par recherche presse (Monaco Tribune), pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau). Aucun événement récurrent publié au 10 déc 2026 | +377 9992 0792 |
| Zeffirino 1939 Monaco _(ajouté le 11 déc 2026 — agent chercheur)_ | https://zeffirino-restaurant.com/en/monaco/ | SOIRÉE — institution gastronomique italienne fondée à Gênes en 1939 (groupe Giraudi, même maison que Beefbar, Anahi et Song Qi), réputée pour son pesto « détenteur de la recette authentique », 11 rue du Portier · Monte-Carlo ; déjeuner et dîner tous les jours d'après le site officiel (horaires précis non vérifiés directement, accès au site bloqué depuis cet environnement) — confirmé par recoupement de deux sources indépendantes (Falstaff, Le Mensuel). Repéré par recherche presse, pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau). Aucun événement récurrent publié au 11 déc 2026 | +377 9777 0304 |
| Espresso Napoli | https://www.instagram.com/espressonapolimontecarlo/ | BRUNCH — café-viennoiserie italien, espresso et pâtisseries, 34-36 bd d'Italie · Monte-Carlo ; pas de site officiel → lien Instagram officiel. Aucun événement récurrent publié au 12 août 2026 | +377 9892 0844 |
| Pâtisserie Riviera (Riviera 1955) | https://www.riviera1955.com/ | BRUNCH — pâtisserie-salon de thé doyenne de la Principauté (fondée 1955), thés, cafés, apéritifs et douceurs, 27 bd des Moulins · Monte-Carlo ; lun-ven 8h-13h30/15h-18h30, sam 8h30-13h30/15h-18h30, fermé dimanche. Aucun événement récurrent publié au 19 août 2026 | +377 9350 6323 |
| L'Epi d'Or | https://www.instagram.com/epidormonaco/ | BRUNCH — boulangerie-pâtisserie-chocolatier-glacier fondée en 1958, fournisseur breveté du Prince, tout fait maison sur place, 6 rue Grimaldi · La Condamine ; lun-sam 6h-19h30, dim 6h-13h, pas de site officiel → lien Instagram officiel. Aucun événement récurrent publié au 25 août 2026 | +377 9330 2345 |
| Costa Monaco | https://www.costamonaco.com/ | BRUNCH — boulangerie-pâtisserie-traiteur, référence de la Principauté depuis plus de 50 ans, salon de thé, 9 boutiques dont Marché de la Condamine et Marché de Monte-Carlo · La Condamine. Aucun événement récurrent publié au 10 sep 2026 | +377 9205 2438 |
| Pasticceria Cova Montecarlo | https://www.pasticceriacova.com/en/pages/boulevard-des-moulins | BRUNCH — pâtisserie-salon de thé milanaise (maison Cova, fondée 1817, groupe LVMH), 19 bd des Moulins · Monte-Carlo ; lun-ven 7h30-20h, sam 8h-20h, dim 9h-17h. Aucun événement récurrent publié au 9 oct 2026 | +377 9777 4124 |
| Le Tea Shop | https://www.leteashop.com | BRUNCH — bar à thés et concept store (plus de 130 variétés), Le Continental, place des Moulins · Monte-Carlo ; lun-ven 9h-18h, sam 9h-17h, fermé dimanche. Aucun événement récurrent publié au 9 oct 2026 | +377 9777 4747 |
| Crazy Pizza Monte Carlo | https://crazypizza.com/monte-carlo/ | APÉRO, SOIRÉE — pizzeria de luxe avec spectacle, vue Port Hercule, 6 route de la Piscine · Port Hercule / La Condamine. Aucun événement récurrent publié au 12 août 2026 | +377 9200 0790 |
| Il Giardino Monte-Carlo | https://www.ilgiardinomontecarlo.com/ | APÉRO, SOIRÉE — restaurant italien napolitain tenu par la famille Russo, 29 bd d'Italie · Monte-Carlo ; lun-sam 12h-14h / 19h-22h30, fermé dimanche. Aucun événement récurrent publié au 14 août 2026 | +377 9350 1250 |
| Nonna Maria Montecarlo | https://www.instagram.com/nonnamariamontecarlo/ | APÉRO, SOIRÉE — restaurant italien (pizzas, pâtes fraîches, poisson), 3 av. Saint-Laurent · Monte-Carlo ; pas de site officiel → lien Instagram officiel. Aucun événement récurrent publié au 14 août 2026 | +377 9797 5744 |
| La Piazza | https://www.la-piazza.mc/ | APÉRO, SOIRÉE — restaurant italien depuis 1996, pâtes fraîches et poissons, terrasse, 9 rue du Portier · Monte-Carlo ; service continu tous les jours 12h-15h / 19h-22h45. Aucun événement récurrent publié au 25 sep 2026 | +377 9350 4700 |
| Avenue 31 | https://www.avenue31monaco.com/ | APÉRO, SOIRÉE — restaurant italien/méditerranéen (pizzas, pâtes, risottos), 31 av. Princesse Grace · Larvotto, à deux pas de la plage du Larvotto ; ouvert tous les jours 12h-22h30. Aucun événement récurrent publié au 25 sep 2026 | +377 9770 3131 |
| Moshi Moshi | https://moshimoshi.mc | SOIRÉE, APÉRO — restaurant japonais et sushi au cœur du **Marché de la Condamine**, 1 Place d'Armes · La Condamine ; cuisine japonaise aux influences méditerranéennes. Soirées à thème « Shibuya Night » avec DJ set, annoncées sur leur Instagram | +377 9325 4343 |
| MC by Kodera _(ajouté le 22 nov 2026 — agent chercheur)_ | https://www.mcbykodera.mc | SOIRÉE — restaurant japonais (sushi, grillades, menu omakase) sous le **Marché de la Condamine** depuis 2015, Place d'Armes · La Condamine ; ouvert midi et soir du lundi au samedi, fermé dimanche et le 3ᵉ lundi du mois, d'après sa propre page de contact (horaires non vérifiés directement, site officiel non résolu depuis cet environnement). ⚠️ Téléphone confirmé par recoupement de plusieurs annuaires indépendants (Tripadvisor, Monaco1.com, Facebook) tous concordants avec le site officiel. Repéré en élargissant une recherche sushi/japonais, pas via Poivre & Sel Riviera | +377 9777 7956 |
| Il Calcio – Café & Kitchen | https://www.instagram.com/ilcalciocafemonaco/ | APÉRO — café italien et sports bar (écrans pour matchs de football), pizza/pâtes/burgers, 15 bd des Moulins · Monte-Carlo ; service continu ven-jeu 7h-21h30, dim 8h30-18h, pas de site officiel → lien Instagram officiel. Aucun événement récurrent publié au 20 août 2026 | +377 9350 0505 |
| Amore Mio | https://www.amoremio.mc/ | BRUNCH — saladerie-sandwicherie-pâtisserie (salades, poke bowls, focaccias, pâtisseries maison), 22 rue Princesse Caroline · La Condamine ; service continu tous les jours 7h-19h. Aucun événement récurrent publié au 30 août 2026 | +377 9990 9171 |
| Old Wild West Monte Carlo | https://oldwildwest.mc/ | APÉRO, SOIRÉE — restaurant américain Tex-Mex décor Far West (burgers, grillades), 30 route de la Piscine · Port Hercule / La Condamine ; lun-jeu et dim 12h-22h30, ven-sam 12h-23h. Aucun événement récurrent publié au 30 août 2026 | +377 9990 5499 |
| Arrow Burger | https://www.arrowburger.mc/en/ | APÉRO — fast-food burgers (smash burgers « maison », plusieurs fois élu meilleur burger de la Principauté), 6-8 rue des Carmes · Monaco-Ville, à côté de la Cathédrale ; service midi 11h-14h30 et soir 17h30-22h tous les jours d'après le site officiel (horaires variables selon les annuaires, à revérifier). Repéré via Poivre & Sel Riviera (repérage uniquement, pas de lien). Aucun événement récurrent publié au 7 nov 2026 | +377 9315 0808 |
| Smashie | https://www.smashie.com/fr/restaurants | APÉRO — smash burgers (enseigne italienne, unique adresse hors Italie), a remplacé Grubers Burgers au même emplacement, 20 rue Princesse Caroline · La Condamine ; service continu 11h-23h tous les jours d'après l'enseigne (horaires non vérifiés directement, site bloqué depuis cet environnement). Repéré via Poivre & Sel Riviera en élargissant la recherche burgers (repérage uniquement, pas de lien). Aucun événement récurrent publié au 7 nov 2026 | +377 9330 1530 |
| Stade Nautique Rainier III | https://www.mairie.mc/le-stade-nautique-rainier-iii | BIEN-ÊTRE aquagym & aquabike — bassin plein air du **Port Hercule**, saison **1er mai → 7 oct**. Cours 45 min, **réservation obligatoire sur sports.mairie.mc**. Planning : lun 7h15+12h30 · mar 12h30+18h30 · **mer 7h15+12h30+18h30 AQUAGYM** · jeu 12h30+18h30 · ven 12h30 · sam et dim 8h. ⚠️ Le planning n'existe qu'en **PDF** sur mairie.mc — à relire à chaque changement de saison | +377 9330 6483 |
| Piscine Saint-Charles | https://www.mairie.mc/la-piscine-saint-charles-1 | BIEN-ÊTRE — bassin couvert 28-32°C + salle de sport, Monte-Carlo. **FERMÉE EN AOÛT** et aux vacances de Noël. Eau : Aquagym/Aquaforme, Aquatonic, Aquabike, Aquarelax, Aquatrampo, ATF, Aquapower+. Salle : Pilates, Oxygène, Stretching, Body Sculpt, Spinning. **Réservation obligatoire sur sports.mairie.mc**, non-annulation 4 h avant = débitée. ⚠️ Plannings en **PDF uniquement** sur mairie.mc, colonnes à relire par position | +377 9315 2295 |
| Monaco International Triathlon | https://monaco-international-triathlon.com/ | SPORT triathlon — **6 au 8 novembre 2026**, épreuves Triathlon L et Triathlon M, départ Larvotto. Contact `contact@nd-series.com`, pas de téléphone publié. ⚠️ **« Ironman Monaco » n'existe pas** : il n'y a AUCUNE course Ironman à Monaco. Le scraper pointé sur `ironman.com` a produit le 13 août 2026 trois fausses fiches — « FEATURED EVENT » (étiquette d'interface), « PRO SERIES » (idem) et **« IRONMAN KALMAR-SWEDEN », une course en Suède** — plus un « IRONMAN MONACO 2026 » daté du 19 septembre qui n'a jamais existé. Scraper supprimé, ne pas le remettre | |
| Sunshine Yoga Monte-Carlo | https://yogamontecarlo.com/contact-us/ | YOGA, BIEN-ÊTRE — ⚠️ **LE STUDIO EST EN FRANCE** : « Salle de la Mer, plage Marquet, av. de la Marquet, Cap-d'Ail 06320 », malgré « Monte-Carlo » dans son nom (vérifié le 11 oct 2026 sur sa page contact). Seules ses séances TENUES à Monaco sont publiables — le Yoga du Printemps au Port Hercule, oui ; un cours au studio, non (règle 15). ⚠️ Il figurait dans la fiche annuaire « Spas & studios » : retiré. ⚠️ Portable français, seul contact donné | +33 6 64 91 96 42 |
| Novotel Monte-Carlo (Azzurra Bar) | https://www.novotelmontecarlo.com/en/restaurant-bars/ | APÉRO | +377 99 99 83 00 |
| Happy Chou | https://happychou.fr | ATELIER enfants | +33 6 70 98 94 19 |
| Belcat Events | https://belcatevents.com | ATELIER enfants | +33 6 78 63 00 83 |
| Little Wonders Monaco | https://littlewondersmonaco.com | ATELIER enfants | +377 99 926 667 |
| Femina Sports Monaco | https://feminasports.com/ | SPORT gym enfants | (email uniquement) |
| Académie Monégasque de la Mer | https://www.academiemonegasquedelamer.com/ | SPORT nautique enfants | +33 6 78 63 50 52 |
| Académie Princesse Grace | https://www.balletsdemontecarlo.com/fr/academie-princesse-grace/formations | DANSE classique | +377 93 30 70 40 |
| MC Dance Monaco | https://www.instagram.com/mc_dance_monaco/ | DANSE contemporaine, BIEN-ÊTRE — accueille aussi des intervenants extérieurs : **Breathwork Meditation de Gyandharma Prem, dim 15 nov 2026 18h-20h30**, 145 € jusqu'au 13 nov puis 165 € (fiche 5058, relevée par Stéphanie sur un canal WhatsApp). ⚠️ **ADRESSE EXACTE TOUJOURS INCONNUE** : la ligne a été créée sans, et le studio n'a ni site ni téléphone publié — seulement un Instagram. À obtenir. 🫁 ⚠️ **PREMIER BREATHWORK PUBLIABLE DEPUIS LE 11 AOÛT 2026**, où le constat était « le breathwork reste introuvable » : les studios passent par des réservations fermées ou par Instagram. Celui-ci n'est arrivé que parce que Stéphanie l'a vu passer sur WhatsApp — ce canal reste irremplaçable | (Instagram / email) |
| Monaco Beaux-Arts | https://www.monacobeauxarts.com | ATELIER arts plastiques | +377 97 77 16 65 |
| **Conférences & Business** | | | |
| One to One Retail E-Commerce | https://www.grimaldiforum.com/fr/agenda-manifestations-monaco/one-to-one-retail-e-commerce-2 | SALON / CONFÉRENCE retail, IA, e-commerce — Grimaldi Forum, av. Princesse Grace · Larvotto. ⚠️ L'ancien lien `onetoone-retail-ecommerce.com` est MORT (DNS NXDOMAIN, vérifié le 6 sep 2026) — passer par la page du Grimaldi Forum | |
| PCD Group Monaco Conference | https://www.pcd.group/ | CONFÉRENCE finance/family office | |
| Monaco Blue Initiative | https://www.fpa2.org/en/events/monaco-blue-initiative | CONFÉRENCE océan/environnement | |
| Blue Economy & Finance Forum | https://www.beffmonaco.org/ | CONFÉRENCE finance durable/ESG | |
| Monaco Founders Summit | https://www.monacotech.mc/ | CONFÉRENCE startups/tech | |
| WAIB Summit Monaco | https://www.waibsummit.com/ | CONFÉRENCE Web3/IA/crypto (post-GP, One Monte-Carlo) | |
| Hoolon Wellness Monaco | https://hoolonwellness.com/ | BIEN-ÊTRE, ATELIER (yoga, breathwork, massage) | +377 9992 5510 |
| Monaco Writers Meet & Greet | https://www.meetup.com/fr-FR/monaco-writers/ | ATELIER — rencontre de personnes qui écrivent, échanges et projet collectif, à la Médiathèque Caroline (relevé le 7 nov 2026, 13h-14h30). Inscription ponctuelle. ⚠️ Meetup est un AGRÉGATEUR : lien toléré ici faute de site propre, mais à remplacer dès qu'ils en auront un (règle 16) | |
| Maya Bay Monaco | https://www.mayabay.mc/ | FOODY, SOIRÉE — restaurant thaï-japonais, 24 av. Princesse Grace · Larvotto. Accueille des déjeuners de réseau (Club Vivanova, déjeuner de Noël relevé le 9 déc 2026, 12h30-14h30, 85 € tout compris, ouvert aux non-membres) | |
| Panther Yoga | https://www.panther.yoga/book | BIEN-ÊTRE — yoga en petit groupe sur la PLAGE DU LARVOTTO, animé par Justine Prior. Mardis et jeudis 7h30, tous niveaux, 30 € la séance sans forfait. ⚠️ SAISON EN PLEIN AIR du 2 sept au 27 nov 2026 : après cette date, plus de cours sur la plage — revérifier au printemps. Contact WhatsApp +44 7355 616794 | |
| Holistic Care Monaco | https://holistic-care-monaco.com/ | BIEN-ÊTRE — voyages sonores : bols chantants, gongs, carillons, instruments vibratoires. ⚠️ « Pas de calendrier collectif ni de tarif ponctuel confirmé » : séance individuelle ou en petit comité à organiser avec la praticienne, donc JAMAIS de fiche datée | +377 6 07 93 44 31 |
| Espace de Méditation Mareterra | https://mareterra.com/ | BIEN-ÊTRE — lieu de contemplation avec installation artistique en cristaux, 12 av. Princesse Grace · Larvotto. ACCÈS LIBRE ET GRATUIT en journée. ⚠️ Ce n'est NI un atelier guidé NI une activité de groupe, et aucun horaire n'est publié : c'est une ADRESSE où passer, pas un rendez-vous. ⚠️ L'adresse **mareterra.mc n'existe pas** (DNS inexistant, vérifié le 1er nov 2026) : c'est mareterra.com | |
| Monaco Women Network | https://www.monacowomennetwork.com/ | CONFÉRENCE, SOIRÉE — rencontres culturelles et networking, souvent dans un lieu culturel monégasque (Théâtre Princesse Grace relevé pour le 9 nov 2026, 18h-20h, 30 € sur inscription). ⚠️ Malgré son nom, c'est ouvert aux femmes ET aux hommes, membres ou non : ne jamais l'annoncer comme réservé | |
| American Club of the Riviera | https://www.americanclubriviera.com/ | PETIT-DÉJ, APÉRO — « Coffee Morning » (petit-déjeuner international, 9h30-11h, ouvert aux non-membres pour 5 €) et « Happy Hour » (18h-20h, réservation gratuite, consommations sur place). ⚠️ LE LIEU CHANGE À CHAQUE SÉANCE (La Note Bleue au Larvotto, Columbus Hotel…) : lire le lieu de chaque date et vérifier qu'il est bien en Principauté | |
| Ateliers chocolat & boulangerie Monte-Carlo SBM | https://www.montecarlosbm.com/fr | ATELIER — fabrication de chocolats, confiseries ou pains avec un professionnel, Place du Casino · Monte-Carlo. 150 €/personne, 1h30, mercredis et samedis à partir de 15h. ⚠️ SUR DEMANDE UNIQUEMENT : groupe de 5 à 8 personnes, réservation 15 jours à l'avance — ce n'est PAS une séance où l'on se présente, ne jamais en faire une fiche datée. ⚠️ Ni l'atelier ni le téléphone +377 98 06 71 71 ne figurent sur montecarlosbm.com au 1er nov 2026 : information d'un tiers, à confirmer auprès de la SBM | +377 9806 7171 |
| Happy You | https://happy-you.fr/ | ATELIER — ateliers créatifs ITINÉRANTS (Créa'Café le matin, Créa'Lunch le midi, Créa'Péro le soir) : bougies, broderie, peinture sur miroir, décoration d'objets. 2h, réservation par séance. ⚠️ RÈGLE 15 : l'organisateur est français (06 70 98 94 19) et travaille « à Monaco et alentours » — vérifier le lieu de CHAQUE séance et n'en reprendre aucune qui se tienne hors de la Principauté | |
| Musique Monaco | https://www.musique-monaco.fr/ | ATELIER — cours de musique et de chant à Monaco, leçons individuelles et cours en ligne. ⚠️ Ce sont des COURS À RÉSERVER selon les créneaux disponibles, pas des rendez-vous à une heure publiée : ne pas en faire de fiche datée. ⚠️ Les tarifs de 90 €/30 min et 120 €/1h, vus chez un tiers, ne figurent PAS sur le site : ne pas les reprendre | |
| LENA Céramiques | https://lena.mc/ | ATELIER — peinture sur céramique, atelier MOBILE sans salle à lui : formats Apéro (17h30-19h00, 1h30), Tea Time et Brunch, 60 €, matériel inclus, débutants acceptés. Se tient au Déli Robuchon (3 av. Saint-Laurent · Monaco) ou chez Eeny Meeny (13 rue Princesse Caroline · La Condamine). ⚠️ RÈGLE 15 : son troisième lieu, COMBO, est rue Honoré Millo à BEAUSOLEIL (06240), en France — ne jamais reprendre une séance qui s'y tient. ⚠️ Au 1er nov 2026 aucune date de novembre ou décembre n'est publiée, les dernières affichées sont du 23 mai 2026 | |
| Harmoniesens Monaco | https://harmoniesens.mc/ | BIEN-ÊTRE, ATELIER — yoga (hatha, vinyasa, yin, prénatal), pilates, garuda, relaxation, sophrologie, réflexologie, méditation ; **Villa Les Gaumates, 1 bd Princesse Charlotte** · Monte-Carlo. 🚨 L'ADRESSE « 28 BD PRINCESSE-CHARLOTTE » EST FAUSSE : elle revient dans les relevés de tiers, mais le site officiel n'écrit QUE le 1, vérifié deux fois le 1er nov 2026 (accueil + page « activités dans nos centres »), et « 28 » n'apparaît nulle part. Ne pas la reprendre. ⚠️ Le planning hebdomadaire n'est PAS publié : les créneaux cités ailleurs (méditation mercredi 17h, sophrologie mardi 18h30, 25 €…) sont des « dates habituelles sous réserve », avec un minimum de 5 participants et une séance annulable. Ne jamais en faire de fiche datée | +377 9999 7676 |
| Studio 22 by MWS | https://www.marriott.com/en-us/hotels/mcmmd-le-meridien-beach-plaza/ | BIEN-ÊTRE — cours collectifs face à la mer : pilates au sol, hatha yoga, vinyasa yoga, renforcement doux, mobilité ; 22 av. Princesse Grace, au Méridien Beach Plaza · Larvotto. Séance découverte 35 € (30 € carte partenaire), réservable à l'unité. ⚠️ Pas de site propre : lien de son hôtel, règle 16 | +377 93 30 98 80 |
| BODYHIT Monaco _(ajouté le 11 déc 2026 — agent chercheur)_ | https://bodyhit.fr/club/bodyhit-club-monaco | BIEN-ÊTRE — club de coaching par électrostimulation (EMS), franchise française, 20 min par séance ; 43 bd du Jardin Exotique · Monaco-Ville. ⚠️ SÉANCES INDIVIDUELLES SUR RENDEZ-VOUS, horaires non publiés (« appelez le club si aucun créneau ne convient ») — jamais de fiche datée, même logique que Spa Guerlain et Harmoniesens. Repéré par recherche presse (L'Express Franchise), pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau) | +377 3770 4744 |
| Body Tailor Monaco _(ajouté le 11 déc 2026 — agent chercheur)_ | https://www.bodytailor.mc/ | BIEN-ÊTRE — studio de bien-être « haute couture » (Lagree fitness, soins du visage, drainage lymphatique), séances individuelles ou à deux, 15 av. de Grande-Bretagne · Monte-Carlo (La Rousse/Saint-Roman), proche Carré d'Or ; lun-ven 9h-20h, sam 9h-18h, dim fermé d'après le site officiel. ⚠️ SUR RENDEZ-VOUS UNIQUEMENT — jamais de fiche datée. ⚠️ Seul numéro publié, un portable français (pas de fixe +377 trouvé) : contact@bodytailor.mc. Repéré par recherche presse (Monaco Life, Monaco Tribune), pas via Poivre & Sel Riviera (domaine injoignable ce jour, voir note réseau) | +33 6 80 86 30 35 |
| Sohn Monaco Investment Conference | https://sohnconferences.org/ | CONFÉRENCE hedge funds/finance | |
| Smart & Sustainable Marina | https://m3monaco.com/smart-events/smart-marina/ | CONFÉRENCE maritime/innovation | |
| MonacoTech | https://www.monacotech.mc/ | CONFÉRENCE startups/IA/Web3 (événements réguliers) | +377 9999 0009 |
| SPORTEL Monaco | https://www.sportelworld.com/ | CONFÉRENCE sport business | |
| EVER Monaco | https://www.ever-monaco.com/ | CONFÉRENCE mobilité/smart city | |
| Ready For IT | https://www.grimaldiforum.com/ | CONFÉRENCE cybersécurité/IT | |
| Castel Roc | https://www.castelrocmonaco.com | APÉRO (MIDI), FOODY — « chic et gourmand au cœur de la vieille ville », cuisine monégasque de tradition, 1 place du Palais · Monaco-Ville. ⚠️ **FERMÉ LE SOIR** (confirmé par Stéphanie le 11 oct 2026). 🚨 **LES DÎNERS SONT REVENUS LE 13 OCT** : le 11, le titre « DÎNER CASTELROC » avait été retiré de la liste des génériques de `soirees-du-jour.mjs` mais PAS de `restore-nightlife-monthly.mjs`, qui les regénérait chaque nuit — et seuls dans le fil, donc plus visibles qu'avant. C'est la leçon Jack Monaco : **chercher le nom d'un lieu dans TOUT le dépôt avant de déclarer un retrait terminé** : il figure dans la fiche « EN APRÈS-MIDI » à **16h-17h**, jamais dans « CE SOIR ». Cet horaire vient de Stéphanie (« sinon tu mets castel roc apéro de 16-17h »), pas d'une source écrite : le site officiel dit seulement « ouvert tous les jours au déjeuner » et « carte réduite toute journée », et les annuaires annoncent une fermeture à 16h. À retrancher si le site publie ses horaires. ⚠️ Le site officiel n'affiche NI téléphone NI horaires précis — seulement « ouvert tous les jours au déjeuner » et « carte réduite toute journée » ; le +377 9330 3668 vient des annuaires. ⚠️ restaurant-castelroc.com et castelroc.mc sont INJOIGNABLES : ne pas les remettre comme lien | +377 9330 3668 |
| Master Oh | https://masteroh.com/ | BIEN-ÊTRE — journées de méditation guidée et de pratiques énergétiques. **Monaco : samedi 7 nov 2026, 10h-18h au Fairmont Monte Carlo**, 30 places, inscription à l'avance, tarif non publié. ⚠️ Deux listes reçues le 11 oct annonçaient « lieu exact à confirmer » : c'est masteroh.com/monaco qui donne le Fairmont et l'horaire. Le téléphone est celui de l'hôtel, pas de l'organisateur | +377 9350 6500 |
| ⛔ Village Charlot (Beausoleil) | — | ⛔ HORS PÉRIMÈTRE (règle 15) — musicothérapie et atelier philosophie gratuits, 42 av. du Maréchal Foch, **06240 BEAUSOLEIL, France**. Proposé deux fois le 11 oct 2026 : à refuser aussi souvent. Même motif que Cap-d'Ail (Mission XY) et Roquebrune (La Vigie Zanoni) | |
| Thermes Marins — Yoga & Bain sonore | https://www.thermesmarins.net/details-yoga+bain+sonore-10026515.html | BIEN-ÊTRE — **cours hebdomadaire TOUS LES MERCREDIS à 19h**, 1h15 : respirations, postures, puis 20-25 min de bain sonore aux bols tibétains et au gong. **29 €**, réservation sur thermesmarins.net ou à l'accueil. Salle haute de plafond. ⚠️ 25 fiches générées du 14 oct 2026 au 31 mars 2027 (ids 911000+) : la récurrence est confirmée par le site, les dates en sont déduites — chaque fiche invite donc à vérifier le maintien du cours | +377 9806 6900 |
| Foire Attractions Port Hercule | https://www.mairie.mc/la-foire-attractions | FESTIVAL, FAMILLE — la grande fête foraine d'automne, **16 oct → 19 nov 2026**, près de 80 stands et manèges, **entrée libre**. Nourriture et manèges enfants dès 11h ; le reste 14h-23h (dim-jeu) et 14h-minuit (ven-sam) ; exceptionnellement 1h le mer 18 nov. ⚠️ 35 jours : fiche `ongoing` avec `until`, surtout pas une fiche par jour | +377 9315 2828 |
| Les Ballets de Monte-Carlo | https://www.balletsdemontecarlo.com/fr | SPECTACLE, DANSE — Salle Garnier. ⚠️ Les fiches importées n'avaient AUCUNE description (le champ recopiait le titre) et la représentation du **ven 30 oct manquait** alors que les 29, 31 et 1er nov étaient là — trou invisible tant qu'on ne compare pas au programme. Roméo et Juliette : 29, 30, 31 oct à 19h30 et 1er nov à 15h | +377 9898 8300 |
| Espace Lamartine | https://www.mairie.mc/salles-de-lespace-lamartine | ATELIER, BIEN-ÊTRE, SPECTACLE — le lieu d'activités de la Mairie, 19 bd Princesse Charlotte · Monte-Carlo. Plus de 80 activités **GRATUITES** (sauf la restauration), ouvertes aux Monégasques, résidents et élèves scolarisés à Monaco **à partir de 16 ans**. Lun-ven 9h-20h, sam 10h-18h. ⚠️ Le programme CHANGE CHAQUE SEMAINE et n'existe qu'en PDF : l'app porte une fiche `ongoing` par familles d'activités, et des fiches datées pour les rendez-vous notables. ⚠️ BEAUCOUP DE SORTIES SONT HORS DE MONACO (Mouans-Sartoux, barrage de Malpasset, observatoire de Nice, Cap-d'Ail, Fort de la Revère) : règle 15, ne publier que ce qui se tient en Principauté. ⚠️ Le +377 9315 2863 est le STANDARD DE LA MAIRIE, pas une ligne directe | +377 9315 2863 |
| ⛔ AS Monaco Volley (Stade des Moneghetti) | https://www.asmonacovolleyball.com/ | ⛔ **HORS PÉRIMÈTRE (règle 15) — NE PAS AJOUTER.** Les 22 matchs à domicile se jouent au **Stade des Moneghetti, 2 bis rue Jean Bouin, 06240 BEAUSOLEIL (France)**. Le NOM ne le dit pas : « Moneghetti » est aussi un quartier de Monaco, et PrinciPocket lui-même étiquette le lieu « Stade des Moneghetti, Beausoleil ». Proposé de nouveau le 11 oct 2026 dans une liste sportive ; refusé, comme Village Charlot. ⚠️ C'est exactement pour ce piège que import-principocket lit l'ADRESSE et non le nom du lieu | |
| **Associations & clubs d'affaires** _(ajoutés le 11 oct 2026)_ | | | |
| AFCEM Femmes Chefs Entreprise | https://en.afce-monaco.org/agenda | CONFÉRENCE — Association des Femmes Chefs d'Entreprise de Monaco : cafés-rencontres matinaux (8h45-9h45, lieu tournant) et apéritifs afterwork. ⚠️ Sur inscription ; l'ouverture aux non-adhérentes n'est PAS publiée, chaque fiche le signale | |
| British Association of Monaco | https://www.britishassociationmonaco.com/ | FOODY, APÉRO — dîners et rencontres de la communauté britannique. ⚠️ Les horaires de fin ne sont jamais publiés et l'inscription passe par l'association | « Afternoon Tea » (thé anglais et scones, relevé le 24 nov 2026 à 15h30 à l'église Saint-Paul, 30 € pour les invités non-membres, sur réservation) et apéros mensuels dans un bar monégasque (Anoïa relevé le 5 nov à 18h30). ⚠️ LE LIEU CHANGE à chaque rendez-vous : le lire à chaque date. |
| Club Allemand International Monaco | https://www.cai-asso.com/ | CONFÉRENCE, GALA — « Jour Fixe » mensuel, séminaires, réception de la Fête nationale. ⚠️ **LE CLUB NE PUBLIE AUCUN HORAIRE EN LIGNE** : vérifié le 11 oct 2026 sur cai-asso.com, les dates sont annoncées sans heure. Règle 18 — rien n'est publiable tant qu'une heure n'est pas confirmée | |
| Croix-Rouge monégasque | https://croix-rouge.mc/la-maison-croix-rouge/agenda-de-lannee/ | MARCHÉ, GALA — 27 bd de Suisse. **Grande Braderie chaque automne** (17 oct 2026, 9h-19h, entrée libre). ⚠️ LE LIEU CHANGE D'UNE ANNÉE À L'AUTRE. 🚨 **CORRIGÉ LE 14 OCT 2026 : l'édition 2026 est bien au CHAPITEAU DE FONTVIEILLE**, et c'est la Croix-Rouge elle-même qui l'annonce sur son compte (« le Chapiteau de Fontvieille est devenu le lieu incontournable », 13 oct 2026). J'avais noté l'inverse le 11 oct, en me fiant à un article du site intitulé « La Grande Braderie ouvre une journée à l'Espace Léo Ferré » — qui concerne une AUTRE année. Leçon : un article non daté sur le site d'une association ne dit rien de l'édition en cours ; la communication du moment, elle, si. ⚠️ L'agenda officiel ne publie QUE LA DATE : les horaires viennent de la page braderie et de la presse monégasque | +377 9797 6800 |
| **Galeries & rendez-vous d'art** _(complété le 11 oct 2026)_ | | | |
| Opera Gallery Monaco | https://www.operagallery.com/contact/monaco | EXPOSITION — galerie d'art moderne et contemporain, 1 av. Henry Dunant · Palais de la Scala ; lun-sam 10h-19h. Expositions tournantes (rétrospective Ron Arad en 2026) | +377 9797 5424 |
| 21Art Monaco _(ajoutée le 8 déc 2026 — agent chercheur)_ | https://twentyoneart.com | EXPOSITION — première antenne internationale de la galerie 21Art (fondée 2021 à Padoue par Alessandro Benetton/Davide Vanin, autres sites Rome, Trévise, Jesolo), 22 quai du Petit Portier · Mareterra (Monaco) ; inaugurée avec une exposition de Jan Fabre (sculptures en corail rouge), expose actuellement Pier Paolo Calzolari « Selected Works » du 1er oct 2026 au 9 jan 2027 (fermée du 24 au 28 déc 2026 inclus d'après la presse italienne). ⚠️ Horaires et téléphone non trouvés : le site officiel twentyoneart.com n'a pas pu être résolu depuis cet environnement, et aucun annuaire indépendant ne donne de numéro monégasque — publiée sans téléphone plutôt que d'en retenir un non confirmé. Repéré par recherche presse (Finestre sull'Arte, Monaco Life, Angelos/Troubleyn), pas via Poivre & Sel Riviera — domaine injoignable depuis cet environnement ce jour (demande d'ajout au réseau refusée faute d'approbation humaine sur cette exécution automatisée, voir note réseau) | |
| Moretti Gallery Monaco _(ajoutée le 6 déc 2026 — agent chercheur)_ | https://morettigallery.com | EXPOSITION — galerie d'art ancien et impressionniste du marchand florentin Fabrizio Moretti, ouverte à Monaco en 2017, Park Palace, 27 av. de la Costa · Monte-Carlo (même immeuble qu'Hermitage Fine Art ci-dessous, mais une galerie distincte) ; lun-ven 10h-18h, confirmé par recoupement de deux sources indépendantes (Monaco Art Week, morettigallery.com). ⚠️ Repérée par recherche presse (HelloMonaco, Sotheby's), pas via Poivre & Sel Riviera — domaine injoignable depuis cet environnement (voir note réseau) | +377 9999 0970 |
| Art Monte-Carlo Foire | https://www.grimaldiforum.com/fr/agenda-manifestations-monaco/art-monte-carlo-2 | SALON, EXPOSITION — la foire d'art du Grimaldi Forum, ⚠️ Nommée « Art Monte-Carlo Foire » ici, faute de mot distinctif. Une trentaine de galeries internationales, **chaque printemps** (10e édition : 29 avr - 1er mai 2026, vernissage sur invitation la veille au soir). ⚠️ Édition 2027 à surveiller | +377 9999 3000 |
| Monaco Artweek Galeries | https://www.monaco-artweek.com/ | EXPOSITION — ⚠️ Nommée « Monaco Artweek Galeries » ici, faute de mot distinctif. La semaine où les galeries de la Principauté ouvrent ensemble, **chaque printemps** (27 avr - 1er mai 2026). ⚠️ C'est le meilleur gisement de VERNISSAGES de l'année : surveiller l'annonce de l'édition 2027 | |
| art3f Monaco | https://www.art3f.fr/en/monaco/ | SALON, EXPOSITION — plus de 200 artistes et galeristes, ~3 500 œuvres, au Chapiteau de Fontvieille, **chaque automne** (11-13 sep 2026). ⚠️ Édition 2027 à surveiller | |
| AS Monaco Basket | https://asmonaco.basketball/ | BASKET — la Roca Team, salle Gaston Médecin. ⚠️ **AUCUNE FICHE DANS L'APP, ET CE N'EST PAS UNE OMISSION** (vérifié au navigateur le 11 oct 2026) : le calendrier du club pour octobre est VIDE et sa billetterie affiche « Aucun évènement n'est disponible pour le moment ». ⚠️ Le club n'est PLUS EN EUROLEAGUE en 2026-27 — Beşiktaş a pris sa place — il joue l'EuroCup. Ne pas publier de match depuis un agrégateur : attendre que le club ou l'EuroCup publie | |
| A Casa d'i Soci - Maison des Associations _(ajoutée le 28 nov 2026 — agent chercheur)_ | https://www.mairie.mc/a-casa-di-soci-la-maison-des-associations | ATELIER, CONFÉRENCE — maison des associations de la Mairie de Monaco, 6 salles de réunion modulables (son + vidéoprojection, jusqu'à 200 personnes), prêtées GRATUITEMENT aux associations monégasques déclarées (loi 1.355 de 2008, inscription annuelle auprès du Service Municipal des Sports et des Associations) ; 2 bis Promenade Honoré II · Fontvieille (la promenade figure dans le plan d'urbanisme de la zone Fontvieille, documents.gouv.mc) ; mar-sam 9h-18h-22h selon les sources, fermeture ou horaires réduits annoncés mi-juillet/août — à revérifier chaque été. ⚠️ **CE N'EST PAS LE LIEU QUI ORGANISE** : chaque fiche doit vérifier qu'il s'agit d'un rendez-vous ouvert au public (atelier, repair café, conférence) et non d'une réunion statutaire interne à une association. Signalée « LIEU NOUVEAU » par `auto-complete-report.txt` le 28 nov 2026 — déjà publiée sans lien ni téléphone pour « Munegu Repair Café » et « Munegu Repair Giüghëti » | +377 9777 0544 |
| Galerie des Pêcheurs _(ajoutée le 28 nov 2026 — agent chercheur)_ | https://gouv.mc | EXPOSITION — galerie d'exposition temporaire GRATUITE, utilisée par la Direction de la Communication du Gouvernement Princier (rétrospective photo annuelle), le Département des Affaires Culturelles et des associations locales (ex. 50 ans de l'AMPN, nov. 2025). ⚠️ **ADRESSE NON TRANCHÉE** : deux organes de presse indépendants de nov. 2025 (Monaco Tribune, Monte Carlo Living) donnent **14 Quai Antoine Ier · La Condamine** pour la même exposition, mais des annuaires plus anciens (VisitMonaco, HelloMonaco, 2019-2023) donnaient « 4 avenue Saint-Martin » ou « avenue de la Quarantaine », sur le Rocher — à confirmer avant toute fiche avec adresse précise. ⚠️ Aucun téléphone propre trouvé ; la Direction de la Communication (même quai) a son propre standard, mais ce n'est pas une ligne dédiée à la galerie — publiée sans téléphone plutôt que d'en retenir un non confirmé. ⚠️ Lien gouv.mc faute de page dédiée pérenne (les annonces se font par communiqué, page par exposition). Signalée « LIEU NOUVEAU » par `auto-complete-report.txt` le 28 nov 2026 | |
| **Petit-déj & cafés** _(filtre créé le 11 oct 2026)_ | | | |
| Monaco Bar Rocher | https://www.instagram.com/bar_de_monaco/ | PETIT-DÉJ, APÉRO — brasserie traditionnelle au pied du Rocher, sous les arcades, 1 place d'Armes · La Condamine ; lun-sam 7h-23h, du petit-déjeuner à l'apéritif. ⚠️ Nommé « Monaco Bar Rocher » ici et non « Monaco Bar » : « Monaco » et « bar » sont des mots trop courants, le robot écartait la ligne faute de mot distinctif. ⚠️ Pas de site officiel : seulement Instagram, donc à ne PAS utiliser comme lien de fiche (règle 16) | +377 9330 1258 |
| Cantinetta Antinori | https://www.cantinettaantinori.mc/fr/ | PETIT-DÉJ, FOODY — la maison florentine ouverte en 1957, face au Grimaldi Forum, 11 av. Princesse Grace · Larvotto ; tous les jours 7h-minuit, **petit-déjeuner 7h-11h** | +377 9777 0880 |
| Barbiss Monaco | https://monacopratique.com/fr/annuaire/fiche/barbiss-monaco/ | PETIT-DÉJ — café et viennoiseries, 15 place d'Armes · La Condamine ; 8h-15h. ⚠️ Pas de site officiel trouvé : la source est un annuaire | +377 9330 7166 |
| Pâtisserie Riviera | https://www.riviera1955.com/patisseries-viennoiseries/ | PETIT-DÉJ — pâtisserie et viennoiseries faites maison depuis 1955, 27 bd des Moulins · Monte-Carlo ; lun-ven 8h-13h30 et 15h-18h30, sam 8h30-13h30 et 15h-18h30, dim 8h30-13h | +377 9350 6323 |
| Café Maï Arcades | https://www.petitfute.co.uk/v70718-monaco-98000/c1165-restaurants/c4-cuisine-francaise/c1-bistrot-brasserie/2159453-cafe-mai.html | PETIT-DÉJ, FOODY — bistrot français sur deux niveaux sous les arcades, 9 place d'Armes · La Condamine ; lun-sam 9h-15h, et 19h-22h du mercredi au samedi ; formule brunch 36 € le samedi. ⚠️ Nommé « Café Maï Arcades » ici : « café » et « maï » sont trop courts ou trop courants pour identifier le lieu, le robot écartait la ligne. ⚠️ Pas de site officiel trouvé | +377 9992 3534 |
| Boulangerie Moderne Caroline | https://www.monaco-co.com/plan-des-rues-monaco/rue_princesse_caroline | PETIT-DÉJ — boulangerie-pâtisserie de la rue piétonne, 20 rue Princesse Caroline · La Condamine. ⚠️ Pas de site officiel ni d'horaires publiés : la fiche le dit et invite à appeler. ⚠️ Nommée « Boulangerie Moderne Caroline » ici (« caroline » est le mot distinctif) : sans lui le robot écartait la ligne | +377 9330 7176 |
| L'Oliverai | https://www.tripadvisor.com/Restaurant_Review-g190409-d4271155-Reviews-L_Oliverai-Monte_Carlo.html | PETIT-DÉJ, APÉRO — café de quartier en terrasse, cuisine méditerranéenne, 45 place des Moulins · Monte-Carlo. ⚠️ AUCUN site officiel trouvé : la source est un annuaire, donc à ne PAS utiliser comme lien de fiche (règle 16). Horaires non publiés | +377 9330 8096 |
| Tavolo Columbus Papalins | https://tavolomc.com/fr/ | PETIT-DÉJ, APÉRO, FOODY — la table et le bar à cocktails de l'hôtel Columbus, terrasse face à la roseraie Princesse Grace, 23 av. des Papalins · Fontvieille. **Petit-déjeuner 6h30-10h (10h30 le week-end)** — le plus matinal de la Principauté ; carte du lobby en terrasse jusqu'à 16h ; déjeuner lun-ven 12h-14h30 | +377 9205 8235 |
| La Pampa Palais | https://www.monaco-welcome.mc/fr/labellise/la-pampa | PETIT-DÉJ, APÉRO (APRÈS-MIDI) — snack-bar créé en 1957 face au Palais princier, 8 place du Palais · Monaco-Ville ; lun-ven 7h30-18h30, sam-dim 8h30-18h30. ⚠️ **FERME À 18h30** : comme le Castel Roc, elle figure dans la fiche « EN APRÈS-MIDI », jamais dans « CE SOIR ». ⚠️ Pas de site officiel : horaires recoupés sur monaco-welcome.mc (label de l'État), pagesjaunes et Tripadvisor. ⚠️ Nommée « La Pampa Palais » ici (« palais » est le mot distinctif) | +377 9330 3375 |
| Azur Bar | https://www.tripadvisor.com/Restaurant_Review-g190408-d6779293-Reviews-Azur_Bar-Monaco_Ville.html | PETIT-DÉJ, APÉRO (APRÈS-MIDI) — bar-tabac-presse-loto historique, l'un des plus anciens de la Principauté, tenu par la famille Trungadi Campora depuis 2007 ; formule déjeuner café inclus, 41 bd du Jardin Exotique, Monaco ; service continu env. 6h30-20h d'après les annuaires. ⚠️ **FERME VERS 20h** : pas de service du soir connu, comme Castel Roc et La Pampa Palais. ⚠️ Aucun site officiel ni compte Instagram trouvés — la source est un annuaire (Tripadvisor/RestaurantGuru/TripTap), donc à NE PAS utiliser comme lien de fiche (règle 16). Repéré via Poivre & Sel Riviera (repérage uniquement, pas de lien). Aucun événement récurrent publié au 18 oct 2026 | +377 9330 7463 |
| Joe & The Juice Monaco _(ajouté le 12 nov 2026 — agent chercheur)_ | https://www.joejuice.com | PETIT-DÉJ, BIEN-ÊTRE — chaîne danoise de bar à jus, café et sandwichs, 1ère adresse monégasque, dernier étage du Metropole Shopping Monte-Carlo, 17 av. des Spélugues · Monte-Carlo ; ouverte le 8 juillet 2026 (société « Joe & The Juice Monaco » immatriculée au Journal de Monaco en déc. 2025), un jour après l'ouverture de Nice. ⚠️ Horaires du centre lun-sam 10h-19h30 (annuaires concordants, non confirmés directement par l'enseigne). ⚠️ Aucun numéro de téléphone propre à l'enseigne trouvé — publiée SANS téléphone plutôt qu'avec un numéro non vérifié du centre commercial. Repéré via la presse (lexpress-franchise.com), pas via Poivre & Sel | |
| Fauchon Monaco _(ajouté le 12 nov 2026 — agent chercheur)_ | https://stores.fauchon.com/en/monaco-metropole-shopping | PETIT-DÉJ, FOODY — 1ère boutique Fauchon hors de Paris, épicerie fine et café en service continu toute la journée, 1er étage du Metropole Shopping Monte-Carlo, 17 av. des Spélugues · Monte-Carlo ; sam 10h-19h30, dim 11h-19h d'après la page officielle du magasin. ⚠️ Plusieurs numéros trouvés chez des tiers se contredisent (centre commercial vs enseigne) : publiée SANS téléphone plutôt que d'en retenir un non confirmé | |
| Costadoro Social Coffee Monaco _(ajouté le 12 déc 2026 — agent chercheur)_ | https://costadoro.it/en/the-company/costadoro-social-coffee-monaco/ | PETIT-DÉJ, BRUNCH — café-restaurant italien (enseigne Costadoro, torréfacteur turinois), inauguré le 17 juin 2022, Les Jardins d'Apolline, 1 Promenade Honoré II · La Condamine ; lun-sam 7h30-19h30, dim 9h-19h d'après la page officielle du site costadoro.it. ⚠️ Aucun téléphone publié trouvé. Repéré en élargissant une recherche Poivre & Sel Riviera sur les cafés du 98000 (ce n'est pas un article du guide lui-même) | |
| Philippe Tayac Pâtisserie Monaco _(ajoutée le 12 nov 2026 — agent chercheur)_ | https://www.philippetayac.com | PETIT-DÉJ — 4ème boutique du pâtissier niçois Philippe Tayac (après Nice, Cap 3000, Cannes), 26 bd des Moulins · Monte-Carlo ; ouverte le 19 mai 2025, ~1 M€ d'investissement (Monaco Tribune, juin 2025). ⚠️ Horaires et téléphone propres à l'adresse monégasque non trouvés — publiée SANS téléphone. Repéré via la presse, pas via Poivre & Sel | |
| Chocolaterie de Monaco _(ajoutée le 18 nov 2026 — agent chercheur)_ | https://www.chocolateriedemonaco.com | PETIT-DÉJ, FOODY — chocolaterie-confiserie fondée en 1920, détentrice du brevet de fournisseur de S.A.S. le Prince Souverain, salon de thé, Place de la Visitation · Monaco-Ville. ⚠️ Horaires très divergents selon les sources (certaines annoncent un service continu tous les jours sauf dimanche, d'autres une fermeture le mercredi ET le dimanche, une autre un dimanche ouvert) — non vérifiés directement, le site officiel est injoignable depuis cet environnement : aucun horaire repris ici. Le site chocolateriedemonaco.com porte une page « Espace Presse » qui confirme le téléphone, corroboré par plusieurs annuaires indépendants (dont les Pages Jaunes monégasques). ⚠️ Repéré lors d'une recherche élargie autour de Poivre & Sel Riviera (glacier/chocolaterie/salon de thé) : ce n'est pas un article du guide lui-même, qui ne semble pas la couvrir | +377 9797 8888 |
| Café Rotonde _(ajouté le 19 déc 2026 — agent chercheur)_ | https://www.montecarlosbm.com/fr/cafe-de-la-rotonde | BRUNCH, APÉRO (APRÈS-MIDI) — café-salon de thé historique dans l'Atrium du Casino de Monte-Carlo, réaménagé en 2026 sur le thème Monopoly (décor SBM), Place du Casino · Monte-Carlo ; ouvert tous les jours, saison avril 2026 → janvier 2027 d'après la page officielle, mais les versions linguistiques du site se contredisent sur l'heure de fermeture (10h30-19h30 selon les pages FR/DE/ZH, 12h-18h selon une page EN visiblement obsolète) — non tranchées, aucun horaire repris ici. ⚠️ **FERME LE SOIR** (comme Castel Roc et La Pampa Palais) d'après tous les horaires trouvés : à ranger dans la fiche « EN APRÈS-MIDI », jamais « CE SOIR ». ⚠️ Aucun téléphone propre trouvé : les numéros disponibles pour la Place du Casino (Café de Paris +377 9806 7623, standard du Casino +377 9806 2121) appartiennent à d'autres lignes — publié SANS téléphone plutôt que d'en retenir un non confirmé. Repéré par recherche presse (HelloMonaco, CDC Gaming), poivre-et-sel-riviera.fr injoignable depuis cet environnement ce jour (voir note réseau) | |
| Starbucks Monaco _(ajouté le 13 déc 2026 — agent chercheur)_ | https://www.starbucks.com | PETIT-DÉJ — seule enseigne Starbucks de la Principauté, salle ~78 places + terrasse ~60 places, Galerie des Jardins d'Apolline, 1 Promenade Honoré II · La Condamine (même galerie que Costadoro et la Maison du Numérique ci-dessus) ; ouvert depuis déc. 2013, fermé 3 semaines en fév. 2023 pour rénovation intérieure puis rouvert (date de réouverture non confirmée). Horaires divergents selon les annuaires (lun-ven 8h-18h30, sam 10h-18h30, fermé dim selon Tripadvisor ; 7h-19h30 selon d'autres sources) — non vérifiés directement, site officiel injoignable depuis cet environnement : aucun horaire repris ici. ⚠️ Une presse locale signale une 2ᵉ adresse (35 bd Louis II, galerie Ni Box) dont le statut actuel n'a pas pu être confirmé — non reprise ici, à vérifier séparément. Repéré par recherche presse, pas via Poivre & Sel Riviera (domaine injoignable depuis cet environnement ce jour, voir note réseau) | +377 9777 8095 |
| Casa del Caffé _(ajouté le 20 déc 2026 — agent chercheur)_ | https://www.instagram.com/casadelcaffemonaco/ | PETIT-DÉJ, BRUNCH, APÉRO — café-restaurant-bar italien et gelateria artigianale, Park Palace, av. de la Costa · Monte-Carlo ; service midi avec salades composées et pâtes fraîches, glaces maison, de l'apéro au petit-déj d'après le guide qui l'a repéré. ⚠️ ADRESSE NON TRANCHÉE : les annuaires divergent entre le 22, le 25 (majoritaire, Park Palace) et le 27 avenue de la Costa — à confirmer avant toute fiche avec numéro de rue précis. ⚠️ Horaires non trouvés : un seul annuaire tiers n'en donne que des bribes (ven 7h-20h, sam 7h-19h), non repris ici. ⚠️ Pas de site officiel trouvé : seulement Instagram, donc à ne PAS utiliser comme lien de fiche autrement (règle 16). Téléphone confirmé par recoupement de deux annuaires indépendants (Monacopratique, Monaco1.com). Repéré via Poivre & Sel Riviera (repérage uniquement, pas de lien) | +377 9325 5203 |
| **Wellness bars & jus** _(ajoutés le 11 oct 2026)_ | | | |
| ICI Salad Bar _(ajouté le 16 nov 2026 — agent chercheur)_ | https://www.ici.mc/ | BIEN-ÊTRE, BRUNCH — salades composées sur mesure, poke bowls, woks, pâtisseries ; **trois adresses à Monaco** : 3 av. Saint-Charles · Monte-Carlo, 3 rue Princesse Caroline · La Condamine, 14 quai Jean-Charles Rey · Fontvieille. ⚠️ Horaires divergents selon les sources (lun-sam, 9h-16h selon Monaco Welcome, 10h-15h selon une fiche tierce pour l'adresse Princesse Caroline) — non vérifiés directement, le site officiel ici.mc est injoignable depuis cet environnement. Repéré en élargissant la recherche Poivre & Sel Riviera (healthy/salades), ce n'est pas un article du guide lui-même | +377 9797 6262 |
| Bubble Bar Monaco | https://bubblebar.mc/ | BIEN-ÊTRE — smoothies, matcha latte, bubble tea et plats healthy, 17 av. des Spélugues · Métropole Shopping ; lun-sam 10h-19h30, dim 10h-19h | +377 9777 3336 |
| Woo Cantine Bio Monaco | https://woo.mc/ | BIEN-ÊTRE, BRUNCH — cantine 100 % bio, bar à jus pressés à froid à l'extracteur, buddha bowls, petits-déjeuners, 4 rue Princesse Caroline · La Condamine ; **lun-sam 7h-17h** d'après le site officiel. ⚠️ Les annuaires tiers annonçaient lun-ven 7h30-17h : c'est woo.mc qui fait foi. ⚠️ Le site ne publie pas de téléphone, seulement un email | +377 9798 0933 |
| seaside juicery | https://www.happycow.net/reviews/seaside-juicery-monaco-341167 | BIEN-ÊTRE — jus pressés à froid, smoothie bowls, végan et sans gluten, 12 rue des Açores · Fontvieille ; lun-ven 8h-17h, sam 9h-16h, fermé dim. ⚠️ Pas de site officiel ni de FIXE monégasque trouvé — publiée SANS téléphone plutôt qu'avec un portable d'annuaire tiers | |
| Tenka Matcha | https://monacoeditorial.com/places/tenka-matcha/ | BIEN-ÊTRE — coffee shop spécialisé matcha, av. des Spélugues ; tous les jours 10h-18h30. ⚠️ Numéro de rue incertain (2 ou 12 selon les sources) : non publié tant qu'il n'est pas tranché. Pas de téléphone trouvé | |
| ~~Eola~~ | ⛔ domaine revendu | ⛔ **FERMÉ, PREUVE FORMELLE** — café lifestyle, 11 place d'Armes, poke et açaí bowls. Signalé fermé depuis juillet 2026, et le 11 oct 2026 **eolamc.com redirige (301) vers reaperapparelco.com, une boutique de casquettes américaine** : le domaine a été revendu. Ne JAMAIS remettre de fiche, et ne pas se laisser reprendre par les guides qui l'annoncent encore ouvert « lun-ven 9h-16h » | |
| **Spas & thalasso** _(ajoutés le 11 oct 2026 — pas encore de fiches)_ | | | |
| Thermes Marins Monte-Carlo | https://www.montecarlosbm.com/fr/spa-monaco/thermes-marins-monte-carlo | BIEN-ÊTRE — thalassothérapie, spa, cryothérapie, fitness et restaurant L'Hirondelle, 2 av. de Monte-Carlo. Journée wellness annoncée à 160 € en semaine / 200 € le week-end (carte 2026, à revérifier) | +377 9806 6900 |
| Monte-Carlo Bay Hotel & Resort | https://www.montecarlosbm.com/fr/hotel-monaco/monte-carlo-bay | BIEN-ÊTRE — spa Clarins & myBlend, soins beauté, fitness, piscine intérieure-extérieure, 40 av. Princesse Grace · Larvotto | +377 9806 0200 |
| Spa Guerlain Hôtel Métropole | https://www.metropole.com/ | BIEN-ÊTRE — spa Guerlain, beauté et soins, 4 av. de la Madone · Monte-Carlo. Nouveau rituel « Blue Renaissance » annoncé en oct. 2026 : 1h30, individuel, réservé aux femmes. ⚠️ CE N'EST PAS UN ATELIER COLLECTIF — soin individuel sur rendez-vous, donc jamais de fiche datée. Cours à la séance : +377 93 15 13 70 · spa.guerlain@metropole.com | +377 9315 1515 |
| Monte-Carlo Beach Roquebrune | https://www.montecarlosbm.com/fr/hotel-monaco/monte-carlo-beach | BIEN-ÊTRE — spa, yoga, sport, piscine olympique. ⚠️ Établissement situé à Roquebrune-Cap-Martin (France), pas en Principauté : à traiter comme Cap-d'Ail | +377 9806 2525 |
| ⛔ Maona Monte-Carlo (restaurant estival SBM) | — | ⛔ **HORS PÉRIMÈTRE (règle 15) — NE PAS AJOUTER.** Repéré le 16 oct 2026 via une recherche élargie autour de Poivre & Sel Riviera (bars/cocktails Monaco) : malgré son nom, l'établissement est sur la plage du **Monte-Carlo Beach**, avenue Princesse Grace, **06190 Roquebrune-Cap-Martin, France** — même site que la ligne « Monte-Carlo Beach Roquebrune » ci-dessus. Maona n'est qu'une activité estivale saisonnière du même hôtel, pas un lieu distinct | |
| **Clubs & associations** _(complété le 11 oct 2026)_ | | | |
| Automobile Club de Monaco | https://acm.mc/ | SPORT, RALLYE, FORMULE 1, FORMULE E — Rallye Monte-Carlo (janvier), Rallye Historique (jan-fév), E-Prix (printemps), Grand Prix de Monaco (mai-juin), 23 bd Albert 1er. ⚠️ Les épreuves sont PUBLIQUES, pas réservées aux membres : le club a un espace membres à part (club-acm.com). ⚠️ Les dates publiées sont « sous réserve de validation FIA » — le dire sur chaque fiche | +377 9315 2600 |
| Garden Club de Monaco | https://www.gardenclub-monaco.com/ | SALON, ATELIER — association d'art floral fondée en 1968 par la Princesse Grace, Foyer Sainte Dévote, 3 rue Philibert Florence. Concours International de Bouquets chaque printemps au Yacht Club. ⚠️ AUCUN AGENDA EN LIGNE : le site ne publie que la date du prochain concours, le reste du programme se demande à gardenclub@monaco.mc | +377 9330 0204 |
| **Bars à vin & œnologie** | | | |
| Caves & Gourmandises | https://www.caves-gourmandises.com/ | APÉRO — œnothèque et épicerie fine, dégustation de vins et spiritueux, 25 bd Albert 1er · La Condamine (Port Hercule) ; lun-sam 10h-19h30, fermé dimanche. Aucun événement récurrent publié au 11 août 2026 | +377 9770 5494 |
| Wine Palace Monte-Carlo | https://www.instagram.com/wine_palace_montecarlo/ | dégustation, œnologie (pic pdt Monaco Yacht Show, sep) | |
| Le Rouge et le Blanc (22 Quai J-C Rey) | réseaux sociaux _(pas d'agenda officiel)_ | dégustation, accords mets-vins | |
| Quai des Artistes | https://quaidesartistes.com/ | BRUNCH, APÉRO, SOIRÉE — brasserie du Port Hercule, dîners œnologiques, 4 Quai Antoine Ier · La Condamine | +377 9797 9777 |
| Bar des Artistes | https://quaidesartistes.com/en/bar-des-artistes/ | APÉRO, SOIRÉE, CONCERT — le bar du Quai des Artistes (ex-Bar du Quai), concerts live, vue sur le port, 4 Quai Antoine Ier · La Condamine ; ouvert tous les jours 18h-3h. ⚠️ AUCUN agenda en ligne : ses soirées ne se trouvent que par Stéphanie ou par les associations qui y organisent leurs rendez-vous. ⚠️ Sa page affiche un PORTABLE français (+33 6 40 61 25 90) — utiliser le fixe monégasque de l'établissement (règle 14). ⚠️ Le robot l'ÉCARTE volontairement : « Bar des Artistes » n'a aucun mot distinctif face à « Quai des Artistes », donc venues-from-sources refuse de deviner plutôt que de confondre les deux. Ses événements s'ajoutent À LA MAIN | +377 9797 9777 |
| Gustave (Hôtel Hermitage) | https://www.montecarlosbm.com/en/agenda | grands crus & spiritueux (SBM) | |
| Les Grands Chais Monégasques | _contact direct (sur invitation)_ | masterclass pro, dégustations importateurs | |
| **Associations & Fondations monégasques** (URLs vérifiées — veille Stéphanie) | | | |
| _— Fondations_ | | | |
| Fondation Prince Albert II de Monaco | https://www.fpa2.org/fr/index | environnement, climat, biodiversité, océans (GALA/CONFÉRENCE) | +377 9850 9160 |
| Fondation Princesse Grace de Monaco | https://www.fondation-psse-grace.mc/fr/ | aide aux vulnérables, action sociale, culture (GALA) | +377 9350 0100 |
| Fondation Prince Pierre de Monaco | https://www.fondationprincepierre.mc/evenements | littérature, musique, arts (prix, CONCERT) | |
| Fondation Albert Ier / Institut océanographique | https://www.oceano.org/ | patrimoine scientifique, océanographie | |
| Fondation Centesimus Annus Pro Pontifice | https://www.centesimusannus.org/ | réflexion économique & sociale (CONFÉRENCE) | |
| Fondation Princesse Charlène de Monaco | https://www.fondationprincessecharlene.mc | prévention noyade, SPORT (GALA) | +377 9898 9999 |
| _— Humanitaire (Monaco Collectif Humanitaire)_ | https://mch.mc | caritatif, GALA, collectes | |
| Croix-Rouge Monégasque | https://croix-rouge.mc/ | GALA, braderie, formations (Gala été · Salle des Étoiles) | +377 9765 8888 |
| AMADE | https://www.amade.org/ | protection de l'enfance (Princesse Caroline, GALA) | +377 9798 4400 |
| AMREF Monaco | https://www.amref.fr/ | santé en Afrique | |
| Caritas Monaco | https://www.caritas-monaco.com/ | solidarité | |
| Children & Future | https://childrenandfuture.com/ | enfance/solidarité (No Finish Line) | |
| Mission Enfance | https://www.missionenfance.org/ | aide à l'enfance | |
| Monaco Aide et Présence | https://mapmonaco.org/ | humanitaire | |
| Share Monaco | https://sharemonaco.org/ | humanitaire | |
| Association Anna Pagani | https://osimonaco.org/ | solidarité | |
| Amitié Sans Frontières International | https://www.asf-i.org/ | humanitaire | |
| Société Saint-Vincent-de-Paul Monaco | https://www.ssvpmonaco.com/ | solidarité | |
| Les Amis du Liban Monaco | https://osimonaco.org/ | humanitaire | |
| Kiwanis Club de Monaco | https://www.kiwanis.mc/ | club service, caritatif | |
| Rotary Club de Monaco | https://www.rotary.mc/ | club service (réunions statutaires — pas de fiche sortie) | |
| _— Santé_ | | | |
| Fight Aids Monaco | https://fightaidsmonaco.org/ | GALA, vente aux enchères (Princesse Stéphanie · Sporting) | +377 9707 1300 |
| Asso. Monégasque Recherche Alzheimer (AMRA) | https://www.amramonaco.com/ | santé, recherche | |
| Les Enfants de Frankie | https://www.lesenfantsdefrankie.mc/ | enfance malade | |
| Les Smileys de Monaco | https://osimonaco.org/ | santé/solidarité | |
| _— Environnement_ | | | |
| Monaco Blue Initiative | https://www.monacoblueinitiative.org/ | CONFÉRENCE océan | |
| Association Art & Environnement Monaco | https://osimonaco.org/ | art/environnement | |
| MC2D | https://www.mc2d.org/ | développement durable | |
| _— Culture & patrimoine_ | | | |
| Association Monaco Italie | https://www.monaco-italie.mc/ | culture/relations internationales | |
| Monaco Asie | https://osimonaco.org/ | culture/relations internationales | |
| **Cours de danse à Monaco** _(relevé du 8 nov 2026 — PAS ENCORE DE FICHES)_ | https://www.studiodemonaco.com/ | DANSE, ATELIER — cinq cours hebdomadaires relevés : **Flamenco** mer 14h-16h (Studio de Monaco) · **Rock et danse de salon débutants** mer 19h45-20h45 (L'Escorial) · **Kizomba/Bachata** mar 12h30-13h30 (Saint-Antoine) · **Modern jazz adultes** jeu 20h-21h (Saint-Antoine) · **Country débutants** mar 14h30-16h30 ou jeu 18h-19h15 (L'Escorial). Studio de Monaco : 150 €/an + 30 € par cours supplémentaire, +377 9330 1880. 🚨 **AUCUNE FICHE À CE JOUR, ET DEUX RAISONS.** (1) RÈGLE 13 : « L'Escorial » et « Saint-Antoine » ne sont pas des adresses — sans numéro de rue on envoie quelqu'un chercher. studiodemonaco.com répond mais ne rend rien à la lecture (page en JavaScript), asmonaco-dansesportive.com ne répond pas du tout. (2) Le relevé lui-même dit que **les horaires de l'AS Monaco Danse Sportive sont à reconfirmer pour 2026-2027**. ➜ Dès que les adresses sont connues, le modèle existe : une fiche par jour qui se déplie en ses cours, comme `esap-du-jour.mjs`, avec la mention « cours à l'année, inscription requise » | +377 9330 1880 |
| Chorales de la Paroisse Saint-Charles | https://saintcharles.diocese.mc/ | CHANTS — **TROIS chœurs** à la paroisse Saint-Charles, Monte-Carlo. **Chorale française : tous les vendredis 20h, salle Cesare Penzo**, chants liturgiques et polyphonie, débutants acceptés, pas besoin de lire la musique (contact Stéphane Catalanotti, 06 64 12 37 05). **Chorale anglaise : dimanche 11h30.** **Chorale portugaise : certains vendredis, à la suite de la française** — ⚠️ « certains vendredis » n'est PAS une date, elle n'a donc pas de fiche et ne doit pas en avoir. ⚠️ **JE N'AI PAS RETROUVÉ CES HORAIRES EN LIGNE** : lus le 8 nov 2026, saintcharles.diocese.mc et diocese.mc/mouvements-associations-laics n'en portent pas trace — mais le relevé de Stéphanie les source au **Diocèse de Monaco**, et le site est vaste. Ne pas en conclure qu'ils ne sont pas publiés : j'ai seulement lu deux pages. `scripts/chorales-saint-charles.mjs` | +377 9330 7490 |
| Ristretto Singers | — | CONCERT, CHANTS — ensemble de chanteurs professionnels et d'amateurs confirmés dirigé par **Errol Girdlestone**, se produit notamment à l'**église Saint-Paul**, av. de Grande-Bretagne · Monte-Carlo. **Le Messie de Haendel, samedi 28 novembre 2026 à 19h30** — ⚠️ CE CONCERT ÉTAIT DÉJÀ DANS L'APP (fiche **800047**, importée de PrinciPocket sous le titre « LE MESSIE DE HAENDEL · ST PAUL'S ANGLICAN CHURCH ») : j'en ai créé un doublon le 8 nov 2026 pour avoir cherché « Ristretto » et « chorale », jamais « Messie ». Doublon retiré, l'originale enrichie du nom de l'ensemble et du chef. **Chercher l'ÉVÉNEMENT et le LIEU, pas le nom de l'ensemble.** L'ensemble recrute des chanteurs expérimentés. ⚠️ Horaires de répétition non publiés. ✅ Site de l'église : **stpaulsmonaco.com** — quatre autres domaines essayés le 8 nov ne répondaient pas, celui-ci est le bon et figure déjà dans la fiche | +377 9330 7106 |
| U Cantin d'a Roca | https://gouv.mc | CHANTS monégasques — chorale de chants traditionnels monégasques. ⚠️ Le contact publié par la Direction des Affaires Culturelles (+33 6 16 29 65 95, romanzone@libello.com) vient d'un **ANNUAIRE ANCIEN** : à confirmer avant toute publication, de même que les jours de répétition, qui ne sont annoncés nulle part. Pas de fiche à ce jour | |
| Studio de Monaco — chant | https://www.studiodemonaco.com/ | ATELIER chant adultes — cours du **lundi 18h-20h ou 20h-22h** avec Christophe « Krees ». ⚠️ **CE N'EST PAS UNE CHORALE** mais un cours à l'année : cotisation 150 € plus 30 € par cours supplémentaire, premier mois d'essai après inscription. Même famille que Musique Monaco et Harmoniesens — **un service qu'on réserve n'est pas une sortie datée**, donc pas de fiche | +377 9330 1880 |
| Les Petits Chanteurs de Monaco | https://www.petits-chanteurs-monaco.com/ | musique, CHANTS | |
| Association des Amis de l'Opéra de Monte-Carlo | https://www.opera.mc/ | OPÉRA, culture | |
| _— Sport_ | | | |
| Comité Olympique Monégasque | https://www.comite-olympique.mc/ | SPORT | |
| Guides et Scouts de Monaco | https://www.guides-scouts-monaco.com/ | jeunesse | |
| _— Économie & réseau_ | | | |
| Monaco Economic Board | https://www.meb.mc/ | CONFÉRENCE économie/business | |

## 📸 LES PHOTOS NE SUIVENT PAS LA RÈGLE DE L'OTA (vérifié le 8 nov 2026)

Stéphanie, 8 nov 2026 : « c'est bien de changer régulièrement les photos, ça
rend l'appli plus vivante ». Vérification faite, c'est **beaucoup moins cher
qu'il n'y paraît** — à une condition.

Les fichiers d'image ne sont PAS dans le paquet OTA : ils sont servis depuis
`/media/…`, et l'en-tête renvoyé par Vercel est
`cache-control: public, max-age=0, must-revalidate`. Autrement dit chaque
téléphone **revalide l'image à chaque affichage**.

| Ce qu'on change | Quand ça arrive |
|---|---|
| **Le CONTENU d'une image, nom de fichier inchangé** | **le jour même, sur tous les téléphones** |
| Une image NOUVELLE, ou quelle fiche reçoit quelle image | OTA → une à deux semaines |

➜ **Pour renouveler l'app sans rien attendre : remplacer le contenu d'un fichier
existant.** `bridge.webp` qui devient une autre table de bridge arrive tout de
suite ; `bridge-monaco.webp`, nom neuf, attend l'OTA. C'est le même partage que
pour les données et l'interface — et la même conclusion : **privilégier ce qui
arrive le jour même.**

⚠️ Ne PAS bumper `VERSION_MEDIA` (le `?v=2` de `mediatheque.js`) pour forcer un
rafraîchissement : il est dans le paquet, donc il attendrait l'OTA — exactement
ce qu'on cherchait à éviter. Il ne sert qu'aux changements déjà livrés par OTA.

⚠️ Et **ne jamais supprimer** l'ancien fichier en le remplaçant par un nom neuf :
un paquet figé continue de le réclamer une à deux semaines.

## 🧭 CE QUE LES 31 OCT – 1ER NOV 2026 ONT APPRIS

Deux jours à confronter l'app à ses sources, fiche par fiche. Chaque règle
ci-dessous vient d'une erreur réelle — la mienne le plus souvent. Elles sont
écrites ici pour ne pas être réapprises.

### Dater une source avant de la croire

**Une source non datée se date en croisant TOUTES ses dates avec les jours ET
heures d'ouverture du lieu.** Un article de la Mairie annonçait sept rendez-vous
à la Médiathèque. Deux tombaient un dimanche : je les ai écartés un par un et
j'ai publié les cinq autres. Erreur de niveau — **deux anomalies dans un même
article ne sont pas deux exceptions, c'est la preuve que l'article parle d'une
autre année.** Il était de 2024 : seule année où les sept dates tombent un jour
ouvert, l'atelier de 10h30 un lundi étant impossible puisque la bibliothèque
n'ouvre qu'à 14h30. Cinq fiches publiées, puis retirées.
➜ Horaires Louis Notari : lun 14h30-18h30 · mar-ven 10h-18h30 · sam 10h-13h ·
  **dim fermé**.

**Une page sans date de publication est un piège permanent.** Celle des plantes
succulentes décrit encore le Jardin Exotique comme « fermé pour travaux » alors
qu'il a rouvert en mars 2026.

### Lire vraiment une page

**Un `fetch` qui répond n'est pas une page lue.** Trois fois en deux jours :
mairie.mc/agenda rend 113 Ko sans un seul événement, l'ESAP 225 Ko sans un seul
horaire, le calendrier du bridge vit dans une iframe Google. Il faut un
navigateur.

**Et un navigateur ne suffit pas si un bandeau de cookies couvre la page.** Sur
l'agenda SBM, sans clic sur « Accepter », on ne lit que 45 lignes de cases à
cocher — une panne qui se déguise en « rien à l'agenda ».

**Un contrôle qui ne voit qu'un mois rassure à tort**, et c'est pire que pas de
contrôle : « 0 à regarder » se lit comme une garantie. Mon lecteur de l'agenda
Mairie lisait 3 entrées sur 15 parce qu'il ignorait le menu « mois ».

**Google écrit avec des espaces insécables.** Une regex à espace ordinaire ne
trouve rien et conclut « aucun tournoi » devant six tournois affichés.

### Ne pas se mentir à soi-même

**`toISOString()` ment sur une date locale.** À Monaco (UTC+1),
`new Date(2026,10,2)` vaut `2026-11-01T23:00Z` : le rapport annonçait les
38 tournois de bridge un jour trop tôt. Les fiches, construites avec
`getDate()`, étaient justes. **Un rapport faux est la pire espèce de faux :
c'est lui qu'on relit pour vérifier.**

**Un garde-fou simple et décisif : comparer le jour calculé au jour ÉCRIT par
la source** (« LUN. », « SAM. »). Il a validé 38 dates d'un coup.

**Un contrôle peut être faux dans l'autre sens.** « Toute date après le
19 décembre » condamnait janvier : une période a deux bornes.

### Chercher au bon endroit

**Chercher dans les SOUS-fiches, pas seulement les mères.** Le brunch du Marlow
et celui du Pavyllon étaient donnés manquants alors qu'ils sont dans l'app
depuis des mois, comme entrées d'annuaire.

**Un titre contient des retours à la ligne.** `grep "NO FINISH LINE"` rend 0 :
le titre porte un `\n` entre « NO FINISH » et « LINE ». Toute recherche dans un
titre doit d'abord les aplatir — sinon elle conclut « absent » pour une fiche
présente.

**`normalize("NFD")` ne défait pas les ligatures.** æ et ø ne sont pas des
lettres accentuées : ils disparaissent au filtre `[^A-Z0-9]`. « Nordsjælland »
devenait NORDSJLLAND et le match était déclaré absent.

**Avant d'ajouter une source, chercher le LIEU, pas le libellé.** « CREM — Club
des Résidents » et « CREM Monaco » ne partagent aucune chaîne : j'ai créé un
doublon une heure après avoir écrit qu'« une source en double, c'est deux
vérités » — et avec l'adresse que la ligne d'origine signalait comme périmée.

**Désigner par le NOM, jamais par le rang.** En insérant une image au milieu
d'une liste, tout ce qui suivait a glissé d'un cran : 255 fiches JAZZ LIVE ont
reçu la place du Palais au lieu du saxophone, en silence.

### Ce qui manque ne crie pas

**Une épreuve de plusieurs jours entre dans l'app par UN seul jour.** La No
Finish Line court 9 jours, elle n'en avait qu'un. Le Navicap 3 jours, un seul.
Le Sportsboat Acte II 4 jours, un seul. **Nos contrôles cherchent le faux,
jamais le tronqué.**

**Une date fausse mais plausible est invisible.** La Primo Cup était annoncée le
7 mars ; l'officiel dit 10-14 mars. Seule la source la trahit.

### Ce qui n'a pas sa place dans l'app

**Un service qu'on réserve n'est pas une sortie à une heure donnée.** Ateliers
chocolat « sur demande » à 5-8 personnes, cours de chant, soin individuel au
spa : ils vivent au tableau des sources, jamais en fiche datée.

**« Ouvert aux non-membres » décide de tout.** C'est ce qui fait entrer le
Lounge Bar du CREM et la British Association, et sortir le Bar Salle Blanche et
la matinée bien-être du Yacht Club.

**Une offre permanente n'est pas un événement.** Au-delà de 60 jours de durée,
l'agenda SBM annonce une carte de restaurant, pas une soirée. Un contrôle qui
crie tous les jours pour rien finit par ne plus être lu.

### Règle 15, et son unique exception

**Le Stade des Moneghetti est à BEAUSOLEIL**, en France, malgré son nom. Les
18 matchs de l'AS Monaco Volley y entrent par décision de Stéphanie, et leurs
fiches écrivent « · Beausoleil », jamais « · Monaco ».
**L'exception porte sur un LIEU nommé, pas sur une commune, et elle est inscrite
aux DEUX endroits qui appliquent la règle** — l'importeur et Le Policier. Le
Policier a refusé mon premier commit parce que je n'avais ouvert que
l'importeur : deux gardiens de la même règle doivent apprendre l'exception
ensemble.

Autres pièges géographiques : le troisième lieu de LENA (COMBO) est à
Beausoleil ; quatre Candlelight annoncés « Monaco » se jouent à Menton ; Happy
You travaille « à Monaco et alentours ».

### Deux salles d'un même bâtiment

**Le Gymnase scolaire Louis-II n'est PAS la Salle Gaston Médecin**, bien que les
deux soient dans le complexe Louis-II. Les matchs de NM3 s'y tiennent. Envoyer
quelqu'un dans la mauvaise salle d'un même bâtiment le fait tourner en rond.

### Après une suppression

**Le prochain import reprend les trous.** `idLibre()` a réattribué 800128 et
800129 — deux doublons supprimés deux heures plus tôt — à des matchs de volley.
Qui avait mis l'ancienne fiche en favori se serait retrouvé avec un match.
Renuméroter plutôt que supposer.

### Les images

**Un texte gravé dans une image est juste une fois et faux ensuite.** Recadré
trois fois : l'affiche philo annonçait « Conférences » pour des « Rencontres »,
le tableau noir du Marché portait « Jeudi 5 novembre », l'enseigne du DJ nommait
le Larvotto. **Et un filigrane Adobe Stock n'est pas une photo achetée.**

**Une image de famille se pose par THÈME quand la catégorie est trop large** :
les tournois de bridge sont rangés en ATELIER, avec la zumba et la céramique.

---

## ⏳ CE QUI ATTEND UNE RÉPONSE

**Relevé des 31 oct – 1er nov 2026.** Une quinzaine de sorties ont été écartées
non pas parce qu'elles étaient fausses, mais parce qu'il manquait UNE pièce.
Ces dossiers se rouvrent le jour où la pièce arrive.

🤖 `scripts/a-verifier.mjs` les relit CHAQUE NUIT et écrit `a-verifier.txt`.
Il ne publie rien : il dit « à rouvrir », c'est-à-dire « va regarder ».
**Un signe n'est pas une preuve**, et une page injoignable n'est pas une
réponse négative (leçon du 18 août).

| Dossier | Ce qui bloque | Ce qui débloque |
|---|---|---|
| LENA Céramiques | aucune séance publiée après le 23 mai 2026 | une date à venir sur lena.mc ⚠️ sans jamais reprendre COMBO, à Beausoleil |
| Aritual | « prochaine session à consulter », rien de daté | une session datée |
| Ateliers chocolat SBM | introuvable sur montecarlosbm.com, même au navigateur | ☎️ **+377 98 06 71 71** — et même alors : « sur demande », 5 à 8 personnes, 15 jours avant, donc JAMAIS de fiche datée |
| Bal de la Rose 2027 | la SBM n'a pas publié la date ; le « 20 mars » vient d'un tiers | l'annonce de la SBM, qui seule fait foi |
| AS Monaco Basket | calendrier vide, billetterie vide, Monaco absent de la LNB | ☎️ le club — une « Décision du CNOSF » du 18 sep 2026 reste inexpliquée. ⚠️ Nos 2 fiches Eurocup ne sont confirmées par AUCUNE source |
| Médiathèque le dimanche | lun 14h30-18h30 · mar-ven 10h-18h30 · sam 10h-13h · **dim fermé** | ☎️ **+377 93 15 29 40** — débloquerait les séances du 15 et du 22 nov. C'est ce point qui a permis de dater de 2024 l'article de la Mairie et d'éviter 5 fiches fausses |
| Plantes succulentes | la page de la Mairie dit encore « fermé pour travaux » alors que le Jardin a rouvert en mars 2026 | ☎️ **+377 93 15 29 80**. ⚠️ Lun-ven 10h et 14h = 10 fiches/semaine : ne pas publier sur une page périmée |
| Half Day Wellness (YCM) | « réservé aux membres du Yacht Club » | rien : même règle que le Bar Salle Blanche |
| Dîner célibataires | « adresse communiquée après inscription » | rien : une fiche sans lieu ne peut pas exister |
| Happy You · Musique Monaco · Harmoniesens · Studio 22 | prestations à réserver, pas des sorties datées | rien à attendre — ils vivent au tableau des sources |
| Lounge Bar du CREM | « tous les mercredis dès 18h30 » sans salle ni adresse publiée | une adresse sur leur agenda |

⚠️ **Et deux écarts sans arbitre**, à trancher à la source :
* atelier IA du **12 nov** — 11h chez nous, 15h chez un tiers ;
* sieste musicale du **17 nov** — 13h45 chez nous, la Médiathèque ne publie que les deux prochaines dates.


| Jeune Chambre Économique de Monaco | https://www.jcemonaco.mc/ | SOIRÉE, CONFÉRENCE — réseau de jeunes actifs et entrepreneurs, économie et citoyenneté. Deux rendez-vous relevés le 1er nov 2026 : « JCE Connect », apéro networking au Fernet (1 av. Saint-Charles), 18h30, deux boissons et petits fours, 45 € pour le public sans adhésion ; et « Monaco Inspire », conférences et entrepreneuriat au Méridien Beach Plaza, 8h30-13h. Dates à confirmer sur leur site | |
| Association des Industries Hôtelières Monégasques | https://www.aihm.mc/ | professionnel, hôtellerie | |
| **Agendas de référence** | | | |
| Visit Monaco — agenda | https://www.visitmonaco.com/fr/page/evenement | Tous types | |
| Your Monaco — app officielle | https://yourmonaco.mc/en/latest-features/events-calendar | Tous types — app civique officielle de Monaco | |
| Monaco Convention Bureau | https://cvb.visitmonaco.com/fr | Conférences & business events | |
| Grimaldi Forum — agenda | https://www.grimaldiforum.com/fr/agenda-monaco | Tous les événements au Grimaldi Forum | |

---

## Format d'un événement

```js
{
  id: 1394,                         // toujours incrémenter depuis le dernier ID (actuellement 1393)
  year: 2027,                       // seulement si 2027+, absent = 2026
  cat: "THÉÂTRE",                   // voir liste des catégories ci-dessous
  date: "Sam 30 mai",               // format: "JJJ D MMM" (JOURS_FR + MOIS)
  time: "20h30",
  title: "TITRE\nSUR PLUSIEURS\nLIGNES",   // \n pour sauts de ligne
  subtitle: "Lieu · Quartier",
  desc: "Description courte.",
  descEn: "Short description in English.",
  free: false,                      // true si entrée libre
  hot: true,                        // true si événement phare
  conf: true,                       // OPTIONNEL — fait apparaître l'événement dans le filtre Conférences sans changer sa cat
  fallback: "linear-gradient(150deg,#5A1870,#7A3890,#400858)",
  accent: "#E0B0F8",
  emoji: "🎭",
  link: "https://...",              // lien billetterie officiel DU LIEU
  phone: "+377 ...",                // téléphone DU LIEU (pas de la source)
  source: "Culture Monaco",
  quarter: "Monaco-Ville",          // quartier: Monaco-Ville, Monte-Carlo, Larvotto, Fontvieille, Monaco
}
```

### Une fiche MUSÉES par jour (`mdj:1`)

`scripts/musees-du-jour.mjs`, lancé deux fois par jour par le CI. **365 fiches, une par
jour**, dans le fil (PAS `pinLast`), titre « MUSÉES · n OUVERTS AUJOURD'HUI ».

Demande de Stéphanie du 11 août 2026 : *« fais la fiche musée tous les jours comme les
apéros en mettant le nb de musée ouvert ce jour et que l'on voit en scrollant »*, puis
*« et mets-la dans le scroll, pas juste dans l'onglet musée »*. Avant, une seule fiche
annuaire `pinLast` existait en **336 exemplaires** cachés, masqués du fil.

**Le nombre annoncé doit être JUSTE — c'est tout l'intérêt de la fiche.** Les jours et
horaires sont dans la config du script, chacun **vérifié sur le site officiel du musée**
le 11 août 2026 : oceano.org, nmnm.mc, map.gouv.mc, mtm-monaco.mc, traditions-monaco.com.
Résultat : **6 ouverts en semaine, 4 le lundi** (le NMNM et le Musée du Vieux Monaco
ferment le lundi). **Ne JAMAIS ajouter un musée à cette liste sans avoir lu ses horaires
sur son site officiel**, et ne jamais deviner un horaire pour compléter le compte.

Le **Musée des Souvenirs Napoléoniens est volontairement absent** : sa réouverture n'est
annoncée nulle part sur le site du Palais. On ne compte pas un musée dont on ne peut pas
affirmer qu'il est ouvert.

Rejouable par construction : le script reconstruit tout depuis sa config, il ne dépend
d'aucune fiche existante. Même garde-fou que les autres (retirer sans remplacer = refus
d'écrire, sortie 1).

### Les fiches récapitulatives et leur liste cliquable (`directory`)

Les fiches « CE SOIR : n terrasses », « BRUNCHS : n adresses » et « MUSÉES : n ouverts »
portent un champ **`directory`** : `[{name, info, tel}]`. La fiche qu'on ouvre affiche
alors les lieux **l'un en dessous de l'autre**, avec les horaires du jour et une **icône
téléphone cliquable** (`tel:`) — demande de Stéphanie : *« mets-les l'un en dessous de
l'autre avec l'icône tel qu'on peut cliquer, pas leur tél »*. Le numéro n'est donc plus
écrit dans le texte.

`tel:` est sûr : il ouvre le composeur du téléphone, ce n'est pas une page web — aucun
risque de l'écran noir qu'avait provoqué `target="_blank"`. La carte affiche aussi un
bouton **« Infos · n lieux »**, sans quoi rien n'indique qu'il faut la toucher.

⚠️ Ces fiches portent `recap: true` : cela les exempte des règles du contrôle qualité qui
ne les concernent pas (pas de lien officiel unique, pas de période, libellé de lieu
partagé avec un autre récapitulatif). **`recap` n'est pas un moyen de faire taire un
signalement gênant** — une vraie fiche mal saisie doit être corrigée.

### « J'y vais » lieu par lieu — PARTAGÉ avec les amies (`vid` + identifiant composé)

Sur une fiche récapitulative ouverte (« ce soir », « brunchs », « musées »), chaque lieu
porte son bouton **« J'y vais »**, et **les amies le voient**. C'est tout l'intérêt de la
fonction — Stéphanie, 11 août 2026.

**Aucune modification de la base n'a été nécessaire.** `participations` ne connaît qu'un
`event_id` entier : on lui donne un identifiant **composé**, qui désigne « ce lieu, ce
jour-là ».

```
event_id = idFiche × 1000 + numéro du lieu
idFiche  = base + nombre de jours depuis le 1er janvier 2026
           (930000 = ce soir · 940000 = brunchs · 950000 = musées)
```

Tout est dans **`scripts/lib-lieux.mjs`**, avec le registre `lieux-ids.json` (nom du lieu
→ numéro **définitif**, append-only). Plafond : 950 730 999, sous la limite d'un entier
PostgreSQL (2 147 483 647). Aucun événement réel n'approche ces valeurs (le plus grand
est ~1 007 276), donc pas de confusion possible.

🚨 **Les deux pièges à ne jamais reproduire :**
- **Ne JAMAIS numéroter les fiches du jour avec un compteur.** Le CI purge les journées
  passées : au passage suivant, la fiche 930000 désigne une AUTRE date et la participation
  d'une amie glisse en silence sur un autre jour. L'identifiant doit être **déduit de la
  date**. Vérifié : deux passages d'affilée donnent le même id (950222 pour le 11 août).
- **Ne JAMAIS utiliser le rang du lieu dans la liste.** Dès qu'un lieu ferme, les rangs
  glissent et la participation change de lieu. D'où le registre `lieux-ids.json`, où un
  numéro attribué n'est **jamais** réattribué.

L'onglet Amies décompose ces identifiants (`eid > 900000000`) pour afficher **le lieu et
la date** — « Nadège · 99 Sushi Bar · mardi 11 août » — et non « ce soir : 6 terrasses ».

Les colonnes `jour` et `lieu` décrites au § « À FAIRE » restent **souhaitables** (plus
lisibles, requêtables), mais ne sont plus un préalable.

### (obsolète) « J'y vais » lieu par lieu sur une fiche récapitulative

Dans la fiche qui s'ouvre (« ce soir », « brunchs », « musées »), chaque lieu porte un
bouton **« J'y vais »** à côté de son nom — demande de Stéphanie du 11 août 2026.

⚠️ **Ce choix est retenu SUR L'APPAREIL** (`monacout_lieux_yvais`), pas en base, et
**n'est donc pas partagé avec les amies**. Raison : un lieu listé dans un récapitulatif
n'est pas un événement, il n'a pas d'identifiant en base, et `participations` ne stocke
qu'un `event_id`. **Ne JAMAIS bricoler un identifiant synthétique** (du genre
`id_carte × 100 + rang du lieu`) : le rang change dès qu'un lieu ferme, et la
participation glisserait en silence sur un autre lieu.

Le partage devient possible avec les deux colonnes décrites au § « À FAIRE — partager le
JOUR d'une participation » : `jour date` et `lieu text`. Le couple (jour, lieu) suffit
alors à désigner précisément où va une amie ce soir-là.

### Les amies sur une fiche « en cours »

**Aucune amie n'est affichée sur une fiche `ongoing` dans le fil.** La table
`participations` ne stocke que `user_id` et `event_id`, **sans date** : impossible de
savoir quel jour une amie est allée à une exposition ouverte des mois. Les afficher sur
une occurrence revenait à affirmer un jour faux. Elles restent visibles dans la fiche
qu'on ouvre. Voir le § « À FAIRE — partager le JOUR d'une participation ».

Le jour que l'utilisatrice choisit **pour elle-même** est retenu en local
(`monacout_jours_participation`) : « J'y vais » ne se coche que ce jour-là.

### Une fiche par jour pour « le lieu est simplement ouvert » (`sdj:1`)

`scripts/soirees-du-jour.mjs`, lancé deux fois par jour **après** le générateur nightlife.

**Le constat du 11 août 2026** : 1 426 fiches sur 2 708 étaient des apéros, brunchs et
soirées. Le 99 Sushi Bar en avait **185**, répétant « l'apéro quotidien, 18h-19h ».
Aucune information propre à la date : un annuaire déguisé en événements, qui noyait les
vrais rendez-vous. Décision de Stéphanie : *« une fiche tous les jours générale, et quand
événement particulier dans un des lieux une fiche séparée. »*

| | Devient |
|---|---|
| « le lieu est ouvert, comme d'habitude » | fondu dans **une** fiche « CE SOIR : n terrasses ouvertes » (18h) ou « BRUNCHS : n adresses » (12h) |
| un rendez-vous qui a un nom | **garde sa fiche** : Trumpet Nights, soirées Twiga, sunset DJ, Lilly's Club Night, pub night du Ship & Castle, concerts, dégustations |

Résultat : **1 194 fiches refondues en 185 + 56**, soit ~950 de moins dans le fil.

**La liste des titres génériques est FERMÉE et écrite à la main** dans le script. Ne
jamais la remplacer par une heuristique du genre « le titre commence par APÉRO » :
« APÉRO NORMA » est générique, « SUSHI SOUS LES ÉTOILES BUDDHA-BAR » non. **En cas de
doute : garder la fiche séparée.** Mieux vaut une fiche de trop qu'un rendez-vous effacé.

**La liste du jour vient des fiches réellement prévues ce jour-là**, jamais d'une liste
figée : si un lieu ne travaille pas le dimanche, il n'apparaît pas dans la fiche du
dimanche. Les jours d'ouverture sont déjà encodés dans `restore-nightlife-monthly.mjs`
(`wd:`) — il n'y a rien à aller rechercher, donc rien à inventer.

**Les noms de tous les lieux sont dans la description**, avec leurs horaires et leurs
téléphones : la recherche doit continuer de trouver « 99 Sushi Bar » un mardi, même si
ce lieu n'a plus de fiche à lui ce jour-là.

⚠️ **L'ordre dans le CI est essentiel.** `restore-nightlife-monthly.mjs` recrée les
fiches génériques à chaque passage ; `soirees-du-jour.mjs` doit tourner **après**, sinon
les 1 200 fiches d'apéro reviennent deux fois par jour.

🚨 **Un script qui RETIRE puis ÉCRIT doit être rejouable, et refuser d'écrire s'il n'a
rien à mettre.** Éprouvé le 11 août 2026 : au 1ᵉʳ passage le script a bien refondu
1 194 fiches en 241 ; au 2ᵉ il a supprimé ses propres 241 fiches et n'a rien pu
reconstruire, puisque les fiches génériques qui lui servaient de source avaient
disparu. **2 707 → 1 754 → 1 513 fiches, en silence, et c'est parti en production.**
Deux protections, à reprendre dans tout script du même genre :
- **un registre** (`soirees-du-jour.json`, commité par le CI) qui garde la composition
  de chaque journée, pour que le script puisse toujours reconstruire ;
- **un garde-fou** : si des fiches sont à retirer mais qu'aucune n'est à écrire, le
  fichier n'est PAS modifié et la sortie est 1. Mieux vaut un fil inchangé qu'un fil
  amputé — la même règle que pour les plannings de piscine.

⚠️ **Le champ `year` est absent pour l'année courante et présent pour les autres.** En
regroupant par « date + année » sans normaliser, `Mar 11 août` et `Mar 11 août + year:2026`
tombaient dans deux paquets → **deux fiches le même soir**, chacune avec la moitié des
lieux. Vaut pour tout script qui regroupe par jour.

### Fiches RÉCAPITULATIVES (`recap: true`)

Une fiche qui **résume d'autres fiches** — « Les expositions de l'hiver à Monaco »,
« La Villa Paloma cet automne » — n'est pas un événement : elle cite les dates de fin
d'expositions qui ont, elles, leur propre fiche. Le contrôle qualité la prendrait pour
une exposition réduite à une seule fiche et la signalerait à chaque passage. Marquer
`recap: true` l'en exempte.

**N'utiliser ce champ que pour de vrais récapitulatifs.** Ce n'est pas un moyen de faire
taire un signalement gênant : une exposition réelle mal saisie doit être corrigée, pas
étiquetée `recap`.

### Fiches EN COURS (`ongoing`) — expositions, musées, installations permanentes

Une attraction ouverte tous les jours (exposition, jardin, pop-up d'été) ne se saisit
**pas** en une fiche par jour. On écrit **une seule fiche** avec deux champs :

```js
ongoing: true,
until: "2027-01-03",   // AAAA-MM-JJ — dernier jour d'ouverture. OBLIGATOIRE.
```

**`until` n'est jamais optionnel.** Une fiche `ongoing` ne porte qu'UNE date — celle du
jour, réécrite chaque nuit par `scripts/refresh-cinema.mjs`. Ce script ne redate que les
fiches dont `until` est encore à venir. Sans `until` : jamais redatée → `cleanup-events.mjs`
la voit datée d'hier → **supprimée définitivement, sans alerte**. Une exposition ouverte
jusqu'en janvier peut disparaître ainsi. `scripts/quality-check.mjs` le signale désormais.

L'affichage ne dépend plus du script de nuit (corrigé le 11 août 2026). Une fiche `ongoing`
apparaît **chaque jour entre sa date et son `until`**, dans le fil du jour, dans « Ce
week-end » et à n'importe quelle date du calendrier. Quatre endroits appliquent la règle,
et il faut les tenir cohérents :

| Fichier | Ce qu'il fait |
|---|---|
| `src/data/events.js` → `_encoreOuvert()` | garde la fiche dans `ALL_EVENTS` (données embarquées) |
| `src/data/liveEvents.js` → `encoreOuvert()` | idem sur les données chargées en direct |
| `src/components/screens/HomeScreen.jsx` → `couvreLaPeriode()` | filtres Aujourd'hui / Ce week-end / calendrier |
| `cleanup-events.mjs` → `encoreOuvert()` | refuse de supprimer une fiche encore ouverte |

Quand `until` est dépassée, la fiche sort du fil et le nettoyage la supprime : c'est voulu.
**Surveiller les `until` qui approchent** — une expo prolongée doit voir sa date repoussée,
sinon elle disparaît le lendemain de la date inscrite.

### Catégories disponibles
`CONCERT`, `OPÉRA`, `MUSICAL`, `THÉÂTRE`, `JAZZ LIVE`, `DJ SET`, `CHANTS`, `CINÉMA`, `FESTIVAL`, `GALA`, `SPECTACLE`, `EXPOSITION`, `CONFÉRENCE`, `FOOTBALL`, `BASKET`, `FORMULE 1`, `FORMULE E`, `TENNIS`, `RALLYE`, `SPORT`, `ATELIER`, `DANSE`, `BIEN-ÊTRE`, `BRUNCH`, `APÉRO`, `SOIRÉE`, `ENCHÈRES`, `MARCHÉ`, `SALON`, `FÊTE NATIONALE`

### Filtres UI (boutons dans l'app)
| Filtre | Catégories incluses |
|--------|---------------------|
| Ateliers | ATELIER, DANSE |
| Bien-être | BIEN-ÊTRE |
| Cinéma | CINÉMA |
| **Conférences** | **CONFÉRENCE + SALON + `conf:true`** |
| Culture | MUSICAL, THÉÂTRE, CHANTS, EXPOSITION, OPÉRA, FESTIVAL, GALA, FÊTE NATIONALE, MARCHÉ, SALON, SPECTACLE, CINÉMA |
| Enchères | ENCHÈRES |
| Famille | `free:true` + ATELIER/SPECTACLE/CINÉMA/MARCHÉ/FESTIVAL/EXPOSITION/DANSE + mots-clés enfant |
| Foody | BRUNCH, APÉRO, SOIRÉE |
| Messes | CHANTS |
| Musique | CONCERT, CHANTS, MUSICAL, JAZZ LIVE, DJ SET, OPÉRA |
| Sport | FOOTBALL, BASKET, FORMULE 1, FORMULE E, SPORT, RALLYE, TENNIS |

> **`conf: true`** — champ optionnel qui fait apparaître un événement dans le filtre **Conférences** sans changer sa catégorie principale. À utiliser pour les événements ayant une dimension networking/conférence sans être `cat:"CONFÉRENCE"`. Exemples : Festival TV (id:45), Monaco Art Week (id:122).

### Jours (date field)
`Lun`, `Mar`, `Mer`, `Jeu`, `Ven`, `Sam`, `Dim`

### Mois (date field)
`jan`, `fév`, `mar`, `avr`, `mai`, `juin`, `juil`, `août`, `sep`, `oct`, `nov`, `déc`

---

## Règles importantes

1. **`link` et `phone` = le lieu, pas la source** : le lien et le téléphone doivent toujours pointer vers le lieu où se passe l'événement. Exemples :
   - Un concert à l'Église du Sacré-Cœur listé sur mairie.mc → `link:"https://saintmartin.diocese.mc"`, `phone:"+377 9330 7526"`
   - Un concert à la Cathédrale Saint-Nicolas → `link:"https://www.maitrisecathedrale.mc/fr/prochaines-dates"`, `phone:"+377 9999 1400"`
   - Un événement à l'Espace Léo Ferré → `link:"https://www.espaceleoferre.mc/"`, `phone:"+377 9310 1210"`
   - Un concert à la Salle Garnier (OPMC) → `link:"https://opmc.mc/en/concert/"`, `phone:"+377 9200 1370"`
   - La Mairie peut être la `source` de découverte, jamais le `link` final si un lieu spécifique existe.

2. **Tri chronologique** : les événements sont automatiquement triés à l'export (`_RAW.sort()`). Ne pas trier manuellement, mais insérer dans la bonne section de commentaire (`// ── MAI ───`).

3. **Filtre automatique** : `ALL_EVENTS` n'inclut que les événements d'aujourd'hui et futurs. Les événements passés disparaissent automatiquement à minuit.

4. **Événements 2027** : ajouter `year: 2027` dans l'objet. Pas de `year` pour 2026 (valeur par défaut).

5. **Ne pas dupliquer** : avant d'ajouter, vérifier que l'événement n'existe pas déjà (même titre, même date).

6. **ID unique** : toujours incrémenter depuis le dernier ID **manuel** dans le fichier. ⚠️ **NE JAMAIS se fier au chiffre écrit ici** (il était périmé le 4 août 2026 : il indiquait 4766 alors que 4773 était déjà pris → doublon d'id créé, qui aurait cassé les favoris). **Toujours le calculer :**
   ```bash
   grep -oE '\{id:4[0-9]{3},' src/data/events.js | grep -oE '[0-9]+' | sort -n | tail -1
   # et vérifier qu'aucun id n'est en double :
   grep -oE '\{id:[0-9]+,' src/data/events.js | sort | uniq -d
   ```
   **Dernier ID manuel utilisé : 4774** (indicatif seulement — vérifier avec la commande). Ne PAS repartir des gros ids générés (1000000+) : ce sont les récurrences auto (nightlife, cinéma). Rester dans la plage 4xxx pour les ajouts manuels/agent.

7. **VÉRIFIER LE JOUR DE LA SEMAINE** : le champ `date` doit commencer par le bon abrégé (Lun/Mar/Mer/Jeu/Ven/Sam/Dim). Toujours vérifier avec `new Date(year, mois, jour).getDay()` avant d'insérer. Les erreurs de jour sont invisibles à l'œil nu mais font échouer les filtres "Aujourd'hui" et "Week-end".

8. **Couverture mensuelle** : toutes les catégories récurrentes (APÉRO, BRUNCH, ATELIER, BIEN-ÊTRE, CONFÉRENCE) doivent avoir au moins un événement par mois sur la fenêtre de 12 mois glissante. Vérifier les trous à chaque mise à jour.

9. **Fenêtre cible** : maintenir des événements du jour jusqu'à 12 mois plus tard. Au-delà de cette fenêtre les événements disparaissent via le filtre automatique.

10. **Lien direct billetterie** : le `link` doit permettre à l'utilisateur d'acheter ou réserver en ≤ 2 clics. Éviter les pages d'accueil génériques quand un lien direct de programme ou billetterie existe. Préférer les URLs finales sans redirections. **Les événements gratuits affichent aussi leur `link`** (bouton "Plus d'infos →" au lieu de "Réserver →") — toujours renseigner le `link` même si `free: true`.

11. **`conf: true`** : ajouter ce champ aux événements avec une dimension networking/conférence dont la `cat` n'est pas `CONFÉRENCE` (ex: SALON, FESTIVAL, EXPOSITION). Cela les fait apparaître dans le filtre Conférences de l'app. Ne pas l'ajouter aux événements purement artistiques ou sportifs.

12. **🔴 PRINCIPOCKET SE REPREND EN ENTIER, SANS EXCEPTION** — demande explicite de Stéphanie, 11 août 2026 : *« je veux que tu recopies tout PrinciPocket sans exception »*.

    **La règle.** Tout événement listé sur `principocket.com` et se tenant à Monaco **doit** exister dans l'app. Pas « les principaux », pas « ceux qui semblent intéressants » : **tous**. Un seul manquant est un défaut, pas un arbitrage. Trois seules sorties légitimes :
    - il se tient **hors de Monaco** (règle 15) → écarté, motif tracé ;
    - **l'heure n'est pas publiée** et ce n'est pas un apéro/soirée (règle 18) → mis en attente dans le registre, jamais inventé ;
    - il est **déjà présent** dans l'app.

    **Pourquoi cette règle existe.** Stéphanie a testé trois événements au hasard (rentrée des catéchistes, Salon du Livre, conférence Pesquet) : un absent, deux introuvables. Son verdict : *« l'app ne va pas marcher si tu continues comme ça »*. Le défaut n'était pas la paresse, c'était la méthode — je comparais par **titre**, et un même événement écrit différemment passait pour absent ou pour présent selon l'humeur du libellé.

    **La méthode qui marche, et qu'il ne faut pas dégrader.** `scripts/import-principocket.mjs`, lancé deux fois par jour par le CI :
    - compare par **DATE + LIEU**, jamais par titre ;
    - lit la liste paginée **ET** les 12 pages mensuelles (la liste seule en rate) ;
    - crée **une fiche par jour** d'un événement sur plusieurs jours ;
    - reconnaît les fiches `ongoing` déjà en place (sinon 6 expositions ressortaient « manquantes » à chaque passage) ;
    - tient un **registre persistant** (`principocket-registre.json`) où chaque événement vu garde son état et son motif ;
    - **passe le CI au ROUGE** si un événement est écarté depuis plus de 3 jours sans traitement. C'est ce qui empêche l'oubli silencieux.

    **Ne jamais « nettoyer » ce registre pour faire passer le CI au vert.** Le rouge est le signal ; l'éteindre sans traiter l'événement revient à perdre l'événement.

    **PrinciPocket reste invisible pour l'utilisateur** : source interne de découverte uniquement. Le nom du site et ses liens ne doivent **jamais** apparaître dans l'app — `source` et `link` pointent toujours vers le lieu officiel (règle 16).

    **Et PrinciPocket ne suffit pas.** Il ne voit pas tout : les thèmes de soirée d'une quarantaine de lieux d'apéro ne sont annoncés que sur Instagram (Trumpet Nights au Sexy Tacos a été trouvé par Stéphanie, pas par le robot), et les studios bien-être passent par des réservations fermées. Reprendre PrinciPocket en entier est le **plancher**, pas le plafond : croiser aussi le programme officiel de la Mairie, les sites des lieux, et les comptes des établissements.

13. **Lieu précis obligatoire** : le champ `subtitle` doit toujours contenir le nom exact de la salle ou du lieu (pas seulement la ville). Exemples corrects :
    - `subtitle: "Salle Garnier · Monte-Carlo"` ✅
    - `subtitle: "Médiathèque Caroline · Monaco"` ✅
    - `subtitle: "Espace Léo Ferré · Fontvieille"` ✅
    - `subtitle: "Monaco"` ❌ (trop vague)
    - `subtitle: "Monte-Carlo"` ❌ (trop vague)
    Le format cible est `"Salle / Lieu · Quartier"`. Toujours renseigner le quartier dans `quarter` également.

14. **Téléphone obligatoire** : le champ `phone` doit toujours être renseigné quand un numéro de téléphone existe pour le lieu. Consulter la table des sources ci-dessus — elle contient les téléphones de tous les lieux récurrents. Ne jamais laisser `phone: ""` (champ vide) : soit renseigner le numéro, soit ne pas inclure le champ `phone` du tout.

15. **Portée géographique stricte : Monaco uniquement** : MonacOut ne référence que des événements ayant lieu **sur le territoire de la Principauté de Monaco**. Ne jamais créer une fiche pour un événement se déroulant à Nice, Menton, Cannes, Lugano, Paris ou ailleurs, même si l'organisateur est monégasque (ex : Monaco Legend Auctions Exclusive Timepieces → se tient à Lugano → à exclure). Vérifier systématiquement le lieu de l'événement, pas seulement le nom de l'organisateur.

16. **Interdiction des liens généralistes** : les sites agrégateurs ou d'agenda générique ne doivent **jamais** apparaître dans le champ `link`. Sont interdits comme `link` :
    - `visitmonaco.com` / `yourmonaco.mc` — interdits même pour les pages de lieu
    - `principocket.com` — interdit (source interne uniquement, règle 12)
    - `monte-carlo.mc` — interdit (portail SBM généraliste, même pour les pages "Théâtre des Variétés")
    - `culture.mc/en/what-s-on` ou toute page d'agenda de culture.mc — interdit
    - tout autre site d'office du tourisme ou d'agenda générique
    **Exception autorisée** : `mairie.mc` peut être utilisé comme `link` uniquement pour les événements en plein air ou dans des espaces publics qui n'ont pas de page de billetterie ou de lieu propre (feux d'artifice, fête nationale, yoga sur la plage, marchés…). Préférer les pages spécifiques quand elles existent : `/la-fete-de-la-musique`, `/les-soirees-feux-dartifice-au-quai-albert-1er`, `/le-village-de-noel`, `/la-fete-nationale`, `/journee-de-la-petite-enfance`, `/lespace-lamartine` (yoga/pilates). Pour les milongas/tango sur la Digue — aucune page spécifique n'existe sur mairie.mc, `mairie.mc/agenda` est le seul lien disponible.
    Ces sites ne servent sinon qu'à la découverte (`source`). Le `link` doit pointer vers **le site du lieu ou de la billetterie officielle**. Si aucun lien direct n'existe, ne pas mettre de `link` plutôt que de mettre un lien inutile.

17. **Vérification obligatoire des dates avant publication** : ne jamais inventer ou extrapoler une date. Avant d'ajouter un événement, **vérifier la date sur la source officielle** (site du lieu, billetterie, ou source indiquée dans la table des sources). En particulier :
    - Vérifier le **jour de la semaine** avec `new Date(année, mois-1, jour).getDay()` (règle 7)
    - Vérifier que **le lieu de l'événement est bien à Monaco** (règle 15) — un organisateur monégasque peut organiser un événement hors Monaco
    - **Calendrier scolaire Monaco** : pas de "vacances de Pentecôte" en Principauté. Le seul congé lié à Pentecôte est le **Lundi de Pentecôte** (jour férié unique). Les congés scolaires autour du GP sont le **break Grand Prix** (~4 jours, mercredi soir → lundi matin). Ne jamais créer d'ateliers enfants étiquetés "vacances de Pentecôte" sur plusieurs jours — les enfants sont en classe.
    - Vérifier que le **mois et l'année** correspondent bien à l'édition annoncée (ex : un salon annuel peut changer de date d'une année à l'autre — ex : Green Shift Festival 2026 était en **avril** au Yacht Club de Monaco, pas en octobre au Grimaldi Forum)
    - Si la date n'est pas encore publiée par l'organisateur, **ne pas créer l'événement** — attendre la confirmation officielle
    - Un événement avec une date incorrecte est pire qu'un événement absent : il trompe l'utilisateur

18. **Horaire des événements de soirée (apéro / nightlife)** : pour un événement de type APÉRO, SOIRÉE, JAZZ LIVE, DJ SET dont l'heure exacte n'est pas publiée par le lieu, ne pas bloquer l'ajout — le placer **en fin de journée sans heure précise** : `time: "En soirée"` (ou `"Soirée"`). La règle « ne pas inventer » s'applique à la **date/jour** (à vérifier absolument), pas à l'heure exacte d'un apéro. Ne jamais inventer une heure précise ; utiliser « En soirée » quand elle est inconnue.

---

## Récurrences générées (événements automatiques par lieu)

Ces lieux ont des événements récurrents générés jusqu'à mai 2027. Ne pas dupliquer en ajoutant des événements manuels pour les mêmes dates.

| Lieu | Récurrence | Jour | Catégorie |
|------|-----------|------|-----------|
| **Nobu Monte-Carlo** | Chaque dimanche | Dim | BRUNCH (rotation FOODY) |
| **Nobu Monte-Carlo** | Mensuel sam | Sam | SOIRÉE dîner (juil 2026→mai 2027) |
| **Woo Monaco** | Chaque lundi | Lun | BRUNCH (rotation FOODY) |
| **Sass Café** | Chaque mardi | Mar | APÉRO (rotation FOODY) |
| **Bar Américain** | Chaque mercredi | Mer | APÉRO (rotation FOODY) |
| **AMU Monte-Carlo** | Chaque jeudi | Jeu | APÉRO (rotation FOODY) |
| **La Note Bleue** | Chaque vendredi | Ven | APÉRO sunset (rotation FOODY) |
| **La Note Bleue** | Chaque samedi | Sam | BRUNCH (rotation FOODY) |
| **Panino Club** | Mensuel 3e ven | Ven | APÉRO (mai 2026→mai 2027) |
| **U Tapu** | Mensuel 3e ven | Ven | APÉRO (mai 2026→mai 2027) |
| **Trinity Monaco** | Mensuel dernier ven | Ven | APÉRO (mai 2026→mai 2027) |
| **Slammers** | Mensuel 2e jeu | Jeu | APÉRO (juin 2026→mai 2027) |
| **Ship & Castle** | Mensuel 1er jeu | Jeu | APÉRO pub night/quiz (juin 2026→mai 2027) |
| **Monaco Brewery** | Mensuel 2e sam | Sam | APÉRO craft beer (juin 2026→mai 2027) |
| **La Brasserie de Monaco** | Mensuel 1er sam | Sam | BRUNCH (juin 2026→mai 2027) |
| **Nikki Beach** | Mensuel sam | Sam | BRUNCH DJ (mai→sep 2026 + 2027) |
| **Jimmy'z** | Mensuel sam | Sam | SOIRÉE (mai 2026→mai 2027) |
| **Lilly's Club** | Mensuel 3e sam | Sam | SOIRÉE (mai 2026→mai 2027) |
| **Amber Lounge** | 3 galas hors GP | Sam | GALA (sep & nov 2026, avr 2027) |
| **Equivoque Rooftop** | Bi-mensuel ven | Ven | APÉRO + DJ SET (mai→oct 2026 + 2027) |
| **Sunset Monaco** | Mensuel sam | Sam | DJ SET (juil→sep 2026 + 2027) |
| **Blue Gin** | Mensuel jeu ou sam | Jeu/Sam | APÉRO (mai 2026→mai 2027) |
| **Pavyllon** (Hôtel Hermitage) | Chaque dimanche | Dim | BRUNCH Yannick Alléno (~145 €) |
| **Las Brisas** (Monte-Carlo Bay) | Chaque dimanche, **été** (mai→sep) | Dim | BRUNCH buffet vue mer (~110-125 €) |
| **Marlow** (Mareterra) | Chaque **samedi** | Sam | BRUNCH so British (~55 €) |
| **Mada One** (One Monte-Carlo) | Chaque dimanche | Dim | BRUNCH gourmand |
| **Le Petit Café Robuchon** (Mareterra) | Chaque dimanche | Dim | BRUNCH + champagne |
| **Smakelijk!** (Le Méridien) | Chaque dimanche | Dim | BRUNCH belge (~85 €) |
| **Café de Paris** (Place du Casino) | Chaque dimanche | Dim | BRUNCH brasserie |
| **Gran Caffè** (rue Grimaldi) | Chaque dimanche | Dim | BRUNCH italien |
| **Caffè Milano** (Quai Albert 1er) | Chaque dimanche | Dim | BRUNCH italien |
| **La Rascasse** (happy hour) | **Mar→Ven** + **Sam** | Mar-Ven, Sam | APÉRO HH **17h30-22h** en semaine, **19h-22h le samedi** (corrigé le 11 oct 2026 — c'était « lun→ven 17h30-20h », faux sur les deux bouts, et le samedi manquait) |
| **Sexy Tacos** (Larvotto) | **Lun→Ven** | Lun-Ven | APÉRO HH 15h30-18h30 |
| **COYA Monte-Carlo** | Chaque jeudi, **été** (avr→oct) | Jeu | APÉRO pisco bar / Clásico |
| **Gustave** (Hôtel Hermitage) | Chaque jeudi | Jeu | APÉRO chic (pas de HH à jour fixe) |
| **Norma** (Marché Condamine) | **Mar→Sam** | Mar-Sam | APÉRO afterwork 17h-20h |
| **Buddha-Bar** (Place du Casino) | Chaque samedi | Sam | APÉRO cocktails signatures |

---

## Workflow de mise à jour

```bash
# 1. Vérifier les sources officielles et ajouter dans src/data/events.js
# 2. Builder
npm run build

# 3. Committer et pousser (Vercel redéploie automatiquement)
git add src/data/events.js
git commit -m "chore: mise à jour événements $(date +%Y-%m-%d)"
git push origin main
```

---

## Architecture du projet

### Stack technique
- **React 19 + Vite 8** — SPA, pas de routing côté serveur
- **PWA** — manifest.json + sw.js (Service Worker offline)
- **Styles inline uniquement** — pas de CSS modules, pas de Tailwind
- **Déploiement** — Vercel, auto-deploy sur `git push origin main`
- **Repo GitHub** — https://github.com/jetayre/MonacOut (branche `main`)
- **Analytics** — PostHog (EU) initialisé dans `main.jsx` — dashboard : eu.posthog.com
- **Error tracking** — Sentry (EU) initialisé dans `main.jsx` — dashboard : sentry.io

### Arborescence

```
monacout/
├── src/
│   ├── main.jsx                   ← point d'entrée React + init PostHog + init Sentry
│   ├── App.jsx                    ← state global (tab, favorites, lang, homeFilter, catFilters, showMenu, selectedEvent, showAdmin)
│   ├── i18n.js                    ← traductions FR/EN (objet T[lang]) — tagline: "Monaco Secret", nav: "MC Events" / "My Agenda"
│   ├── App.css / index.css        ← styles globaux minimaux
│   ├── data/
│   │   └── events.js              ← SOURCE DE VÉRITÉ : tableau _RAW + export ALL_EVENTS
│   └── components/
│       ├── Shell.jsx              ← frame iPhone 393×852, conteneur scroll, panneau menu (slide droite), popup événement, overlay sombre
│       ├── EventCard.jsx          ← carte événement (cadre double or/bleu, date + heure, RÉSERVER/BOOK, "Ajouter au calendrier"/"Add to calendar", favori)
│       ├── MonacOutLogo.jsx       ← logo nautique : grand M Playfair Display navy + MONAC'OUT Josefin Sans, cadre double or/navy
│       ├── CalendarPicker.jsx     ← sélecteur de date pour filtre agenda
│       ├── SectionTitle.jsx       ← titre de section
│       └── screens/
│           ├── HomeScreen.jsx     ← filtre temps + quartier + catégories + liste événements
│           ├── FavoritesScreen.jsx← agenda des favoris
│           ├── AdminScreen.jsx    ← overlay admin (5 taps logo, jamais routé)
│           ├── DetailScreen.jsx   ← (non actif — jamais importé dans App.jsx)
│           ├── AgendaScreen.jsx   ← (non actif)
│           ├── MapScreen.jsx      ← (non actif)
│           └── ProfileScreen.jsx  ← (non actif)
├── public/
│   ├── manifest.json              ← PWA manifest
│   ├── sw.js                      ← Service Worker (offline)
│   ├── favicon.svg
│   ├── venues.html                ← liste publique des lieux avec liens
│   └── venues.csv
├── auto-events.mjs                ← scraper Playwright (GitHub Actions)
├── verify-events.mjs              ← vérification qualité (rapport)
├── autofix-events.mjs             ← correction automatique jours de semaine + fêtes mobiles
├── cleanup-events.mjs             ← suppression événements > 30j passés
├── cross-check-dates.mjs          ← vérification croisée dates vs PrinciPocket (source interne)
├── send-alert-email.mjs           ← alerte email via Resend API
├── scrape-events.mjs              ← outil de scraping manuel
├── generate-icons.mjs             ← génération icônes PWA (Playwright → PNG)
└── .github/workflows/
    ├── auto-events.yml            ← scraping automatique (8h + 14h Monaco)
    ├── daily-check.yml            ← nettoyage + vérif + alerte (6h + 18h Monaco)
    └── weekly-scan.yml            ← scan complet (lundi 7h Monaco)
```

### State principal (App.jsx)

| State | Type | Rôle |
|-------|------|------|
| `tab` | `"events"` \| `"agenda"` | onglet actif |
| `favorites` | `number[]` | IDs favoris (localStorage) |
| `lang` | `"fr"` \| `"en"` | langue — switché par les boutons fr/en sous le hamburger dans HomeScreen |
| `homeFilter` | `"all"` \| `"today"` \| `"week"` \| `"weekend"` \| `"calendar"` | filtre temps |
| `catFilters` | `string[]` | filtres catégories actifs (multi-sélection via menu panneau) |
| `showMenu` | `boolean` | panneau menu latéral ouvert/fermé |
| `selectedEvent` | `object \| null` | événement sélectionné → affiche la popup dans Shell |
| `showAdmin` | `boolean` | overlay admin (5 taps sur le logo) |

### Logique de filtres (HomeScreen.jsx)

`filterByTime` → `today` / `week` (7 jours) / `weekend` / `calendar` (date range CalendarPicker)

`filterByCats` (multi-sélection, `catFilters[]`) :
| Bouton menu | Cas filterByCats | Logique |
|------------|----------------|---------|
| Ateliers | `"ateliers"` | ATELIER, DANSE |
| Bien-être | `"bienetre"` | BIEN-ÊTRE |
| Cinéma | `"cinema"` | CINÉMA |
| **Conférences** | `"conference"` | **`cat === "CONFÉRENCE"` OU `cat === "SALON"` OU `conf === true`** |
| Culture | `"culture"` | MUSICAL, THÉÂTRE, CHANTS, EXPOSITION, OPÉRA, FESTIVAL, GALA, FÊTE NATIONALE, MARCHÉ, SALON, SPECTACLE, CINÉMA |
| Enchères | `"encheres"` | ENCHÈRES |
| Famille | `"famille"` | `free:true` + ATELIER/SPECTACLE/CINÉMA/MARCHÉ/FESTIVAL/EXPOSITION/DANSE + regex enfant |
| Foody | `"foody"` | BRUNCH, APÉRO, SOIRÉE |
| Messes | `"messe"` | CHANTS |
| Musique | `"music"` | CONCERT, CHANTS, MUSICAL, JAZZ LIVE, DJ SET, OPÉRA |
| Sport | `"sport"` | FOOTBALL, BASKET, FORMULE 1, FORMULE E, SPORT, RALLYE, TENNIS |

Filtre quartier dans `HomeScreen` (barre secondaire, disparaît au scroll) :
- `quarterFilter` : Monte-Carlo / Monaco-Ville / Fontvieille / La Condamine / Larvotto
- ~~`freeOnly`~~ : **supprimé** — le bouton Gratuit a été retiré de l'interface

### Shell.jsx — comportement UI

- **Catégories (Ateliers → Sport)** : checkboxes dans le panneau menu latéral (pas de barre séparée). Multi-sélection, état `catFilters[]` géré dans App.jsx. Bouton "Tout effacer" affiché si au moins un filtre actif.
- **Popup événement** : s'affiche quand `selectedEvent` est non-null, centré dans la frame iPhone.

### HomeScreen.jsx — comportement UI

| Barre | Comportement au scroll |
|-------|----------------------|
| Logo (rayures + hamburger + fr/en + cœur) | **Toujours fixe** — ne disparaît jamais |
| Aujourd'hui / Semaine / Week-end / Agenda | **Disparaît** en scrollant vers le bas, réapparaît en remontant |
| Quartiers | **Disparaît** en scrollant vers le bas, réapparaît en remontant |

- **Scroll detection** : `useEffect` sur `document.getElementById("main-scroll")`, état `filtersVisible`, seuil ±6px sur `lastY`.
- **Scroll reset** : `main-scroll.scrollTop = 0` à chaque changement d'onglet, filtre temps, filtre catégorie ou quartier (dans `App.jsx` et `HomeScreen.jsx`).
- **Filtres temps** : `TIME_FILTERS` = today, week, weekend, calendar. Clic sur filtre actif → revient à "all".
- **Quartiers** : boutons plus petits (font 9px, padding 3px 8px), Monte-Carlo / Monaco-Ville / Fontvieille / La Condamine / Larvotto.
- **Gratuit** : bouton supprimé de l'interface (le champ `free: true` reste dans les données).
- **Boutons filtres inactifs** : fond blanc `#FFFFFF`, bordure `rgba(15,29,58,0.2)`.
- **Bouton billetterie** : "RÉSERVER" (payant FR) / "PLUS D'INFOS" (gratuit FR) / "BOOK" / "MORE INFO" (EN).

### Shell.jsx — navigation

- **Pas de nav bar en bas** : navigation gérée via panneau coulissant (menu hamburger) + cœur favoris.
- **Panneau menu** : slide depuis la droite (width 250px, `zIndex: 1001`), lien Mon Agenda + checkboxes catégories + "Tout effacer". **FR/EN absent du menu** — switché sous le hamburger dans HomeScreen.
- **Overlay sombre** `rgba(0,0,0,0.4)` quand menu ouvert, fermeture au clic overlay.
- **Popup événement** : centré dans la frame, cadre extérieur `1.5px solid #C9A96E` (or) + intérieur `1.5px solid #9FC3DC` (bleu nautique). Contient : catégorie, titre, description, ❤️, lien/téléphone, "Ajouter au calendrier"/"Add to calendar".
- **Couleurs Shell** : `GOLD = "#C4A241"` (icônes/catégories) · `GOLD_FRAME = "#C9A96E"` (cadres popup) · `BLUE = "#9FC3DC"` (popup intérieur, rayures).

### MonacOutLogo.jsx — design (style nautique Monaco, validé 2026-05-21)

Logo cadre double bicolore sur fond blanc :
- Cadre extérieur : `2px solid #C9A96E` (or)
- Cadre intérieur : `2px solid #0F1D3A` (navy)
- **Grand M** : Playfair Display Bold, 72px, navy `#0F1D3A`, lettre signature
- **MONAC'** : Josefin Sans 400, 13px, navy, letterSpacing 7, uppercase
- **OUT** : Josefin Sans 600, 13px, or `#C9A96E`, letterSpacing 4, uppercase

### HomeScreen.jsx — header logo (style rayures nautiques)

Fond rayures diagonales nautiques (`STRIPE_BG`) : `repeating-linear-gradient(-45deg, #9FC3DC 0px, #9FC3DC 40px, #FFFFFF 40px, #FFFFFF 80px)`.
Layout horizontal : **bloc gauche** (hamburger + switcher fr/en en dessous) + **MonacOutLogo width=220** (centré) + **cœur favoris** (droite).
- **Switcher fr/en** : sous le hamburger, Josefin Sans 9px, soulignement or `#C9A96E` sur la langue active, couleur navy actif / gris inactif.
- Header sticky (`zIndex: 999`) — toujours visible, ne disparaît pas au scroll.

---

## Pipelines automatiques

### GitHub Actions (3 workflows)

**1. `auto-events.yml` — Scraping Playwright**
- Déclenche : **8h Monaco** (0 6 UTC) + **14h Monaco** (0 12 UTC) + manuel
- Script : `auto-events.mjs`
- Ce qu'il fait : visite les sources officielles avec Playwright/Chromium, génère des objets événements, insère dans `src/data/events.js`, `npm run build`, `git commit`, `git push`
- Rapport : `auto-events-report.txt`
- Runner : GitHub Actions (ubuntu-latest, Node 20)

> **Principocket** (`principocket.com`) est une source interne de découverte uniquement. Les liens et le nom du site ne sont **jamais** surfacés dans l'app — les événements trouvés via principocket affichent le lieu officiel comme `source` et `link`.

**2. `daily-check.yml` — Nettoyage & Vérification**
- Déclenche : **6h Monaco** (0 4 UTC) + **18h Monaco** (0 16 UTC) + manuel
- Séquence :
  1. `cleanup-events.mjs` — supprime événements > 30j passés
  2. `cross-check-dates.mjs` — vérifie les dates vs PrinciPocket (130+ events, pagination) — `continue-on-error: true`
  3. `autofix-events.mjs` — corrige jours de semaine + fêtes mobiles (Pâques, Pentecôte, Ascension)
  4. `verify-events.mjs` — génère rapport qualité (`verify-events-report.txt`)
  5. `send-alert-email.mjs` — envoie un email si `verify-events` échoue (via secret `RESEND_API_KEY`)
  6. Si `src/data/events.js` modifié → build + commit + push
- Runner : GitHub Actions (ubuntu-latest, Node 20)

**3. `weekly-scan.yml` — Scan hebdomadaire**
- Déclenche : **lundi 7h Monaco** (0 5 UTC) + manuel
- Script : `scripts/weekly-scan.mjs`
- Pas de permissions `write`, pas de push

### Crontab local (machine Stéphanie)

```
0 6  * * *  /usr/local/bin/node /Users/stephanieayre/monacout/verify-events.mjs >> verify-events.log 2>&1
0 18 * * *  /usr/local/bin/node /Users/stephanieayre/monacout/verify-events.mjs >> verify-events.log 2>&1
```

### Secret GitHub requis

`RESEND_API_KEY` — clé API Resend pour les alertes email. À configurer dans Settings > Secrets > Actions du repo GitHub.

---

## Monitoring & Observabilité

### PostHog — Analytics utilisateur
- **Dashboard** : https://eu.posthog.com
- **Projet** : MonacOut
- **Ce qui est tracké automatiquement** : pages vues, clics, sessions, pays, appareil
- **Initialisation** : `src/main.jsx` — clé `phc_qfThmficvfkSEgsMLbKiJcgiHRYyAJ5GU2i8pavYYzNU`
- **Serveur** : EU (`eu.i.posthog.com`)

### Sentry — Error tracking
- **Dashboard** : https://sentry.io → projet MonacOut
- **Ce qui est tracké** : toutes les erreurs JS runtime, stack traces, navigateur/OS
- **Initialisation** : `src/main.jsx` — DSN `https://ad492b22...ingest.de.sentry.io/4511417016516688`
- **Serveur** : EU (`.ingest.de.sentry.io`)
- **Taux de capture** : 100% (`tracesSampleRate: 1.0`)

### Vercel — Déploiement continu
- Chaque `git push origin main` déclenche automatiquement un déploiement production
- URL production : https://monacout.vercel.app
- Logs de build : dashboard Vercel → projet monacout → Deployments

---

## Workflow de mise à jour manuelle

```bash
# 1. Modifier src/data/events.js
# 2. Builder et vérifier
npm run build

# 3. Committer et pousser (Vercel redéploie automatiquement)
git add src/data/events.js
git commit -m "chore: mise à jour événements $(date +%Y-%m-%d)"
git push origin main
```

### Vérification manuelle

```bash
node verify-events.mjs          # rapport qualité → verify-events-report.txt
node cleanup-events.mjs         # supprime événements passés
node autofix-events.mjs         # corrige jours de semaine
```

## 24 oct 2026 — un lieu qui disparaît ne déclenche aucune alerte

**Règle 27 — un script à usage unique ne tient pas un lieu récurrent.**
`add-foody-recurrences.mjs` et `add-cantinetta.mjs` semaient N semaines de
fiches pour La Note Bleue et la Cantinetta Antinori. Ils ne sont pas branchés
dans `daily-check.yml`. Les semaines ont expiré, le nettoyage de nuit a emporté
les fiches, et **plus rien ne les a remplacées**. Les deux lieux étaient absents
de l'app depuis des semaines sans qu'un seul contrôle s'en plaigne : tous nos
détecteurs cherchent des fiches FAUSSES, aucun ne cherche une fiche MANQUANTE.
C'est la même famille que « un script qui retire sans pouvoir reconstruire ne
doit pas écrire ». Un lieu qui revient chaque semaine vit dans
`restore-nightlife-monthly.mjs`, le registre régénéré chaque nuit, et nulle part
ailleurs. Un script à usage unique qui a fait son travail se neutralise, avec la
raison écrite dedans.

**Règle 28 — le brunch ferme la matinée, il n'ouvre pas l'après-midi.**
`momentDuJour` rangeait une fiche de 12h00 dans « Après-midi », donc le brunch
s'affichait au milieu des apéros de 16h. Une fiche `cat:"BRUNCH"` qui part avant
14h appartient à « Matin », où le tri par heure la place en dernier — juste avant
l'après-midi. L'heure affichée ne change pas, c'est la SECTION qui change.

**Ce que la vérification de ces trois lieux a donné.** Aucun des trois ne fait de
brunch — ni la Cantinetta (petit-déj 7h–11h), ni La Note Bleue (petit-déj dès
9h), ni La Rose des Vents (Le Caffè 8h30–19h). On annonçait pourtant un « brunch
du samedi » à La Note Bleue dans DEUX scripts, et un « sunset apéro du vendredi
19h00 — 22h00 » dont le jour et l'horaire étaient inventés de bout en bout. Son
téléphone était faux aussi (`+377 93 500 502`, pas `+377 9315 2265`). Avant
d'ajouter un rendez-vous à un lieu, lire ce que SON site annonce, et si l'heure
n'y est pas, écrire « En soirée » (règle 18).

## 26 oct 2026 — « Réserver une place », et ce qu'on ne réserve jamais

**Règle 29 — on n'écrit « confirmé » que si quelqu'un a confirmé.**
Monac'Out ne réserve pas à la place des gens : on les emmène sur la VRAIE
réservation du lieu, affichée dans une vue à l'intérieur de l'app. La vue porte
toujours la phrase « La réservation est faite par le système du lieu. Monac'Out
ne réserve pas à votre place. » Un email envoyé à un restaurant est une
**demande**, jamais une réservation — et tant qu'aucun lieu n'a donné son accord
pour recevoir nos demandes, on n'en envoie pas.

**Règle 30 — pas de bouton sans page vérifiée cadrable.**
Une page qui refuse le cadre (`X-Frame-Options`, `frame-ancestors`) reste
**blanche sans lever d'erreur** : l'app ne peut pas le détecter. Le champ `resa`
n'est donc écrit que pour une page testée — adresse finale après redirection,
nom du lieu présent dedans, en-têtes vérifiés. Pas de champ → pas de bouton, et
le téléphone reste là. `grimaldiforum.com` refuse (SAMEORIGIN) ; sa billetterie
`montecarloticket.com` accepte. Hôtes autorisés à ce jour :
`montecarloticket.com`, `www.sevenrooms.com`, `bookings.zenchef.com`,
`www.cinemas2monaco.com`.

**Règle 31 — un lien de billet se rapproche par le TITRE *et* LA DATE.**
Par le titre seul, « CONCERT FAMILLE HARRY POTTER EN MUSIQUE » se collait sur
« HARRY POTTER ET LA SORCELLERIE ». Un lien qui vend le **mauvais billet** est
pire que pas de lien : la personne paie, se déplace, et c'est l'app qu'elle
accuse. `billetterie-monaco.mjs` exige la concordance de date : 61 liens posés,
33 refusés. Et il **ne redate rien** — leur page de liste n'annonce qu'une
séance par spectacle, et le TPG joue lundi ET mardi (voir règle « un script ne
redate pas »).

**⚠️ `\w` ne parle pas français.** `/\w{3,5}/` ne reconnaît ni le « é » de
« déc. » ni le « û » de « août » : en JavaScript `\w` vaut `[A-Za-z0-9_]`.
19 spectacles sur 80 étaient écartés **en silence** alors que leur date était
bien écrite. Dans tout motif qui lit une date ou un mois français, déplier les
accents d'abord (`normalize("NFD")`) ou écrire `[^\s.]`. Même famille que
l'apostrophe typographique : un faux négatif muet.

**Ce que la billetterie commune a révélé.** `montecarloticket.com` sert **six
institutions** — Ballets de Monte-Carlo, Opéra de Monte-Carlo, Grimaldi Forum,
Orchestre Philharmonique, Printemps des Arts, Théâtre Princesse Grace. Une seule
intégration couvre toute la scène monégasque, et le lien `EventId=N` fonctionne
**sans le jeton `request=`**, donc il ne périme pas. Côté restaurants, deux
systèmes dominent : **SevenRooms** et **Zenchef**.

**⚠️ Un plugin natif n'est pas livrable en OTA.** `@capacitor/browser` ouvrirait
un vrai SFSafariViewController, mais il n'est pas installé et l'ajouter exige une
**build App Store**. La vue est donc un cadre dans l'app. Et `target="_blank"`
reste exclu : écran noir iPhone (7 août 2026).

## 26 oct 2026 — « Réserver » partout, et six pièges qui m'ont eue

Journée des boutons de réservation : **0 → 1 032**, sur 94 % des fiches. Mais ce
qui mérite d'être noté, ce sont les erreurs, parce qu'elles reviendront.

### Les six pièges, dans l'ordre où ils m'ont eue

**1. `www.sevenrooms.com` n'est pas `eu.sevenrooms.com`.** Testés sur `www`, les
37 identifiants SBM répondaient 404 et j'ai conclu qu'aucun n'existait — donc
« les établissements SBM n'ont pas de formulaire ». Faux : sur `eu.`, **31 sur
37** répondent. Blue Gin, Amazónico, La Rascasse, Pavyllon, Café de Paris, COYA,
Gustave, Buddha-Bar en dépendaient.

**2. L'adresse courte est une étape de redirection qui REFUSE le cadre.**
`eu.sevenrooms.com/reservations/lebaramericain` répond 200 **avec
`X-Frame-Options: DENY`** ; l'adresse d'arrivée
`/explore/…/reservations/create/search` l'accepte. Écrire la courte aurait donné
une page blanche. **Toujours enregistrer `r.url` après redirection, jamais
l'adresse de départ.**

**3. Un widget de pied de page se colle à tout le site.** Le lien SevenRooms lu
sur n'importe quelle page de `montecarlosbm.com` est celui de **Marlow**.
Réserver au COYA aurait réservé chez Marlow. La seule règle qui tienne : **le nom
du lieu doit être dans l'adresse finale**. Elle a aussi rejeté Smakelijk (dont le
site propose « cafelacostemcmmd ») et Amici Miei (TheFork répond 403).

**4. `\w` ne parle pas français.** `/\w{3,5}/` ne reconnaît ni le « é » de
« déc. » ni le « û » de « août » : en JavaScript `\w` vaut `[A-Za-z0-9_]`.
**19 spectacles sur 80** étaient écartés en silence. Déplier les accents
(`normalize("NFD")`) avant de lire un mois français.

**5. Mars s'écrit « mar », pas « mars ».** Le tableau `MOIS` de l'app est
`["jan","fév","mar",…]`. Écrit « mars », `gen-events-json` **écarte la fiche** —
silencieusement, mais à raison. Deux concerts manquaient.

**6. Un lieu qui a son propre script échappe au registre.** Les 70 fiches jazz
sans bouton étaient **toutes le Bar Américain** : `bar-americain.mjs` ne lit pas
`presentations-validees.json`. Même famille que [le lieu disparu en silence].
Et la fiche **petit-déj est écrite à la main** dans `events.js`, donc elle ne
recevait aucun lien non plus.

### Règle 32 — un seul bouton, et le mot dit ce qu'il fait

`actionDeReservation()` (`src/lib/reservation.js`) rend toujours un bouton
« Réserver », qui fait le mieux disponible :
1. un **vrai formulaire** → « Réserver une table / une place » (barre rouge pleine) ;
2. sinon **le site du lieu**, s'il accepte le cadre → « Réserver » (barre sobre) ;
3. sinon **le téléphone** → « Réserver par téléphone ».

⚠️ **Le téléphone n'est pas un pis-aller** : pour la moitié des lieux de Monaco
c'est *le* moyen de réserver, et le seul qui marche à coup sûr. ⚠️ Et on ne dit
« une table » que quand il y a un formulaire : un bouton qui ouvre une page
d'accueil en promettant une table **ment**.

### Règle 33 — on ne sort jamais de l'app

`DetailScreen` portait encore un `<a target="_blank">` vers le site du lieu : le
dernier encore actif sur une fiche. Tout passe désormais par `VueReservation`,
un cadre à l'intérieur de l'app, avec une croix et la phrase « La réservation
est faite par le système du lieu. Monac'Out ne réserve pas à votre place. »

### Ce qui a été réparé côté données

- **SPECTACLE n'est plus une poubelle** : 116 → 32 fiches. `corrige-categories.mjs`
  reclasse **par le lieu** (un titre ment, un lieu beaucoup moins) : la Maison du
  Numérique ne fait que des ateliers, la Salle Gaston Médecin que du basket.
  ⚠️ L'essai à blanc a rattrapé mes propres règles — « CINE FAMILLE LE PETIT
  PRINCE » partait en atelier. **Toujours lire la sortie avant d'écrire.**
- **🏀 Le basket n'était pas absent, il était caché** en SPECTACLE.
- **⚽ Une fiche de foot fantôme** (712) annonçait un match le 19 déc sans
  adversaire ; le calendrier officiel n'en annonce aucun ce jour-là. Le vrai
  dernier match de 2026 est le 17 déc, Conference League.
- **🏐 Le volley n'est pas un trou** : ses matchs « à domicile » se jouent au
  Stade des Moneghetti, à **Beausoleil, en France**. Règle 15. Ne pas les ajouter.
- **6 spectacles manquants** ajoutés, relevés sur montecarloticket.com.

### Où il n'y a pas de bouton, et pourquoi

- **Football** : `billetterie.asmonaco.com` répond `SAMEORIGIN` et le club gère
  sa billetterie sans prestataire. Pas de contournement honnête.
- **Grimaldi Forum** : son site refuse le cadre, mais ses spectacles passent par
  `montecarloticket.com`, qui l'accepte.
- **Basket** : `basket-monaco.mjs` surveille 12 mois au navigateur. Le 26 oct, le
  calendrier du club était **vide**, sa billetterie disait « aucun évènement » et
  l'EuroLeague ne rendait rien. Le script ajoutera dès publication.

### Règle 34 — un OTA met une à deux semaines à se répandre

Mesuré : **98 appareils sur 19 versions d'interface**, 48 % sur des versions de
la mi-octobre, un seul sur la dernière. Ce n'était pas une panne : l'application
se faisait au prochain démarrage à froid, et l'app se consulte 1 à 2 fois par
semaine. Depuis la v0.0.146, on applique **immédiatement dans les six premières
secondes** du lancement, et seulement là — recharger pendant une lecture ferait
sauter l'écran. ⚠️ **Conséquence pratique : privilégier toujours les données à
l'interface.** Les données sont lues en direct et arrivent chez tout le monde le
jour même, y compris chez les 43 % qui passent par le site.
