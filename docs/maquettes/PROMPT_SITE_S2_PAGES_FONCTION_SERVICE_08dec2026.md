# Prompt Claude Code — Lot S2 (site) : une page par recherche (pages de fonction et de service)

**Fenêtre : Claude Code ouvert dans le dépôt du site, `Ecopatrimoine/Site-Ploutos` (dossier « Site ploutos »). Pas la fenêtre Ploutos.**
**Modèle : Sonnet.** **Branche : `refonte-site`**, qui doit être au même commit que `main` (`8ae42ff` attendu ; si ce n'est pas le cas, le dire au STOP de recon et ne rien faire d'autre). Commits ASCII fichier par fichier, pas de `git add .`, pas de `Co-Authored-By`, pas de push sans GO de David. Rien ne part sur `main` dans ce lot : la mise en ligne est une décision de David après sa recette.

Premier geste : enregistrer ce prompt tel quel sous `docs/maquettes/PROMPT_SITE_S2_PAGES_FONCTION_SERVICE_08dec2026.md` (commité avec la confrontation).

Référence déjà dans le dépôt : `docs/maquettes/SEO_CADRAGE_11nov2026.md` (§2 B « Contenu », points 1, 2 et 6). Hors lot, à ne pas commencer : wiki publié (S3), calculateurs en accès libre (S4), pages de comparaison avec d'autres logiciels.

## Pourquoi ce lot
Constat du 08/12/2026, site en ligne : le plan du site déclare six adresses, dont deux seulement portent du contenu commercial (accueil, téléchargement). Tarifs, nouveautés, prévoyance et réglementaire sont des ancres de l'accueil. Sur « logiciel gestion de patrimoine CGP » et « logiciel bilan patrimonial CGP indépendant », aucune page du site ne remonte. Il faut une page par intention de recherche, chacune avec son titre, son texte et ses liens.

## Décisions qui bornent le lot
- **Dix pages nouvelles**, listées plus bas, aux adresses indiquées, servies comme les pages actuelles (`cgu.html` répond à `/cgu` : même mécanisme, à constater à la recon).
- **Aucun gabarit nouveau.** Les dix pages reprennent la coque de la page Téléchargement en ligne (barre du haut, tête encre, corps, pied) et les feuilles de style existantes. Pas de maquette, pas de police ni de ressource externe nouvelle, pas d'animation nouvelle. Si un bloc manque (liste de points, encadré, rangée de liens), il se compose avec les classes existantes ; une classe nouvelle se signale au STOP de livraison.
- **Tout le texte est dans le HTML servi.** Rien n'est fabriqué par script.
- **L'accueil ne change pas**, sauf deux ajouts : un lien « En savoir plus » à la fin des sections qui ont désormais leur page (parcours, prévoyance, réglementaire, nouveautés, tarifs, « Un CGP a créé l'outil qu'il voulait ») et la liste des dix pages dans le pied. Aucun autre mot de l'accueil ne bouge. Les ancres de la barre restent des ancres.
- **Le pied commun** (accueil, téléchargement, inscription, pages juridiques, pages nouvelles) liste les dix pages, rangées en deux groupes : « Le logiciel » et « Ploutos ».

## Règle des faits (la plus importante du lot)
Un fait n'entre dans une page que s'il est écrit dans l'une de ces sources, à lire en entier à la recon :
1. le texte visible de `index.html` et de la page Téléchargement, tels qu'en ligne ;
2. `llms.txt` ;
3. l'article 1 des CGU (éditeur, adresse, immatriculation) ;
4. `docs/maquettes/FICHE_COMPARATEURS_PLOUTOS_11nov2026.md` si le fichier est dans le dépôt (liste des fonctions, appareils, données, support) ;
5. le PDF d'exemple à la racine (ce que contient un document de conseil : titres de pages seulement) ;
6. ce prompt.

Tout fait utile à une page et absent de ces sources n'est pas écrit : il est listé au STOP de recon, page par page, sous « faits manquants », et David tranche. En particulier, jamais : un nombre d'utilisateurs ou de cabinets, un témoignage, une note, un avis, un logo de client ou de partenaire, un nombre de conventions collectives, un nombre de modules de calcul s'il n'est pas affiché sur l'accueil, le nom d'un concurrent, une promesse de date autre que celles déjà affichées (import de dossiers « en préparation, début 2027 »). Le gain de temps se dit « en quelques minutes », jamais chiffré autrement. Les prix sont toujours « HT », avec la mention de franchise de TVA telle qu'elle figure sur l'accueil. Les cibles se disent comme sur l'accueil : CGP, CIF, courtiers et agents d'assurance, sociétés d'assurance, agents immobiliers.

Trois phrases sont fournies par David et s'écrivent telles quelles sur `/logiciel-cgp` (et nulle part autrement formulées) :
- « Ploutos n'agrège pas les comptes de vos clients. »
- « Ploutos n'est pas un CRM. »
- « La signature électronique n'est pas intégrée aujourd'hui ; elle est prévue. »

Sur la conformité : reprendre la formule de réserve de l'accueil (le logiciel prépare les documents, le conseiller reste responsable de leur contenu) ; ne jamais écrire que Ploutos « garantit » ou « assure » la conformité. Les documents couvrent les statuts CIF et courtier : ne citer aucune chambre ou association professionnelle.

## Voix des textes
Ces pages sont lues par des CGP et signées de fait par un confrère. Phrases courtes, concrètes, adressées à « vous ». Un exemple chiffré ou une situation de rendez-vous vaut mieux qu'un adjectif. Sont proscrits : les formules creuses (« dans un monde où », « plus que jamais », « révolutionner », « booster », « solution innovante »), les triplets d'adjectifs, les tirets longs en cascade, les questions rhétoriques en ouverture, les conclusions qui résument la page, les capitales d'emphase. Pas d'anglicisme quand le mot français existe. Guillemets français avec espaces insécables, comme sur les pages juridiques.

Chaque page de fonction porte de 450 à 750 mots de texte visible, dans cet ordre : une tête (H1 et deux phrases qui disent ce que la page couvre), trois à cinq sections titrées en H2 qui suivent le plan ci-dessous, une section « Questions fréquentes » de trois ou quatre questions (seulement des questions dont la réponse est dans les sources ; sinon la section saute), une rangée de liens vers deux pages sœurs et vers `/tarifs`, puis l'appel à l'essai (« Essai gratuit 30 jours, sans carte bancaire », même cible que sur l'accueil).

Une capture d'écran par page de fonction si une capture existante du dépôt montre l'écran dont la page parle ; sinon aucune, et on le dit au STOP. Toute image a `width`, `height`, un `alt` qui décrit l'écran, `loading="lazy"` hors tête de page, et un format WebP si le dépôt en a déjà pour cette capture (pas de conversion dans ce lot).

## Les dix pages

Titres au plus 60 caractères, descriptions au plus 155 : ceux qui suivent sont à reprendre tels quels, à raccourcir seulement s'ils dépassent, en le signalant.

### Pages de fonction
1. **`/logiciel-cgp`** — recherche visée : « logiciel CGP », « logiciel gestion de patrimoine ».
   Titre : `Logiciel CGP : bilan, scénarios et documents | Ploutos`
   Description : `Ploutos est un logiciel pour CGP, CIF et courtiers : collecte, bilan patrimonial, scénarios, documents réglementaires. 50 € HT par mois, essai de 30 jours.`
   H1 : `Le logiciel de bilan et de conseil des CGP indépendants`
   Plan : ce que fait Ploutos, phase par phase (collecte, bilan, scénarios, souscription), chaque phase liée à sa page ; pour qui (les cibles de l'accueil) ; « Ce que Ploutos ne fait pas » (les trois phrases de David, puis une phrase : Ploutos se range parmi les outils de bilan et de calcul, à côté d'un CRM si le cabinet en a un) ; données et appareils (reprise de l'accueil) ; prix.
2. **`/bilan-patrimonial`** — « logiciel bilan patrimonial ».
   Titre : `Logiciel de bilan patrimonial pour CGP | Ploutos`
   Description : `De la collecte au document remis au client : patrimoine, succession, prévoyance, impôt sur le revenu et IFI dans un seul bilan. Essai gratuit de 30 jours.`
   H1 : `Le bilan patrimonial de votre client, en quelques minutes`
   Plan : la collecte guidée, chapitre par chapitre ; ce que le bilan chiffre (patrimoine, succession et assurance-vie, prévoyance, impôt sur le revenu, IFI, projection : seulement ce que les sources listent) ; le document de conseil remis au client, avec le lien vers le PDF d'exemple ; les couleurs du cabinet (exemples, entièrement personnalisables).
3. **`/succession-assurance-vie`** — « calcul droits de succession logiciel », « simulation succession assurance-vie ».
   Titre : `Succession et assurance-vie : le calcul pour CGP | Ploutos`
   Description : `Ce que chaque héritier et chaque bénéficiaire reçoit, net de droits, à partir du dossier de votre client. Donations passées et assurance-vie comprises.`
   H1 : `Succession et assurance-vie : ce que chacun reçoit, net`
   Plan : le net reçu par personne ; l'assurance-vie dans le calcul ; avant et après un scénario (lien `/scenarios`) ; d'où viennent les règles (ce que l'accueil dit des textes cités et de la veille, rien de plus).
4. **`/prevoyance`** — « logiciel prévoyance TNS », « audit prévoyance collective ».
   Titre : `Prévoyance : TNS, salariés et entreprise | Ploutos`
   Description : `Arrêt de travail, invalidité, décès : ce que versent les régimes obligatoires, la convention collective et les contrats de votre client, et ce qui manque.`
   H1 : `La prévoyance de vos clients, enfin chiffrée`
   Plan : régimes obligatoires ; conventions collectives (sans nombre) ; indépendants ; audit d'une prévoyance collective d'entreprise ; ce que le conseiller montre au client.
5. **`/scenarios`** — « simulation donation démembrement logiciel ».
   Titre : `Donation, démembrement, vente : comparer | Ploutos`
   Description : `Testez une donation, un démembrement, une vente ou un versement et comparez le résultat à la situation actuelle, sans modifier le dossier de votre client.`
   H1 : `Comparez un scénario à la situation actuelle`
   Plan : le dossier réel n'est jamais touché ; les gestes disponibles (ceux des sources) ; la comparaison côte à côte ; le mode présentation en rendez-vous, si l'accueil en parle.
6. **`/documents-reglementaires`** — « lettre de mission CGP », « document d'entrée en relation », « logiciel conformité CGP ».
   Titre : `Lettre de mission, recueil, document de conseil | Ploutos`
   Description : `Entrée en relation, lettre de mission, recueil, document de conseil : Ploutos prépare vos documents dans l'ordre, pour les statuts CIF et courtier.`
   H1 : `Vos documents réglementaires, préparés dans l'ordre`
   Plan : la pile de documents dans l'ordre ; le recueil (profil investisseur, durabilité, capacité de perte : seulement ce que les sources listent) ; aux couleurs du cabinet ; la formule de réserve de l'accueil ; signature électronique (la phrase de David).
7. **`/calculs-rapides`** — « simulateur CGP », « calcul rapide patrimoine ».
   Titre : `Calculs patrimoniaux rapides pour CGP | Ploutos`
   Description : `Une question en rendez-vous, une réponse chiffrée et sourcée sans ouvrir de dossier : les calculs rapides de Ploutos.`
   H1 : `Les calculs rapides, pour répondre pendant le rendez-vous`
   Plan : à quoi ils servent ; la liste des calculs, seulement ceux nommés dans les sources (si aucun n'est nommé, la page se réduit à la tête et à deux sections, et la liste passe en « faits manquants ») ; chaque résultat cite sa source. Ne pas écrire que les calculs sont en accès libre : ils ne le sont pas encore.

### Pages de service
8. **`/tarifs`** — « prix logiciel CGP ».
   Titre : `Tarifs Ploutos : 50 € HT par mois, tout compris`
   Description : `Un seul plan : 50 € HT par mois ou 500 € HT par an, par conseiller. Essai gratuit de 30 jours sans carte bancaire. Remise cabinet à partir de 4 licences.`
   H1 : `Un seul plan, tout compris`
   Plan : les deux offres telles qu'à l'accueil, avec les mêmes boutons et les mêmes cibles ; ce qui est compris ; la remise de 20 % à partir de quatre licences, sur demande ; la mention de franchise de TVA ; les questions de prix de la FAQ de l'accueil, reprises mot pour mot. Aucun bouton de paiement nouveau.
9. **`/nouveautes`** — contenu daté à chaque version.
   Titre : `Nouveautés de Ploutos : notes de version`
   Description : `Ce qui change dans Ploutos, version par version. Dernière version : 3.0, le 8 décembre 2026.`
   H1 : `Un logiciel qui avance, et qui vous le dit`
   Plan : une entrée par version, la plus récente en tête ; une seule entrée dans ce lot, « Version 3.0 — 8 décembre 2026 », écrite à partir de ce que l'accueil dit de la version 3 ; `<time datetime>` sur la date ; la date de la dernière nouveauté en tête de page ; l'import de dossiers en préparation, comme sur l'accueil.
10. **`/a-propos`** — légitimité de l'éditeur.
    Titre : `À propos : Ploutos, conçu par un CGP en exercice`
    Description : `Ploutos est édité par EcoPatrimoine Conseil, cabinet de conseil en gestion de patrimoine à Perpignan. Qui le conçoit, pourquoi, et comment nous joindre.`
    H1 : `Un CGP a créé l'outil qu'il voulait`
    Plan : la section de l'accueil du même nom, développée sans fait nouveau ; l'éditeur tel qu'à l'article 1 des CGU ; liens vers le site du cabinet et la chaîne YouTube (ceux de l'accueil) ; contact et démonstration (mêmes cibles que l'accueil).

## Référencement de chaque page
- `<title>`, description, canonique vers elle-même, balises de partage complètes (mêmes clés que la page Téléchargement, image de partage existante), un seul `<h1>`.
- Données structurées, un bloc `@graph` par page : `WebPage` (nom, description, `dateModified` du jour de livraison, `isPartOf` le `WebSite` de l'accueil), `BreadcrumbList` (Accueil › page), et `FAQPage` strictement identique aux questions visibles quand la page en a. `/a-propos` : `AboutPage` et renvoi à l'`Organization` de l'accueil par son `@id`. `/tarifs` : renvoi aux offres de la `SoftwareApplication` de l'accueil par `@id`, sans les redéclarer avec d'autres valeurs. Aucune note, aucun avis.
- Liens internes : chaque page nouvelle reçoit au moins trois liens depuis d'autres pages (accueil, pied, pages sœurs) et en donne au moins trois. Texte des liens descriptif (« le calcul de succession », pas « cliquez ici »).
- `scripts/sitemap.mjs` : ajouter les dix pages à la liste des pages indexables, régénérer `sitemap.xml`.
- `llms.txt` : ajouter sous le titre une ligne « Mis à jour le 8 décembre 2026 — version 3.0 » ; ajouter les dix pages à la section « Pages » avec une ligne de description chacune ; ajouter une section « Ce que Ploutos ne fait pas » avec les trois phrases de David. Le reste du fichier ne change pas.
- `_headers`, `_redirects`, `netlify.toml` : seulement ce qu'il faut pour servir les dix adresses comme les pages actuelles.

## 0. Recon lecture seule, puis STOP court
Lire les six sources, la page Téléchargement (HTML et styles), le pied et la barre de chaque page, `scripts/sitemap.mjs`, `scripts/verif-seo.mjs`, `_redirects`, `netlify.toml`, la liste des captures du dépôt. Livrable `docs/maquettes/S2_CONFRONTATION_PAGES.md` :
1. branche et commit constatés ;
2. le mécanisme qui sert `/cgu` depuis `cgu.html`, et ce que les dix pages demandent ;
3. les blocs de la coque Téléchargement réutilisables, et ce qui manquerait ;
4. les captures disponibles et la page à laquelle chacune irait ;
5. page par page : les faits trouvés pour chaque section du plan (avec la source), et les « faits manquants » ;
6. toute phrase de ce prompt contredite par le site en ligne.
Puis STOP et attendre le GO. Pas de question ouverte autre que les faits manquants et les contradictions.

## Gate du dépôt (à chaque commit)
(1) `npx --yes html-validate` sur toutes les pages touchées, sans erreur nouvelle. (2) `scripts/verif-seo.mjs`, étendu dans le premier commit du lot : sur chaque page indexable, un titre unique d'au plus 60 caractères, une description unique d'au plus 160, un seul `h1`, une canonique vers elle-même ; chaque bloc `application/ld+json` se lit par `JSON.parse` ; chaque `FAQPage` est identique au texte visible ; chaque page indexable est dans `sitemap.xml`, aucune page `noindex` n'y est ; `sitemap.xml` est identique à ce que régénère `scripts/sitemap.mjs` ; tout lien interne de tout fichier HTML mène à une page ou à une ancre qui existe ; les liens de `llms.txt` sont dans le plan du site ; chaque page nouvelle reçoit au moins trois liens internes. (3) Recherche sans troncature, sur les dix pages, de la liste des mots proscrits de ce prompt et de tout chiffre suivi de « utilisateurs », « cabinets », « clients », « conventions » : zéro résultat. (4) `rm -rf docs scripts` en copie locale : ni `docs/` ni `scripts/` dans la copie publiée.

Ordre des commits : gate étendue ; pied commun ; une page par commit, dans l'ordre 1 à 10 ; liens de l'accueil ; `llms.txt` ; plan du site. Pas de commits de correction en chaîne : `--amend` tant que rien n'est poussé.

## Garde-fous
- Aucun texte juridique ne change. Aucun mot de l'accueil ne change hors les liens ajoutés et le pied.
- Aucun fait hors des six sources. Aucun nom de concurrent.
- Aucune ressource externe nouvelle, aucun script nouveau côté page.
- Aucun bouton de paiement, aucun formulaire nouveau.
- Rien sur `main`.

## Livraison
Récap demande vs fait point par point (les dix pages, l'accueil, le pied, `llms.txt`, le plan du site, la gate), nombre de mots visibles par page, liste des classes nouvelles, liste des pages sans capture, résultats de gate, puis STOP. Recette par David en local : les dix adresses sur ordinateur et sur téléphone, le pied, les liens « En savoir plus » de l'accueil. Push sur `refonte-site` puis sur `main` seulement sur sa phrase. Après la mise en ligne, hors dépôt : soumettre de nouveau le plan du site dans Google Search Console et dans Bing Webmaster Tools.
