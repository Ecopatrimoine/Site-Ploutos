# S2 — Confrontation avant les dix pages (reconnaissance du 08/12/2026)

Prompt du lot : `PROMPT_SITE_S2_PAGES_FONCTION_SERVICE_08dec2026.md`. Aucune page n'est écrite.

Abréviations des sources : **A** accueil (`index.html`), **T** page Téléchargement, **L** `llms.txt`, **C** article 1 des CGU, **P** titres de pages du PDF d'exemple, **D** le prompt.

## 1. Branche et commit

- `refonte-site` et `origin/main` sont tous deux à `8ae42ff` : la condition de départ est remplie.
- La branche locale `main` (`4dc38cb`) et `origin/refonte-site` (`88db6c0`) sont en retard : les mises en ligne se font par `refonte-site:main`. Sans effet sur le lot.
- Le texte en ligne est celui du dépôt. Netlify ne change que deux choses dans le HTML servi : `/inscription.html` devient `/inscription`, et les attributs du formulaire de contact sont retirés. `llms.txt` et `sitemap.xml` sont identiques.
- Un fichier non suivi, `video/ploutos-v3-bilan-1920.webp`, laissé tel quel.
- **Source 4 absente** : `FICHE_COMPARATEURS_PLOUTOS_11nov2026.md` n'est pas dans le dépôt.

## 2. Comment `/cgu` est servi, et ce que les dix pages demandent

- Netlify sert `x.html` à l'adresse `/x`, sans aucune règle dans le dépôt. Constaté en ligne : `/cgu` 200, `/cgu.html` 200, `/cgu/` 301 vers `/cgu`, `/tarifs` 404 aujourd'hui.
- Les dix pages demandent dix fichiers à la racine ; aucun de ces noms n'est pris. Canoniques et liens internes s'écrivent sans `.html`.
- `_headers`, `_redirects`, `netlify.toml` : rien à changer.
- `sw.js` essaie le réseau d'abord : les pages nouvelles n'ont pas besoin d'y être préchargées. Non touché.
- Recette locale : `docs/maquettes/serveur_local.mjs` résout déjà `/x`, mais ne déclare pas le type `.pdf` (le PDF d'exemple se téléchargerait au lieu de s'afficher). J'ajouterai les types `.pdf`, `.webp` et `.mp4`.

## 3. La coque Téléchargement : ce qui se réutilise, ce qui manque

Coque : barre `header.nav` (liens `/#…` et menu), tête encre `.hero.dlp` (`.eb`, `h1`, `.lead`, `.trust`), corps `section` et `.wrap`, pied `.pied-site`.

Blocs existants pour le corps : `h2.t` et `p.lead` (titres), `.puces` (listes), `.etapes` (la pile en quatre étapes), `.pl`, `.licences`, `.price-tax-note`, `.demo` (tarifs), `.obj` avec `details` et `.faq-a` (questions), `.avert` (réserve), `.qdn` et `.bq` (notes de version), `.editeur` (à propos), `.acts` et `.btn.g` (rangée de liens), `.fin` (appel à l'essai).

Il manque deux classes :
- `.lecture` : une colonne de lecture pour la prose (`.wrap` fait 1 240 px) ;
- `.pied-groupes` : les deux groupes du pied.

Le pied existe sous trois formes (`ploutos-site.css` pour l'accueil et Téléchargement, `ploutos-doc.css` pour les pages juridiques, `ploutos-carte.css` pour l'inscription) : la liste s'habille dans les trois feuilles. Les pages `404` et `merci`, hors liste, gardent leur pied. Groupes retenus : « Le logiciel » = les sept pages de fonction ; « Ploutos » = tarifs, nouveautés, à propos.

Scripts : les pages nouvelles reprennent `ploutos-site.js` et la mesure d'audience déjà présents sur Téléchargement, rien d'autre. Pas d'animation d'apparition sur ces pages.

## 4. Captures

- `video/ploutos-v3-bilan-1280.webp` (1280 × 720, 38 Ko) : image du film montrant trois cartes du bilan (patrimoine, succession, impôt). Pour **`/bilan-patrimonial`** seulement. Elle porte la phrase du film « Ploutos lui donne une forme. », et sert déjà d'affiche à la vidéo de l'accueil.
- `video/ploutos-v3-debut-1280.webp` (ouverture du film) et `og-image.png` (image de partage) : aucun écran.
- `docs/maquettes/captures/` : des captures du site, pas du logiciel.
- Les onze captures de l'ancienne interface ont été retirées (S4) : elles ne reviennent pas.

**Pages de fonction sans capture** : `/logiciel-cgp`, `/succession-assurance-vie`, `/prevoyance`, `/scenarios`, `/documents-reglementaires`, `/calculs-rapides`.

L'accueil contient cinq écrans redessinés en HTML (collecte, bilan, hypothèses, souscription, prévoyance). Ce ne sont pas des captures : sans consigne contraire, je ne les reprends pas. Leurs chiffres (par exemple 86 400 € devenant 31 200 € de droits) sont des chiffres d'illustration : je ne les cite pas en exemple dans le texte.

## 5. Page par page : faits trouvés et faits manquants

### `/logiciel-cgp`
- Les quatre phases : collecte (dix chapitres, saisie sans quitter l'écran), bilan (vue d'ensemble puis un chapitre par écran), hypothèses (un scénario est une copie du dossier), souscription (information, recueil, conseil, proposition) — A.
- Pour qui : la phrase des cibles — A, L.
- Ce que Ploutos ne fait pas : les trois phrases — D.
- Données et appareils : appareil d'abord, 72 h hors ligne, cloud chiffré en Irlande, Windows, web, iPad, tablette Android, pas le téléphone — A, T, L.
- Prix : les deux offres et la mention de franchise — A.
- Faits manquants : aucun. Longueur tenable.

### `/bilan-patrimonial`
- Collecte : dix chapitres (premier contact et information, données familiales, travail, revenus, immobilier, placements, crédits, prévoyance et contrats, professionnel, volontés et transmissions) — A.
- Ce que le bilan chiffre : patrimoine et endettement, revenus et fiscalité, IFI, prévoyance personnelle et collective, succession et assurance-vie, projection — A, L, P.
- Document de conseil : suit l'écran (bilan, notes, scénarios, textes appliqués) ; PDF d'exemple de 17 pages — A, P.
- Couleurs : cinq rôles, logo et signature, quatre exemples, couleur trop claire refusée — A.
- Faits manquants : aucun indispensable. L'horizon et les hypothèses de la projection ne sont pas dans les sources : j'écris « une projection ». Longueur tenable.

### `/succession-assurance-vie`
- Net reçu par personne, droits — A, D, P (« Si Marc décédait aujourd'hui », « Succession, le détail »).
- Assurance-vie réunie à la succession ; donations passées comprises — A, D.
- Avant et après un scénario : aujourd'hui, avec le scénario, l'écart — A.
- D'où viennent les règles : texte de loi sous les fiches fiscales, veille chaque nuit, rien de modifié seul — A.
- Faits manquants : les règles de l'assurance-vie traitées (articles 990 I et 757 B, clause démembrée), la façon dont les donations passées sont comptées. Non écrits sans votre accord. Longueur juste.

### `/prevoyance`
- Régimes obligatoires : salariés, fonctionnaires, indépendants, professions libérales, exploitants agricoles — A.
- Conventions collectives : minima retenus à défaut de contrat saisi — A.
- Prévoyance collective d'entreprise : ce que la branche impose comparé à ce qui est souscrit, l'écart nommé — A, L.
- Ce que le conseiller montre : qui verse quoi et jusqu'à quand, carence, 3 mois, 1 an, 3 ans ; capitaux décès ; ce qui manque ; présentation en plein écran — A.
- Faits manquants : aucun indispensable. Longueur tenable.

### `/scenarios`
- Dossier réel jamais touché ; donation, démembrement, vente, versement — A, L.
- Comparaison à la situation actuelle ou à un autre scénario, côte à côte — A.
- Présentation en rendez-vous : « Présenter au client », plein écran, chiffres en grand — A.
- Les scénarios s'impriment dans le document de conseil — A.
- Faits manquants : d'autres gestes que ces quatre. Je m'en tiens aux quatre. Longueur juste.

### `/documents-reglementaires`
- La pile dans l'ordre : entrée en relation et lettre de mission ; recueil ; document de conseil ; préconisations et documents précontractuels ; déclaration d'adéquation et fiche de conseil — A, L.
- Recueil en cinq chapitres : connaissances et expérience, tolérance au risque, horizon et objectifs, durabilité, capacité à subir des pertes — A.
- Textes cités (articles du Code des assurances, du Code de la consommation, DDA, MIF II) — A.
- Pièce incomplète imprimée en projet, sans signature ; un seul PDF pour tout ce qui est coché ; couleurs du cabinet — A.
- Réserve et signature électronique — A, D.
- Faits manquants : ce que le statut (CIF ou courtier) change dans les documents. Je n'écris que la couverture des deux statuts. Longueur tenable.

### `/calculs-rapides`
- Onze calculateurs sur une page, lisibles en rendez-vous, qui reprennent le dossier ouvert — A.
- Sans ouvrir de dossier — D.
- **Faits manquants : le nom des onze calculateurs.** Aucune source ne les nomme. Voir M1.

### `/tarifs`
- Les deux offres, leurs boutons, la mention de franchise, la remise de 20 % à partir de quatre licences — A.
- Questions de prix reprises mot pour mot : « L'essai gratuit nécessite-t-il une carte bancaire ? » et « Nous sommes plusieurs conseillers : comment compter ? » — A.
- Faits manquants : aucun.

### `/nouveautes`
- Version 3.0 du 8 décembre 2026, son titre, sept lignes en extrait (trois nouveautés, trois de calculs, une correction), le total (dix, douze, six) — A.
- Import de dossiers en préparation, visé pour le début de 2027 — A.
- Faits manquants : les vingt et une autres lignes de la note. Voir M2.

### `/a-propos`
- La section « À propos » (né du terrain, conçu par un CGP en exercice, barèmes 2026, identité du cabinet, cibles), site du cabinet, chaîne YouTube, contact, démonstration — A.
- Éditeur : EcoPatrimoine Conseil, SARL au capital de 1 000 €, RCS Perpignan 909 388 373, 6 rue Mirabeau, 66000 Perpignan, directeur de la publication, hébergement — C.
- Faits manquants : numéro ORIAS du cabinet, activité de formateur, parcours. Voir M3.

## 6. Ce qui, dans le prompt, ne colle pas avec le site ou le logiciel

- **C1 — « Chaque résultat cite sa source » (`/calculs-rapides`).** Pas exact en v3.0 (code lu seulement pour cette vérification). Quatre calculateurs citent un texte sous leur résultat : plus-value immobilière, donation et succession, capital et rente, frais d'acquisition. Pour les sept autres, je n'en trouve pas. Ce qui vaut pour les onze : chaque calculateur a son « ? » qui ouvre sa fiche, et dit sous le résultat ce qui est estimé ou conventionnel. Proposition : écrire cela, et remplacer la description par « Une question en rendez-vous, une réponse chiffrée sans ouvrir de dossier : les onze calculateurs de Ploutos, de l'impôt au crédit. » (130 caractères).
- **C2 — Formule de réserve.** La parenthèse du prompt (« le conseiller reste responsable de leur contenu ») n'est pas celle de l'accueil. Proposition : celle de l'accueil, mot pour mot : « Ploutos vous aide à produire ces documents ; il ne certifie pas leur conformité, qui reste de votre responsabilité de conseiller. »
- **C3 — Ordre des commits et gate à chaque commit.** Le pied (2e commit) pointe vers des pages pas encore écrites, et le plan du site vient en dernier : trois contrôles seraient rouges pendant dix commits (liens internes, présence au plan du site, trois liens entrants). Proposition : garder votre ordre ; ces trois contrôles avertissent pendant le lot et échouent avec `--release`, vert exigé à la livraison.
- **C4 — « En savoir plus » et liens descriptifs.** Proposition : « En savoir plus sur la prévoyance », « En savoir plus sur les tarifs », etc.
- **C5 — Quatre phases, trois pages.** La collecte n'a pas de page. Proposition : son lien mène à `/bilan-patrimonial`, qui la décrit. La troisième phase s'appelle « Hypothèses » sur le site ; elle mène à `/scenarios`.
- **C6 — Offres par `@id`.** Les deux offres de l'accueil n'ont pas d'`@id` propre. Proposition : `/tarifs` renvoie à `https://ploutos-cgp.fr/#software`, qui les porte ; les données de l'accueil ne changent pas.
- **C7 — 450 à 750 mots et règle des faits.** La règle des faits prime : une page peut sortir sous 450 mots (surtout `/calculs-rapides`, `/succession-assurance-vie`, `/scenarios`), je le dirai à la livraison plutôt que de remplir.
- Pour information : l'écran de souscription redessiné sur l'accueil nomme « Rapport de conseil patrimonial » ce que le reste du site appelle « document de conseil ». Les pages nouvelles disent « document de conseil » ; l'accueil ne change pas.
- Vérifié, sans contradiction : « sans ouvrir de dossier » (les calculs s'ouvrent aussi depuis le bureau) ; tous les titres (60 au plus) et descriptions (155 au plus) du prompt tiennent.

## La gate : état de départ et adaptations du premier commit

- `html-validate` 11.27.0 : accueil 29 erreurs, Téléchargement 5 (quatre balises auto-fermantes, un style en ligne), inscription et pages juridiques 0. Les pages nouvelles viseront zéro.
- Contrôle de la franchise de TVA : aujourd'hui, la mention sur une page nouvelle ferait échouer la gate. Chaque page qui affiche un prix s'ajoute à la liste, et à `docs/SORTIE_FRANCHISE_TVA.md`, pour ne pas l'oublier à la sortie de franchise.
- Contrôle du texte visible : les pages nouvelles reçoivent leur base à la livraison ; le pied et les liens de l'accueil se déclarent comme différences.
- `/tarifs` : contrôle que ses deux liens de paiement sont ceux de l'accueil.

## Ce qu'il me faut avant d'écrire

- **M1 — Les onze calculateurs.** Liste lue dans l'application, à confirmer :
  - Fiscalité : impôt sur le revenu ; impôt sur la fortune immobilière.
  - Transmission : donation et succession.
  - Prévoyance : prévoyance obligatoire ; capital et rente.
  - Placements : versements programmés ; rachat d'assurance-vie et retrait PER ; disponible PER.
  - Immobilier : frais d'acquisition et rendement locatif ; plus-value immobilière.
  - Crédit : crédit et endettement.
  - Avec eux : « Ces calculs lisent le dossier ouvert sans jamais l'écrire. Rien de ce que vous saisissez ici n'est enregistré. »
- **M2 — La note de version complète** (vingt-huit lignes, définitive dans l'application) : la reprendre mot pour mot sur `/nouveautes`, ou s'en tenir aux extraits de l'accueil.
- **M3 — `/a-propos`** : sans autre indication, le bloc éditeur de l'article 1 (directeur de la publication compris), sans ORIAS ni activité de formateur.
- **C1 à C7** : les propositions ci-dessus.
