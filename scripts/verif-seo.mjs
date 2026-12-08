// Gate des lots S1 (referencement) et S1-bis (prix hors taxes, cibles, article 6). Node, aucune dependance.
// Usage (depuis la racine du depot) : node scripts/verif-seo.mjs [--sans-publication] [--release]
// Code de sortie non nul si un controle echoue. Les controles :
//  1. donnees structurees : chaque bloc application/ld+json se lit par JSON.parse ; structure attendue par page ;
//     la FAQPage est identique au texte visible ; rien d'absent de la page (captures, offres, fonctions, liens) ;
//     aucune note, aucun avis, aucun nombre d'utilisateurs ; offres hors taxes (valueAddedTaxIncluded false, « HT »
//     affiche) ; audience = la phrase des cibles affichee ; titre et description de l'accueil repris par og: et twitter: ;
//     chaque terme significatif de la description de SoftwareApplication et de la meta description figure dans le texte affiche
//  2. indexation : une seule canonique par page indexable, vers elle-meme ; noindex sur les pages techniques ;
//     balises de partage completes, dimensions reelles de og-image.png
//  3. sitemap.xml : identique a ce que regenere scripts/sitemap.mjs ; pages indexables seules ; ni changefreq ni priority
//  4. robots.txt : un seul Sitemap, aucun Disallow, noms de robots de la liste confirmee, rien d'invente
//  5. llms.txt : present, liens dans le plan du site, prix « HT » avec la mention de franchise, cibles (decisions du 11/11/2026)
//  6. texte visible : le corps de chaque page est identique, octet pour octet, a celui du commit de base (BASE), hors les
//     differences DECLAREES une a une (DIFFERENCES) ; chaque fragment de depart doit exister exactement une fois
//  7. configuration : politiques de securite de _headers intactes, cache, regle 404 de scripts/, commande de build
//  8. publication : simulation (sans shell) de la commande de build de netlify.toml sur une copie, docs/ et scripts/ ne restent pas
//  9. mention de franchise en base de TVA : presente partout (accueil, llms.txt, article 6 des CGU) ou nulle part ; un etat
//     mixte fait echouer la gate ; docs/SORTIE_FRANCHISE_TVA.md cite chacune des trois mentions
// 10. date de version provisoire des CGU (attribut data-version-provisoire, dateModified provisoire, « [date de mise en
//     ligne] ») : AVERTISSEMENT en mode normal ; ECHEC avec --release (a lancer a la mise en ligne, une fois la date posee).
//     Date posee = ligne « Version en vigueur au 12 novembre 2026 · EcoPatrimoine Conseil » (sans l'attribut) et dateModified
//     2026-11-12 ; les controles 1 et 6 l'admettent (voir DATE_PLANCHER), --release est alors entierement vert.
// 11 et 12 : phrases retirees et parcours de paiement (lot S5).
// 13. lot S2 : sur chaque page indexable, un titre d'au plus 60 caracteres, une description d'au plus 160, tous differents,
//     un seul h1, une canonique vers elle-meme
// 14. lot S2 : les pages de fonction et de service deja ecrites : donnees structurees, FAQPage identique au texte visible,
//     balises de partage, mots proscrits, phrases imposees, prix
// 15. lot S2 : tout lien interne mene a une page ou a une ancre qui existe ; chaque page du lot recoit les liens d'au moins
//     trois autres pages et en donne vers trois ; les dix pages sont indexables ; llms.txt les cite
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { RACINE, PAGES_INDEXABLES, genererSitemap } from './sitemap.mjs';

const ORIGINE = 'https://ploutos-cgp.fr';
// Lot S2 (08/12/2026) : les dix pages de fonction et de service. Les controles qui les visent portent sur les pages ecrites.
const PAGES_S2 = ['logiciel-cgp.html', 'bilan-patrimonial.html', 'succession-assurance-vie.html', 'prevoyance.html', 'scenarios.html',
  'documents-reglementaires.html', 'calculs-rapides.html', 'tarifs.html', 'nouveautes.html', 'a-propos.html'];
const ECRITES = PAGES_S2.filter((f) => existsSync(RACINE + f));
const BASE = '1bf967e'; // tete de S1, avant le lot S1-bis : reference du « texte visible » (differences declarees : DIFFERENCES)
// S5 (08/12/2026) : l'accueil est reconstruit d'apres la maquette 41g. Sa base de « texte visible » (controle 6) n'est plus
// 1bf967e + 41 differences (S1-bis a S4, lisibles dans l'historique de ce script au commit fb60c83) : c'est le corps livre par
// le lot S5, designe par son identifiant d'objet git (blob, `git show <blob>`). Toute modification ulterieure d'une page de
// BASES se declare dans DIFFERENCES, une a une, comme avant ; deplacer une base se fait dans un commit qui dit pourquoi.
// Les phrases retirees en S3 et S4 restent interdites sur ces pages : controle 11 (PHRASES_RETIREES).
const BASES = {
  'telechargement.html': 'e0feaa801a4adf191507f0224914f4c0f9acaa79',
  'index.html': 'aff86e24f0aebb899ee8e6f05496fbc849e297e0',
  // lot S2 : chaque page nouvelle a pour base le corps livre par son commit
  'logiciel-cgp.html': 'c411100bd16b2228edd551e8dacd29519b0a1533',
  'bilan-patrimonial.html': 'ec3948463bf2868d16d3f045c96ca26c16201ccb',
  'succession-assurance-vie.html': 'da1bece8f5f68b7ccc0dff28fb907d9b0be9ed13',
  'prevoyance.html': '55e0c1276e465f46851c53b31abb3a67056aceab',
  'scenarios.html': 'f73c78402b12e1b10a6bd717926431c4a0649369',
  'documents-reglementaires.html': 'b21994c1ab6941e192eb1a777cca0257836c9f6e',
  'calculs-rapides.html': '2836d30f2a1a8a70d6e317936b3cd2cf0dcc8461',
  'tarifs.html': '7d7d6f8d38519e8be08101107d0cf3c3388a0f38',
  'nouveautes.html': '709ff71f795b154283eab207ccb5d6d50626a93d',
  'a-propos.html': 'f12090982bb47e35b20693307bd5e2e5d3b5a420'
};
const BASE_CONFIG = '3c23f09'; // dernier commit avant le lot S1 : reference des politiques de securite de _headers
const RELEASE = process.argv.includes('--release');
const DATE_PROVISOIRE = '9999-12-31';
const VERSION_PROVISOIRE = 'Version en vigueur au [date de mise en ligne] · EcoPatrimoine Conseil';
// Ligne de version des CGU : deux etats admis. PROVISOIRE (VERSION_PROVISOIRE, attribut data-version-provisoire, dateModified
// DATE_PROVISOIRE) ou DATEE : « Version en vigueur au 12 novembre 2026 · EcoPatrimoine Conseil » (jour, « 1er » pour le premier,
// mois en toutes lettres, annee), sans l'attribut, avec dateModified = cette date. Date de calendrier reelle, jamais anterieure
// a DATE_PLANCHER (jour du lot S1-bis : la version qui porte l'article 6 hors taxes ne peut pas etre plus ancienne).
const DATE_PLANCHER = '2026-11-11';
const SW_DESCRIPTION = "Logiciel de gestion de patrimoine pour CGP, CIF, courtiers et agents d'assurance : bilan, succession, prévoyance, documents réglementaires.";
const ACCUEIL_TITRE = 'Ploutos — Logiciel patrimonial pour CGP, CIF et courtiers';
const ACCUEIL_DESCRIPTION = "Logiciel de gestion de patrimoine pour CGP, CIF, courtiers et agents d'assurance : bilan, succession, prévoyance, documents. Essai gratuit 30 jours.";
const INSCRIPTION_DESCRIPTION = "Créez votre compte Ploutos. Essai gratuit 30 jours, sans carte bancaire ni engagement. Le logiciel patrimonial des CGP indépendants.";
const CIBLES = "Ploutos s'adresse aux conseillers en gestion de patrimoine (CGP), aux conseillers en investissements financiers (CIF), aux courtiers et agents d'assurance, aux sociétés d'assurance et aux agents immobiliers.";
const MARQUEURS_FRANCHISE = { // la formulation differe volontairement d'un fichier a l'autre
  'index.html': 'TVA non applicable, art. 293 B du CGI',
  'llms.txt': 'TVA non applicable, art. 293 B du CGI',
  'cgu.html': "la TVA n'est pas applicable (article 293 B du Code général des impôts)"
};
for (const f of ['logiciel-cgp.html', 'tarifs.html']) if (existsSync(RACINE + f)) MARQUEURS_FRANCHISE[f] = 'TVA non applicable, art. 293 B du CGI';
const FICHE_SORTIE = 'docs/SORTIE_FRANCHISE_TVA.md';
// Differences admises du corps de chaque page par rapport a BASE : [nom, fragment de depart, fragment d'arrivee].
// Declarees une a une ; le fragment de depart doit exister EXACTEMENT UNE FOIS dans BASE. Toute autre difference echoue.
// Un 4e element facultatif, la « variante », est une fonction (corps courant) -> fragment d'arrivee admis ou null : elle
// permet une seconde forme d'arrivee, lue dans le fichier courant et validee (ici, la ligne de version datee).
function ligneVersionDatee(corps) {
  const mois = Object.keys(MOIS).join('|');
  const m = corps.match(new RegExp(`<p class="ver">Version en vigueur au (1er|[2-9]|[12]\\d|3[01]) (${mois}) (\\d{4}) · EcoPatrimoine Conseil</p>`));
  if (!m) return null;
  const j = m[1] === '1er' ? 1 : Number(m[1]), mm = Number(MOIS[m[2]]), an = Number(m[3]);
  const d = new Date(Date.UTC(an, mm - 1, j));
  if (d.getUTCFullYear() !== an || d.getUTCMonth() !== mm - 1 || d.getUTCDate() !== j) return null; // 31 fevrier, etc.
  return d.toISOString().slice(0, 10) >= DATE_PLANCHER ? m[0] : null;
}
const DIFFERENCES = {
  'documents-reglementaires.html': [ // base S2 (BASES)
    ["S2 bis ecran de souscription : le document porte son nom actuel",
      "<b>Rapport de conseil patrimonial</b>",
      "<b>Document de conseil</b>"],
  ],
  'index.html': [ // base S5 (BASES)
    ["S2 bis carte flottante de la souscription : le document porte son nom actuel",
      "<span class=\"eb\">Rapport de conseil</span>",
      "<span class=\"eb\">Document de conseil</span>"],
    ["S2 bis ecran de souscription : le document porte son nom actuel",
      "<b>Rapport de conseil patrimonial</b>",
      "<b>Document de conseil</b>"],
    ["S2 section parcours : lien vers sa page",
      "  </div></div>\n</section>\n\n<!-- PRÉVOYANCE -->",
      "  </div></div>\n  <p class=\"demo centre\"><a href=\"/logiciel-cgp\">En savoir plus sur le logiciel CGP</a></p>\n</section>\n\n<!-- PRÉVOYANCE -->"],
    ["S2 section prevoyance : lien vers sa page",
      "et nomme l'écart</li></ul></div>",
      "et nomme l'écart</li></ul>\n    <p class=\"demo\"><a href=\"/prevoyance\">En savoir plus sur la prévoyance</a></p></div>"],
    ["S2 section reglementaire : lien vers sa page",
      "<p class=\"avert rv\">Ploutos vous aide à produire ces documents ; il ne certifie pas leur conformité, qui reste de votre responsabilité de conseiller.</p>",
      "<p class=\"avert rv\">Ploutos vous aide à produire ces documents ; il ne certifie pas leur conformité, qui reste de votre responsabilité de conseiller.</p>\n  <p class=\"demo centre\"><a href=\"/documents-reglementaires\">En savoir plus sur les documents réglementaires</a></p>"],
    ["S2 section nouveautes : lien vers sa page",
      "<p class=\"exm\">La note compte dix nouveautés, douze lignes de calculs et de règles fiscales, et six corrections.</p>",
      "<p class=\"exm\">La note compte dix nouveautés, douze lignes de calculs et de règles fiscales, et six corrections.</p><p class=\"demo\"><a href=\"/nouveautes\">En savoir plus sur les nouveautés</a></p>"],
    ["S2 section tarifs : lien vers sa page",
      "<a href=\"https://cal.com/david-perry-ecopatrimoine-conseil-ftutid/demo-ploutos\" target=\"_blank\" rel=\"noopener\">Réservez 30 minutes de démo</a></p>",
      "<a href=\"https://cal.com/david-perry-ecopatrimoine-conseil-ftutid/demo-ploutos\" target=\"_blank\" rel=\"noopener\">Réservez 30 minutes de démo</a></p>\n  <p class=\"demo\"><a href=\"/tarifs\">En savoir plus sur les tarifs</a></p>"],
    ["S2 section a propos : lien vers sa page",
      "«&nbsp;T'as une minute&nbsp;»</a></p></div>",
      "«&nbsp;T'as une minute&nbsp;»</a></p>\n    <p class=\"demo\"><a href=\"/a-propos\">En savoir plus sur l'éditeur</a></p></div>"],
    ["S2 pied commun : les dix pages du lot, en deux groupes",
      "<footer class=\"pied-site\">\n  <div class=\"wrap\">\n",
      "<footer class=\"pied-site\">\n  <div class=\"wrap\">\n    <nav class=\"pied-groupes\" aria-label=\"Les pages du site\">\n      <div><p>Le logiciel</p><ul><li><a href=\"/logiciel-cgp\">Logiciel CGP</a></li><li><a href=\"/bilan-patrimonial\">Bilan patrimonial</a></li><li><a href=\"/succession-assurance-vie\">Succession et assurance-vie</a></li><li><a href=\"/prevoyance\">Prévoyance</a></li><li><a href=\"/scenarios\">Scénarios</a></li><li><a href=\"/documents-reglementaires\">Documents réglementaires</a></li><li><a href=\"/calculs-rapides\">Calculs rapides</a></li></ul></div>\n      <div><p>Ploutos</p><ul><li><a href=\"/tarifs\">Tarifs</a></li><li><a href=\"/nouveautes\">Nouveautés</a></li><li><a href=\"/a-propos\">À propos</a></li></ul></div>\n    </nav>\n"],
    ["S7 bloc « L'exemple » : le lien ouvre le PDF d'exemple dans un nouvel onglet, plus de renvoi au film",
      "<a class=\"pv rv\" href=\"#film\" data-film id=\"exemple\">",
      "<a class=\"pv rv\" href=\"/exemple-document-de-conseil.pdf\" target=\"_blank\" rel=\"noopener\" type=\"application/pdf\" id=\"exemple\">"],
    ["S7 bloc « L'exemple » : dossier de demonstration aux donnees fictives, libelle du document",
      "Les documents aux couleurs du cabinet ferment le film, sur un dossier de démonstration. <u>Voir le film</u>",
      "Dossier de démonstration, données fictives. <u>Voir le document d'exemple · PDF, 17 pages</u>"],
    ["S6 S21 reglementaire : retrait de « Vous n'y pensez plus »",
      "Vous n'y pensez plus : vous les relisez et vous les remettez.",
      "Vous les relisez et vous les remettez."],
    ["S6 carte annuelle : deux faits de l'article 6 des CGU (paiement, reconduction et resiliation)",
      "<li>Tarif bloqué à vie tant que vous restez abonné</li>",
      "<li>Tarif bloqué à vie tant que vous restez abonné</li><li>Un paiement par an, opéré par Stripe</li><li>Reconduit chaque année, résiliable depuis l'espace de facturation avec effet au terme de l'année payée</li>"]
  ],
  'telechargement.html': [ // base S5 (BASES)
    ["S2 pied commun : les dix pages du lot, en deux groupes",
      "<footer class=\"pied-site\">\n  <div class=\"wrap\">\n",
      "<footer class=\"pied-site\">\n  <div class=\"wrap\">\n    <nav class=\"pied-groupes\" aria-label=\"Les pages du site\">\n      <div><p>Le logiciel</p><ul><li><a href=\"/logiciel-cgp\">Logiciel CGP</a></li><li><a href=\"/bilan-patrimonial\">Bilan patrimonial</a></li><li><a href=\"/succession-assurance-vie\">Succession et assurance-vie</a></li><li><a href=\"/prevoyance\">Prévoyance</a></li><li><a href=\"/scenarios\">Scénarios</a></li><li><a href=\"/documents-reglementaires\">Documents réglementaires</a></li><li><a href=\"/calculs-rapides\">Calculs rapides</a></li></ul></div>\n      <div><p>Ploutos</p><ul><li><a href=\"/tarifs\">Tarifs</a></li><li><a href=\"/nouveautes\">Nouveautés</a></li><li><a href=\"/a-propos\">À propos</a></li></ul></div>\n    </nav>\n"],
    ['S5 revue : telephone dit avec les mots de l\'application (GardePetitEcran.tsx)', "Sur tablette, Ploutos s'ouvre en mode paysage, la configuration prévue pour le rendez-vous. Sur téléphone, il ne s'ouvre pas : aucun écran n'y est assez large.", "Ploutos est prévu pour être utilisé sur tablette en mode paysage ou sur un ordinateur. Il n'est pas prévu pour le téléphone."]
  ],
  'inscription.html': [
    ["S2 pied commun : les dix pages du lot, en deux groupes",
      "<footer class=\"cx-pied\">\n",
      "<footer class=\"cx-pied\">\n      <div class=\"pied-groupes\">\n        <div><p>Le logiciel</p><ul><li><a class=\"lien\" href=\"/logiciel-cgp\">Logiciel CGP</a></li><li><a class=\"lien\" href=\"/bilan-patrimonial\">Bilan patrimonial</a></li><li><a class=\"lien\" href=\"/succession-assurance-vie\">Succession et assurance-vie</a></li><li><a class=\"lien\" href=\"/prevoyance\">Prévoyance</a></li><li><a class=\"lien\" href=\"/scenarios\">Scénarios</a></li><li><a class=\"lien\" href=\"/documents-reglementaires\">Documents réglementaires</a></li><li><a class=\"lien\" href=\"/calculs-rapides\">Calculs rapides</a></li></ul></div>\n        <div><p>Ploutos</p><ul><li><a class=\"lien\" href=\"/tarifs\">Tarifs</a></li><li><a class=\"lien\" href=\"/nouveautes\">Nouveautés</a></li><li><a class=\"lien\" href=\"/a-propos\">À propos</a></li></ul></div>\n      </div>\n"],
    ["S3 benefice : « Documents PDF »",
      "<b>Rapports PDF aux couleurs du cabinet</b>",
      "<b>Documents PDF aux couleurs du cabinet</b>"],
    ["S3 benefice : document de conseil",
      "<span>Rapport patrimonial et lettre de mission</span>",
      "<span>Document de conseil et lettre de mission</span>"],
    ["S3 acces : professionnels (article 3 des CGU)",
      "<p class=\"cx-sous\">Accès réservé aux conseillers en gestion de patrimoine</p>",
      "<p class=\"cx-sous\">Accès réservé aux professionnels</p>"],
  ],
  'cgu.html': [
    ["S2 pied commun : les dix pages du lot, en deux groupes",
      "<footer>\n  <div class=\"wrap\">\n",
      "<footer>\n  <div class=\"wrap\">\n    <nav class=\"pied-groupes\" aria-label=\"Les pages du site\">\n      <div><p>Le logiciel</p><ul><li><a href=\"/logiciel-cgp\">Logiciel CGP</a></li><li><a href=\"/bilan-patrimonial\">Bilan patrimonial</a></li><li><a href=\"/succession-assurance-vie\">Succession et assurance-vie</a></li><li><a href=\"/prevoyance\">Prévoyance</a></li><li><a href=\"/scenarios\">Scénarios</a></li><li><a href=\"/documents-reglementaires\">Documents réglementaires</a></li><li><a href=\"/calculs-rapides\">Calculs rapides</a></li></ul></div>\n      <div><p>Ploutos</p><ul><li><a href=\"/tarifs\">Tarifs</a></li><li><a href=\"/nouveautes\">Nouveautés</a></li><li><a href=\"/a-propos\">À propos</a></li></ul></div>\n    </nav>\n"],
    ["S5 barre du haut : les six liens de l'accueil (Le logiciel, Prevoyance, Reglementaire, Nouveautes, Telechargement, Tarifs)",
      "<nav class=\"liens\" aria-label=\"Navigation principale\"><a href=\"/#fonctionnalites\">Fonctionnalités</a><a href=\"/#tarifs\">Tarifs</a><a href=\"/#faq\">FAQ</a><a href=\"/#contact\">Contact</a></nav>",
      "<nav class=\"liens\" aria-label=\"Navigation principale\"><a href=\"/#parcours\">Le logiciel</a><a href=\"/#prevoyance\">Prévoyance</a><a href=\"/#reglementaire\">Réglementaire</a><a href=\"/#nouveautes\">Nouveautés</a><a href=\"/telechargement\">Téléchargement</a><a href=\"/#tarifs\">Tarifs</a></nav>"],
    ["S5 barre du haut : menu repliable des ecrans moyens et petits, apres les boutons",
      "<a class=\"dc-btn dc-btn--or\" href=\"/inscription.html\">Essai gratuit 30 j</a></div>\n",
      "<a class=\"dc-btn dc-btn--or\" href=\"/inscription.html\">Essai gratuit 30 j</a></div>\n    <details class=\"menu\"><summary><span>Menu</span></summary><nav aria-label=\"Navigation principale, menu\"><a href=\"/#parcours\">Le logiciel</a><a href=\"/#prevoyance\">Prévoyance</a><a href=\"/#reglementaire\">Réglementaire</a><a href=\"/#nouveautes\">Nouveautés</a><a href=\"/telechargement\">Téléchargement</a><a href=\"/#tarifs\">Tarifs</a><a href=\"/#questions\">Questions</a><a href=\"/#contact\">Contact</a><span class=\"sep\"></span><a href=\"https://app.ploutos-cgp.fr\">Se connecter</a></nav></details>\n"],
    ["S5 pied de page : lien Telechargement, comme sur l'accueil",
      " · <a href=\"/\">Accueil</a></p>",
      " · <a href=\"/\">Accueil</a> · <a href=\"/telechargement\">Téléchargement</a></p>"],
    ['A3 article 3 : liste des utilisateurs vises',
      '(conseillers en gestion de patrimoine, courtiers, experts-comptables, professions du chiffre et du droit et assimilés)',
      "(conseillers en gestion de patrimoine, conseillers en investissements financiers, courtiers et agents d'assurance, sociétés d'assurance, agents immobiliers, experts-comptables, professions du chiffre et du droit et assimilés)"],
    ['A6 article 6 : prix hors taxes, franchise en base de TVA',
      'exprimés toutes taxes comprises.',
      "exprimés hors taxes. À la date des présentes, l'Éditeur bénéficie de la franchise en base de TVA : la TVA n'est pas applicable (article 293 B du Code général des impôts). Si l'Éditeur devient redevable de la TVA, celle-ci s'ajoute aux prix au taux en vigueur, y compris pour les abonnements en cours et pour ceux portant la mention «&nbsp;tarif bloqué&nbsp;», dont le prix hors taxes reste maintenu. L'application de la TVA ne constitue pas une évolution tarifaire au sens du présent article."],
    ['A7 ligne de version : date de mise en ligne, provisoire ou posee (« 12 novembre 2026 », au plus tot le ' + DATE_PLANCHER + ')',
      '<p class="ver">Version en vigueur au 1er septembre 2026 · EcoPatrimoine Conseil</p>',
      '<p class="ver" data-version-provisoire>' + VERSION_PROVISOIRE + '</p>',
      ligneVersionDatee]
  ],
  'dpa.html': [
    ["S2 pied commun : les dix pages du lot, en deux groupes",
      "<footer>\n  <div class=\"wrap\">\n",
      "<footer>\n  <div class=\"wrap\">\n    <nav class=\"pied-groupes\" aria-label=\"Les pages du site\">\n      <div><p>Le logiciel</p><ul><li><a href=\"/logiciel-cgp\">Logiciel CGP</a></li><li><a href=\"/bilan-patrimonial\">Bilan patrimonial</a></li><li><a href=\"/succession-assurance-vie\">Succession et assurance-vie</a></li><li><a href=\"/prevoyance\">Prévoyance</a></li><li><a href=\"/scenarios\">Scénarios</a></li><li><a href=\"/documents-reglementaires\">Documents réglementaires</a></li><li><a href=\"/calculs-rapides\">Calculs rapides</a></li></ul></div>\n      <div><p>Ploutos</p><ul><li><a href=\"/tarifs\">Tarifs</a></li><li><a href=\"/nouveautes\">Nouveautés</a></li><li><a href=\"/a-propos\">À propos</a></li></ul></div>\n    </nav>\n"],
    ["S5 barre du haut : les six liens de l'accueil (Le logiciel, Prevoyance, Reglementaire, Nouveautes, Telechargement, Tarifs)",
      "<nav class=\"liens\" aria-label=\"Navigation principale\"><a href=\"/#fonctionnalites\">Fonctionnalités</a><a href=\"/#tarifs\">Tarifs</a><a href=\"/#faq\">FAQ</a><a href=\"/#contact\">Contact</a></nav>",
      "<nav class=\"liens\" aria-label=\"Navigation principale\"><a href=\"/#parcours\">Le logiciel</a><a href=\"/#prevoyance\">Prévoyance</a><a href=\"/#reglementaire\">Réglementaire</a><a href=\"/#nouveautes\">Nouveautés</a><a href=\"/telechargement\">Téléchargement</a><a href=\"/#tarifs\">Tarifs</a></nav>"],
    ["S5 barre du haut : menu repliable des ecrans moyens et petits, apres les boutons",
      "<a class=\"dc-btn dc-btn--or\" href=\"/inscription.html\">Essai gratuit 30 j</a></div>\n",
      "<a class=\"dc-btn dc-btn--or\" href=\"/inscription.html\">Essai gratuit 30 j</a></div>\n    <details class=\"menu\"><summary><span>Menu</span></summary><nav aria-label=\"Navigation principale, menu\"><a href=\"/#parcours\">Le logiciel</a><a href=\"/#prevoyance\">Prévoyance</a><a href=\"/#reglementaire\">Réglementaire</a><a href=\"/#nouveautes\">Nouveautés</a><a href=\"/telechargement\">Téléchargement</a><a href=\"/#tarifs\">Tarifs</a><a href=\"/#questions\">Questions</a><a href=\"/#contact\">Contact</a><span class=\"sep\"></span><a href=\"https://app.ploutos-cgp.fr\">Se connecter</a></nav></details>\n"],
    ["S5 pied de page : lien Telechargement, comme sur l'accueil",
      " · <a href=\"/\">Accueil</a></p>",
      " · <a href=\"/\">Accueil</a> · <a href=\"/telechargement\">Téléchargement</a></p>"],
  ],
  'politique-confidentialite.html': [
    ["S2 pied commun : les dix pages du lot, en deux groupes",
      "<footer>\n  <div class=\"wrap\">\n",
      "<footer>\n  <div class=\"wrap\">\n    <nav class=\"pied-groupes\" aria-label=\"Les pages du site\">\n      <div><p>Le logiciel</p><ul><li><a href=\"/logiciel-cgp\">Logiciel CGP</a></li><li><a href=\"/bilan-patrimonial\">Bilan patrimonial</a></li><li><a href=\"/succession-assurance-vie\">Succession et assurance-vie</a></li><li><a href=\"/prevoyance\">Prévoyance</a></li><li><a href=\"/scenarios\">Scénarios</a></li><li><a href=\"/documents-reglementaires\">Documents réglementaires</a></li><li><a href=\"/calculs-rapides\">Calculs rapides</a></li></ul></div>\n      <div><p>Ploutos</p><ul><li><a href=\"/tarifs\">Tarifs</a></li><li><a href=\"/nouveautes\">Nouveautés</a></li><li><a href=\"/a-propos\">À propos</a></li></ul></div>\n    </nav>\n"],
    ["S5 barre du haut : les six liens de l'accueil (Le logiciel, Prevoyance, Reglementaire, Nouveautes, Telechargement, Tarifs)",
      "<nav class=\"liens\" aria-label=\"Navigation principale\"><a href=\"/#fonctionnalites\">Fonctionnalités</a><a href=\"/#tarifs\">Tarifs</a><a href=\"/#faq\">FAQ</a><a href=\"/#contact\">Contact</a></nav>",
      "<nav class=\"liens\" aria-label=\"Navigation principale\"><a href=\"/#parcours\">Le logiciel</a><a href=\"/#prevoyance\">Prévoyance</a><a href=\"/#reglementaire\">Réglementaire</a><a href=\"/#nouveautes\">Nouveautés</a><a href=\"/telechargement\">Téléchargement</a><a href=\"/#tarifs\">Tarifs</a></nav>"],
    ["S5 barre du haut : menu repliable des ecrans moyens et petits, apres les boutons",
      "<a class=\"dc-btn dc-btn--or\" href=\"/inscription.html\">Essai gratuit 30 j</a></div>\n",
      "<a class=\"dc-btn dc-btn--or\" href=\"/inscription.html\">Essai gratuit 30 j</a></div>\n    <details class=\"menu\"><summary><span>Menu</span></summary><nav aria-label=\"Navigation principale, menu\"><a href=\"/#parcours\">Le logiciel</a><a href=\"/#prevoyance\">Prévoyance</a><a href=\"/#reglementaire\">Réglementaire</a><a href=\"/#nouveautes\">Nouveautés</a><a href=\"/telechargement\">Téléchargement</a><a href=\"/#tarifs\">Tarifs</a><a href=\"/#questions\">Questions</a><a href=\"/#contact\">Contact</a><span class=\"sep\"></span><a href=\"https://app.ploutos-cgp.fr\">Se connecter</a></nav></details>\n"],
    ["S5 pied de page : lien Telechargement, comme sur l'accueil",
      " · <a href=\"/\">Accueil</a></p>",
      " · <a href=\"/\">Accueil</a> · <a href=\"/telechargement\">Téléchargement</a></p>"],
  ]
};
const META_TITRES_S5 = ['og:title', 'twitter:title'];
const PAGES_NOINDEX = ['merci.html', 'merci-contact.html', '404.html', 'maintenance.html'];
const ROBOTS_IA = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended'];
const INTERDITS = ['aggregateRating', 'review', 'reviewCount', 'ratingValue', 'ratingCount', 'bestRating', 'userCount', 'interactionStatistic', 'userInteractionCount'];
const MOIS = { janvier: '01', février: '02', mars: '03', avril: '04', mai: '05', juin: '06', juillet: '07', août: '08', septembre: '09', octobre: '10', novembre: '11', décembre: '12' };

let echecs = 0;
const ok = (cond, msg) => { if (!cond) echecs++; console.log((cond ? '  ok     ' : '  ECHEC  ') + msg); return cond; };
const titre = (t) => console.log('\n== ' + t + ' ==');

const lire = (f) => readFileSync(RACINE + f, 'utf8');
const depart = (f, ref = BASE) => execFileSync('git', ['show', `${ref}:${f}`], { cwd: RACINE, encoding: 'utf8', maxBuffer: 1 << 26 });
const departPage = (f) => BASES[f] ? execFileSync('git', ['show', BASES[f]], { cwd: RACINE, encoding: 'utf8', maxBuffer: 1 << 26 }) : depart(f);
const premiereDifference = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const ctx = (s) => JSON.stringify(s.slice(Math.max(0, i - 50), i + 70));
  return `position ${i}\n         attendu : ${ctx(a)}\n         trouve  : ${ctx(b)}`;
};
const ENT = [[/&nbsp;/g, ' '], [/&amp;/g, '&'], [/&lt;/g, '<'], [/&gt;/g, '>'], [/&quot;/g, '"'], [/&#39;|&apos;/g, "'"]];
const decoder = (s) => ENT.reduce((a, [re, to]) => a.replace(re, to), s);
const norm = (s) => decoder(s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
// texte tel qu'un navigateur l'affiche : une balise de bloc separe les mots, une balise en ligne (a, strong, span...) non
const BLOC = /<\/?(?:h[1-6]|p|ul|ol|li|div|table|thead|tbody|tr|td|th|br|article|section|header|footer|main|nav|button|form|label|figure|figcaption|dl|dt|dd|details|summary|aside)\b[^>]*>/gi;
const txt = (h) => norm(h.replace(BLOC, ' ').replace(/<[^>]+>/g, ''));
const visible = (html) => txt(html.slice(html.search(/<body/i)).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' '));
const attr = (tag, n) => { const m = tag.match(new RegExp(String.raw`\b${n}\s*=\s*(?:"([^"]*)"|'([^']*)')`, 'i')); return m ? (m[1] ?? m[2]) : undefined; };
const tete = (html) => html.slice(0, html.search(/<\/head>/i));
const metas = (html) => [...tete(html).matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
const meta = (html, cle) => metas(html).filter((m) => attr(m, 'name') === cle || attr(m, 'property') === cle).map((m) => attr(m, 'content'));
const liens = (html) => [...tete(html).matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
const blocsLd = (html) => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
const urlAttendue = (f) => ORIGINE + (f === 'index.html' ? '/' : '/' + f.replace(/\.html$/, ''));
const cles = (o, acc = new Set()) => { if (Array.isArray(o)) o.forEach((x) => cles(x, acc)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { acc.add(k); cles(v, acc); } return acc; };
const dimensionsPng = (f) => { const b = readFileSync(RACINE + f); return b.slice(1, 4).toString() === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };

// ---------------------------------------------------------------- 1. donnees structurees
titre('1. donnees structurees');
const graphe = {};
for (const f of [...new Set([...PAGES_INDEXABLES, ...ECRITES, ...PAGES_NOINDEX])]) {
  const blocs = blocsLd(lire(f));
  let valide = true; const parses = [];
  for (const b of blocs) { try { parses.push(JSON.parse(b)); } catch (e) { valide = false; console.log('      ' + f + ' : ' + e.message); } }
  ok(valide, `${f} : ${blocs.length} bloc(s) ld+json, ${valide ? 'tous lisibles par JSON.parse' : 'JSON INVALIDE'}`);
  graphe[f] = parses;
}
const types = (f) => (graphe[f][0]?.['@graph'] || []).map((n) => n['@type']);
{
  const f = 'index.html', html = lire(f), t = types(f), vis = visible(html);
  ok(graphe[f].length === 1, 'index.html : un seul bloc ld+json');
  ok(JSON.stringify(t) === JSON.stringify(['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage']), 'index.html : un seul @graph = ' + JSON.stringify(t));
  const g = graphe[f][0]['@graph'];
  const org = g.find((n) => n['@type'] === 'Organization'), web = g.find((n) => n['@type'] === 'WebSite');
  const sw = g.find((n) => n['@type'] === 'SoftwareApplication'), faq = g.find((n) => n['@type'] === 'FAQPage');

  // FAQPage = texte visible
  // S5 : la FAQ (« Les vraies questions ») est faite de <details> : question dans <summary>, reponse dans div.faq-a
  const iFaq = html.indexOf('id="faq"'), sect = html.slice(iFaq, html.indexOf('</section>', iFaq));
  const visibles = [...sect.matchAll(/<details\b[^>]*><summary>([\s\S]*?)<\/summary><div class="faq-a">([\s\S]*?)<\/div><\/details>/g)].map((m) => ({ q: txt(m[1]), a: txt(m[2]) }));
  ok(iFaq > 0 && (sect.match(/<details\b/g) || []).length === visibles.length, `FAQ visible : ${visibles.length} questions lues, autant que de <details> dans la section`);
  const dedans = faq.mainEntity.map((e) => ({ q: norm(e.name), a: txt(e.acceptedAnswer.text) }));
  ok(visibles.length > 0 && visibles.length === dedans.length, `FAQPage : ${dedans.length} questions, ${visibles.length} visibles`);
  visibles.forEach((v, i) => ok(dedans[i] && v.q === dedans[i].q && v.a === dedans[i].a, `FAQPage Q${i + 1} : question et reponse identiques au texte visible`));

  // garde-fous : ni note, ni avis, ni compteur, ni regime de taxe
  const k = cles(graphe[f][0]);
  ok(!INTERDITS.some((x) => k.has(x)), 'aucune cle de note, d\'avis ni de compteur d\'utilisateurs (' + INTERDITS.filter((x) => k.has(x)).join(', ') + ')');

  // Organization : rien d'absent du site
  ok(org.legalName === 'EcoPatrimoine Conseil' && org.name === 'EcoPatrimoine Conseil', 'Organization : nom et legalName');
  const cgu = visible(lire('cgu.html'));
  const adr = org.address;
  ok(cgu.includes(`${adr.streetAddress}, ${adr.postalCode} ${adr.addressLocality}`) && adr.addressCountry === 'FR', `Organization : adresse « ${adr.streetAddress}, ${adr.postalCode} ${adr.addressLocality} » presente a l'article 1 des CGU`);
  ok(cgu.includes(org.identifier.value) && /RCS/.test(cgu) && org.identifier.name === 'RCS Perpignan', `Organization : immatriculation « ${org.identifier.name} ${org.identifier.value} » presente a l'article 1 des CGU`);
  ok(vis.includes(org.email), 'Organization : e-mail affiche sur la page');
  for (const u of org.sameAs) ok(html.includes(`href="${u}`), `Organization : sameAs ${u} est un lien affiche sur la page`);
  ok(web.url === ORIGINE + '/' && web.inLanguage === 'fr' && web.publisher['@id'] === org['@id'], 'WebSite : url, langue, editeur');

  // SoftwareApplication : tout vient de la page
  ok(sw.url === ORIGINE + '/' && sw.inLanguage === 'fr' && sw.publisher['@id'] === org['@id'], 'SoftwareApplication : url, langue, editeur');
  ok(sw.image === ORIGINE + '/og-image.png' && existsSync(RACINE + 'og-image.png'), 'SoftwareApplication : image = og-image.png (existe)');
  ok(sw.featureList.length > 0 && sw.featureList.every((x) => vis.includes(norm(x))), `featureList : ${sw.featureList.length} fonctions, toutes presentes dans le texte visible`);
  // captures de l'ancienne interface retirees (S3, decision S5 A) : aucune capture declaree ni affichee
  ok(sw.screenshot === undefined, 'SoftwareApplication : aucune capture declaree (captures de l\'ancienne interface retirees)');
  ok(!/capture-[a-z-]+\.png|float-epargne/.test(html), 'index.html : aucune image de l\'ancienne interface (capture-*.png, float-epargne.png)');
  ok(sw.offers.length === 2, 'SoftwareApplication : 2 offres');
  for (const o of sw.offers) {
    ok(vis.includes(norm(o.name)) && html.includes(`href="${o.url}"`) && o.priceCurrency === 'EUR' && o.priceSpecification?.price === o.price && ['MON', 'ANN'].includes(o.priceSpecification?.unitCode),
      `offre « ${o.name} » : nom affiche, lien de souscription affiche, priceSpecification coherente (${o.price} EUR, ${o.priceSpecification?.unitCode})`);
    ok(vis.includes(`${o.price} € HT`) && o.priceSpecification?.valueAddedTaxIncluded === false,
      `offre « ${o.name} » : prix affiche hors taxes (« ${o.price} € HT ») et priceSpecification.valueAddedTaxIncluded = false`);
  }

  // audience : une seule valeur, la phrase des cibles telle qu'affichee (S1-bis)
  const pCibles = html.match(/<p class="about-cibles">([\s\S]*?)<\/p>/);
  ok(pCibles && txt(pCibles[1]) === CIBLES && vis.includes(CIBLES), 'paragraphe des cibles affiche, mot pour mot (section « A propos »)');
  ok(sw.audience?.['@type'] === 'Audience' && typeof sw.audience.audienceType === 'string' && norm(sw.audience.audienceType) === CIBLES && vis.includes(norm(sw.audience.audienceType)),
    'SoftwareApplication.audience : un noeud Audience dont audienceType = la phrase des cibles affichee');
  // description : reprend les cibles (texte arrete par David). Egalite avec le texte exact ; les termes sont controles plus bas.
  ok(sw.description === SW_DESCRIPTION, 'SoftwareApplication.description = le texte arrete (CGP, CIF, courtiers et agents d\'assurance : bilan, succession, prevoyance, documents reglementaires)');

  // titre, description et balises de partage (S1-bis)
  const titreHtml = txt((html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1]);
  ok(titreHtml === ACCUEIL_TITRE && [...titreHtml].length <= 60, `index.html : <title> = « ${ACCUEIL_TITRE} » (${[...titreHtml].length} caracteres, 60 au plus)`);
  const desc = meta(html, 'description');
  ok(desc.length === 1 && norm(desc[0]) === ACCUEIL_DESCRIPTION && [...norm(desc[0])].length <= 155, `index.html : meta description = le texte demande (${desc[0] ? [...norm(desc[0])].length : 0} caracteres, 155 au plus)`);
  for (const [cle, attendu] of [['og:title', ACCUEIL_TITRE], ['twitter:title', ACCUEIL_TITRE], ['og:description', ACCUEIL_DESCRIPTION], ['twitter:description', ACCUEIL_DESCRIPTION]]) {
    const v = meta(html, cle);
    ok(v.length === 1 && norm(v[0]) === attendu, `index.html : ${cle} aligne sur ${cle.endsWith('title') ? 'le titre' : 'la description'}`);
  }

  // chaque terme significatif de la description de SoftwareApplication et de la meta description figure dans le texte affiche
  // de la page (mot entier, casse ignoree, accents respectes) : un terme annonce dans les donnees structurees ou les balises de
  // partage doit etre ecrit sur la page. Termes = mots (lettres, chiffres) hors mots vides grammaticaux.
  const MOTS_VIDES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'et', 'ou', 'pour', 'à', 'au', 'aux', 'un', 'une', 'en', 'sur', 'par', 'dans', 'avec', 'sans']);
  const motsDe = (s) => (norm(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
  const affiches = new Set(motsDe(vis));
  for (const [nom, phrase] of [['SoftwareApplication.description', sw.description || ''], ['meta description', desc[0] || '']]) {
    const termes = [...new Set(motsDe(phrase).filter((m) => !MOTS_VIDES.has(m)))], absents = termes.filter((t) => !affiches.has(t));
    ok(termes.length > 0 && !absents.length, `${nom} : chaque terme significatif figure dans le texte affiche, casse ignoree (${termes.length} termes ; absents : ${absents.join(', ') || 'aucun'})`);
  }
}
for (const f of ['cgu.html', 'dpa.html', 'politique-confidentialite.html']) {
  const html = lire(f), g = graphe[f][0]?.['@graph'] || [];
  ok(JSON.stringify(types(f)) === JSON.stringify(['WebPage', 'BreadcrumbList']) && graphe[f].length === 1, `${f} : un @graph WebPage + BreadcrumbList`);
  const wp = g.find((n) => n['@type'] === 'WebPage'), bc = g.find((n) => n['@type'] === 'BreadcrumbList');
  if (!wp || !bc) continue;
  const verBalise = html.match(/<p class="ver"([^>]*)>([\s\S]*?)<\/p>/);
  const h1 = txt(html.match(/<h1>([\s\S]*?)<\/h1>/)[1]), ver = txt(verBalise[2]), provisoire = /\bdata-version-provisoire\b/.test(verBalise[1]);
  const d = ver.match(/(\d+|1er)\s+([a-zéûè]+)\s+(\d{4})/); const date = d ? `${d[3]}-${MOIS[d[2]]}-${String(parseInt(d[1], 10)).padStart(2, '0')}` : null;
  ok(wp.name === h1, `${f} : WebPage.name = titre affiche « ${h1} »`);
  ok(wp.description === norm(meta(html, 'description')[0]), `${f} : WebPage.description = meta description`);
  if (provisoire) ok(wp.dateModified === DATE_PROVISOIRE && ver === VERSION_PROVISOIRE, `${f} : version provisoire coherente : attribut data-version-provisoire, ligne « ${ver} », dateModified ${wp.dateModified} (provisoire attendue : ${DATE_PROVISOIRE})`);
  else ok(wp.dateModified === date && wp.dateModified !== DATE_PROVISOIRE && (f !== 'cgu.html' || date >= DATE_PLANCHER),
    `${f} : dateModified ${wp.dateModified} = date de version affichee (${date})` + (f === 'cgu.html' ? `, au plus tot le ${DATE_PLANCHER}` : ''));
  // espaces insecables a l'interieur des guillemets du texte juridique (la gate de texte normalise les espaces et ne les voit pas)
  const feuille = (html.match(/<article class="feuille">([\s\S]*?)<\/article>/) || [, ''])[1];
  const guillemets = (feuille.match(/[«»]/g) || []).length, mauvais = [...feuille.matchAll(/«(?!&nbsp;| )|(?<!&nbsp;| )»/g)].length;
  ok(mauvais === 0 && (f !== 'cgu.html' || guillemets > 0), `${f} : guillemets « » : espace insecable a l'interieur partout (${guillemets} guillemets, ${mauvais} avec une espace ordinaire ou sans espace)`);
  ok(wp.url === urlAttendue(f) && wp.isPartOf?.['@id'] === ORIGINE + '/#website' && wp.isPartOf?.['@type'] === 'WebSite', `${f} : url et isPartOf (WebSite)`);
  ok(wp.breadcrumb?.['@id'] === bc['@id'], `${f} : breadcrumb relie au BreadcrumbList`);
  const it = bc.itemListElement || [];
  ok(it.length === 2 && it[0].position === 1 && it[0].name === 'Accueil' && it[0].item === ORIGINE + '/' && it[1].position === 2 && it[1].name === h1 && it[1].item === urlAttendue(f) && visible(html).includes('Accueil'), `${f} : fil d'Ariane Accueil › ${h1}`);
  const k = cles(graphe[f][0]);
  ok(!INTERDITS.some((x) => k.has(x)), `${f} : aucune cle interdite`);
}

// Telechargement (S5) : WebPage + BreadcrumbList ; nom = titre affiche, description = meta, fil d'Ariane Accueil > titre ;
// le bouton Windows pointe sur la derniere version publiee (lien natif, enrichi par ploutos-site.js) ; aucune promesse de
// telephone : l'application n'est pas prevue pour le telephone (message de GardePetitEcran.tsx ; sa regle bloque sous 768 px, un grand
// telephone en paysage passe : ne pas ecrire qu'elle « ne s'ouvre pas »).
{
  const f = 'telechargement.html', html = lire(f), g = graphe[f][0]?.['@graph'] || [];
  const wp = g.find((n) => n['@type'] === 'WebPage'), bc = g.find((n) => n['@type'] === 'BreadcrumbList');
  const h1 = txt((html.match(/<h1>([\s\S]*?)<\/h1>/) || [, ''])[1]), vis = visible(html);
  ok(graphe[f].length === 1 && JSON.stringify(types(f)) === JSON.stringify(['WebPage', 'BreadcrumbList']), `${f} : un @graph WebPage + BreadcrumbList`);
  ok(wp && wp.name === h1 && wp.description === norm(meta(html, 'description')[0]) && wp.url === urlAttendue(f) && wp.isPartOf?.['@id'] === ORIGINE + '/#website', `${f} : WebPage.name = titre affiche « ${h1} », description = meta, url, isPartOf`);
  const it = bc?.itemListElement || [];
  ok(wp?.breadcrumb?.['@id'] === bc?.['@id'] && it.length === 2 && it[0].item === ORIGINE + '/' && it[1].name === h1 && it[1].item === urlAttendue(f), `${f} : fil d'Ariane Accueil › ${h1}`);
  ok(/<a class="btn o" id="btn-windows" href="https:\/\/github\.com\/Ecopatrimoine\/ploutos-releases\/releases\/latest">/.test(html), `${f} : bouton Windows vers la derniere version publiee (ploutos-releases, releases/latest)`);
  ok(!/iPhone|smartphone/i.test(vis) && vis.includes('Il n\'est pas prévu pour le téléphone'), `${f} : aucun iPhone ni smartphone promis ; la regle du telephone est ecrite`);
  for (const t of META_TITRES_S5) ok(meta(html, t).length === 1 && norm(meta(html, t)[0]) === norm((html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1]), `${f} : ${t} = <title>`);
  for (const t of ['og:description', 'twitter:description']) ok(meta(html, t).length === 1 && norm(meta(html, t)[0]) === norm(meta(html, 'description')[0]), `${f} : ${t} = meta description`);
}

// ---------------------------------------------------------------- 2. indexation et partage
titre('2. indexation et balises de partage');
const [lOg, hOg] = dimensionsPng('og-image.png') || [0, 0];
ok(lOg === 1200 && hOg === 630, `og-image.png : ${lOg} x ${hOg} px (1200 x 630 attendu)`);
for (const f of PAGES_INDEXABLES) {
  const html = lire(f), c = liens(html).filter((l) => attr(l, 'rel') === 'canonical').map((l) => attr(l, 'href'));
  const rb = meta(html, 'robots').join(' ');
  ok(c.length === 1 && c[0] === urlAttendue(f), `${f} : une seule canonique, vers elle-meme (${c.join(' , ') || 'aucune'})`);
  ok(!/noindex/i.test(rb), `${f} : indexable (robots : ${rb || 'pas de balise'})`);
  ok(meta(html, 'og:image:width')[0] === String(lOg) && meta(html, 'og:image:height')[0] === String(hOg) && meta(html, 'og:locale')[0] === 'fr_FR' && meta(html, 'og:site_name')[0] === 'Ploutos' && meta(html, 'og:image').length === 1,
    `${f} : og:image:width/height = ${lOg}x${hOg}, og:locale fr_FR, og:site_name Ploutos`);
  ok(meta(html, 'og:url')[0] === urlAttendue(f), `${f} : og:url = canonique`);
}
for (const f of PAGES_NOINDEX) ok(/noindex/i.test(meta(lire(f), 'robots').join(' ')), `${f} : noindex`);
// S4 : la description de l'inscription n'annonce plus de duree ; texte exact sur les trois balises
for (const cle of ['description', 'og:description', 'twitter:description']) { const v = meta(lire('inscription.html'), cle); ok(v.length === 1 && norm(v[0]) === INSCRIPTION_DESCRIPTION, `inscription.html : ${cle} = le texte arrete (aucune duree annoncee)`); }

// ---------------------------------------------------------------- 3. sitemap
titre('3. sitemap.xml');
const sitemap = lire('sitemap.xml');
let regenere = null;
try { regenere = genererSitemap(); } catch (e) { ok(false, 'regeneration impossible : ' + e.message); }
if (regenere !== null) ok(sitemap === regenere, 'sitemap.xml identique a ce que regenere scripts/sitemap.mjs' + (sitemap === regenere ? '' : ' (relancer : node scripts/sitemap.mjs, apres avoir committe les pages)'));
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok(JSON.stringify(locs) === JSON.stringify(PAGES_INDEXABLES.map(urlAttendue)), `sitemap.xml : ${locs.length} URL = les pages indexables (${locs.map((u) => u.replace(ORIGINE, '') || '/').join(' ')})`);
ok(!/changefreq|priority/.test(sitemap), 'sitemap.xml : ni changefreq ni priority');
ok([...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].every((m) => /^\d{4}-\d{2}-\d{2}$/.test(m[1])) && (sitemap.match(/<lastmod>/g) || []).length === locs.length, 'sitemap.xml : un lastmod AAAA-MM-JJ par URL');
for (const f of PAGES_NOINDEX) ok(!sitemap.includes('/' + f.replace(/\.html$/, '') + '<') && !sitemap.includes(f), `${f} (noindex) : absente du plan du site`);

// ---------------------------------------------------------------- 4. robots.txt
titre('4. robots.txt');
const robots = lire('robots.txt');
const lignes = robots.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
ok(lignes.filter((l) => /^sitemap\s*:/i.test(l)).length === 1 && lignes.includes(`Sitemap: ${ORIGINE}/sitemap.xml`), 'un seul Sitemap : ' + ORIGINE + '/sitemap.xml');
ok(!lignes.some((l) => /^disallow\s*:/i.test(l)), 'aucune ligne Disallow');
const groupes = []; let cour = null;
for (const l of lignes) { const m = l.match(/^(user-agent|allow|disallow|sitemap)\s*:\s*(.*)$/i); if (!m) continue; const k = m[1].toLowerCase(); if (k === 'user-agent') { if (!cour || cour.regles.length) { cour = { agents: [], regles: [] }; groupes.push(cour); } cour.agents.push(m[2]); } else if (k !== 'sitemap' && cour) cour.regles.push(l); }
ok(groupes.some((g) => g.agents.length === 1 && g.agents[0] === '*' && g.regles.includes('Allow: /')), 'groupe general conserve : User-agent: * / Allow: /');
const gIA = groupes.find((g) => !g.agents.includes('*'));
ok(gIA && JSON.stringify([...gIA.agents].sort()) === JSON.stringify([...ROBOTS_IA].sort()) && JSON.stringify(gIA.regles) === JSON.stringify(['Allow: /']), `groupe des moteurs a intelligence artificielle : ${gIA ? gIA.agents.length : 0} noms = la liste confirmee, Allow: / seul`);

// ---------------------------------------------------------------- 5. llms.txt
titre('5. llms.txt');
ok(existsSync(RACINE + 'llms.txt'), 'llms.txt existe');
if (existsSync(RACINE + 'llms.txt')) {
  const llms = lire('llms.txt');
  ok(llms.startsWith('# Ploutos\n') && !llms.startsWith('﻿') && llms.endsWith('\n'), 'llms.txt : Markdown UTF-8 sans BOM, titre « # Ploutos », fin de ligne finale');
  const cibles = [...llms.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
  ok(cibles.length > 0 && cibles.every((u) => locs.includes(u)), `llms.txt : ${cibles.length} liens, tous dans le plan du site`);
  const ligneLlms = llms.split('\n');
  ok(/\bHT\b/.test(llms) && !/\bTTC\b|toutes taxes/i.test(llms), 'llms.txt : prix hors taxes (« HT »), aucun « TTC » ni « toutes taxes »');
  ok(ligneLlms.includes('- Prix : 50 € HT par mois ou 500 € HT par an, un seul plan tout compris (TVA non applicable, art. 293 B du CGI). Essai gratuit de 30 jours, sans carte bancaire.'),
    'llms.txt : ligne Prix exacte (50 € HT par mois ou 500 € HT par an, TVA non applicable art. 293 B du CGI)');
  ok(ligneLlms.includes("- Public : CGP indépendants et cabinets de conseil en gestion de patrimoine, CIF, courtiers en assurance, agents d'assurance, sociétés d'assurance, agents immobiliers."),
    'llms.txt : ligne Public exacte (CGP, CIF, courtiers, agents d\'assurance, societes d\'assurance, agents immobiliers)');
  ok(llms.includes("pour les conseillers en gestion de patrimoine (CGP), les conseillers en investissements financiers (CIF), les courtiers et agents d'assurance, les sociétés d'assurance et les agents immobiliers. Il couvre"),
    'llms.txt : premiere phrase avec la liste des cibles');
}

// ---------------------------------------------------------------- 6. texte visible
titre(`6. texte visible : corps des pages identique a ${BASE} (ou a leur base S5, BASES), hors differences declarees`);
const corpsDe = (h) => h.slice(h.search(/<body/i));
for (const f of PAGES_INDEXABLES) {
  const liste = DIFFERENCES[f] || [];
  const a = corpsDe(departPage(f)), b = corpsDe(lire(f)), ref = BASES[f] ? 'sa base (' + BASES[f].slice(0, 7) + ')' : BASE;
  let attendu = a, applicables = true;
  for (const [nom, de, vers, variante] of liste) {
    const n = a.split(de).length - 1;
    ok(n === 1, `${f} : difference declaree « ${nom} » : fragment de depart present une seule fois dans ${ref} (${n})`);
    // arrivee : celle de base, ou la forme admise par la variante, lue dans le fichier courant (null : on attend celle de base)
    const arrivee = (variante && !b.includes(vers) && variante(b)) || vers;
    if (n === 1) attendu = attendu.replace(de, () => arrivee); else applicables = false;
  }
  const egal = applicables && attendu === b;
  ok(egal, `${f} : du <body au dernier octet, identique a ${ref}` + (liste.length ? ` + ${liste.length} difference(s) declaree(s), aucune autre` : ', aucune difference'));
  if (applicables && !egal) console.log('         ' + premiereDifference(attendu, b));
}
for (const f of PAGES_NOINDEX) ok(depart(f) === lire(f), `${f} : fichier entier inchange`);

// ---------------------------------------------------------------- 7. configuration
titre('7. configuration (_headers, _redirects, netlify.toml)');
const hdr = lire('_headers'), hdrBase = depart('_headers', BASE_CONFIG);
ok(hdr.startsWith(hdrBase), '_headers : politiques de securite (CSP) intactes, fichier de depart = prefixe exact');
ok(/\n\/fonts\/\*\n  Cache-Control: public, max-age=31536000, immutable\n/.test(hdr), '_headers : /fonts/* en un an, immutable');
ok(/\n\/img\/\*\n  Cache-Control: public, max-age=604800\n/.test(hdr) && !/\/img\/\*\n  Cache-Control:[^\n]*immutable/.test(hdr), '_headers : /img/* en une semaine, sans immutable');
const red = lire('_redirects');
ok(/^\/docs\/\*\s+\/404\.html\s+404!/m.test(red) && /^\/scripts\/\*\s+\/404\.html\s+404!/m.test(red), '_redirects : /docs/* et /scripts/* renvoient la 404 de marque (404!)');
const toml = lire('netlify.toml');
const commande = (toml.match(/^\s*command\s*=\s*"([^"]*)"/m) || [])[1];
ok(commande === 'rm -rf docs scripts', `netlify.toml : commande de build « ${commande} »`);

// ---------------------------------------------------------------- 8. publication
titre('8. publication : build simulé sur une copie');
if (process.argv.includes('--sans-publication')) console.log('  (ignore : --sans-publication)');
else {
  const tmp = mkdtempSync(join(tmpdir(), 'ploutos-publication-'));
  try {
    const fichiers = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: RACINE, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean);
    for (const f of fichiers) if (existsSync(RACINE + f)) { mkdirSync(dirname(join(tmp, f)), { recursive: true }); cpSync(RACINE + f, join(tmp, f)); }
    ok(existsSync(join(tmp, 'docs')) && existsSync(join(tmp, 'scripts')), `copie du depot : ${fichiers.length} fichiers, docs/ et scripts/ presents avant le build`);
    // Simulation sans shell : seule la forme « rm -rf <noms> » est acceptee, executee par Node dans la copie.
    const m = (commande || '').match(/^rm -rf((?: [A-Za-z0-9_-][A-Za-z0-9_.-]*)+)$/);
    ok(Boolean(m), `build simule : la commande « ${commande} » est de la forme « rm -rf <noms> » (seule forme simulee)`);
    if (m) for (const nom of m[1].trim().split(' ')) rmSync(join(tmp, nom), { recursive: true, force: true });
    ok(!existsSync(join(tmp, 'docs')) && !existsSync(join(tmp, 'scripts')), 'apres le build : ni docs/ ni scripts/ dans la copie publiee');
    ok(['index.html', 'robots.txt', 'llms.txt', 'sitemap.xml', 'ploutos-doc.css', '_headers', '_redirects'].every((f) => existsSync(join(tmp, f))), 'apres le build : robots.txt, llms.txt, sitemap.xml, _headers, _redirects et les pages sont publies');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

// ---------------------------------------------------------------- 9. mention de franchise en base de TVA
titre('9. mention de franchise en base de TVA : presente partout ou nulle part');
{
  const fichiers = Object.keys(MARQUEURS_FRANCHISE);
  const texteDe = (f) => (f.endsWith('.html') ? visible(lire(f)) : lire(f));
  const present = Object.fromEntries(fichiers.map((f) => [f, texteDe(f).includes(MARQUEURS_FRANCHISE[f])]));
  const avec = fichiers.filter((f) => present[f]), sans = fichiers.filter((f) => !present[f]);
  const etat = !sans.length ? 'PRESENTE PARTOUT' : !avec.length ? 'ABSENTE PARTOUT' : 'ETAT MIXTE';
  ok(!avec.length || !sans.length, `mention de franchise : ${etat} (presente : ${avec.join(', ') || 'aucun fichier'} ; absente : ${sans.join(', ') || 'aucun fichier'})`);
  // aucune variante : toute mention de franchise ailleurs que dans un des trois marqueurs exacts echoue
  const approx = /293\s*B|franchise en base/i;
  const variantes = [...new Set([...PAGES_INDEXABLES, ...ECRITES, ...PAGES_NOINDEX, 'llms.txt'])].filter((f) => approx.test(texteDe(f)) && !present[f]);
  ok(!variantes.length, `mention de franchise : aucune formulation alteree ni ajoutee ailleurs (${variantes.join(', ') || 'rien trouve'})`);
  const fiche = existsSync(RACINE + FICHE_SORTIE) ? lire(FICHE_SORTIE) : '';
  ok(fiche !== '' && fichiers.every((f) => fiche.includes(MARQUEURS_FRANCHISE[f])), `${FICHE_SORTIE} : existe et cite les ${fichiers.length} mentions de franchise, telles qu'ecrites aujourd'hui`);
  for (const f of ECRITES.filter((x) => visible(lire(x)).includes('€ HT'))) ok(f in MARQUEURS_FRANCHISE && present[f] && fiche.includes(f), `${f} : affiche un prix, porte la mention de franchise, citee dans ${FICHE_SORTIE}`);
  if (!sans.length) {
    const cgu9 = visible(lire('cgu.html')), accueil9 = visible(lire('index.html')), llms9 = lire('llms.txt');
    ok(cgu9.includes('exprimés hors taxes') && !/toutes taxes comprises/i.test(cgu9), 'franchise : CGU article 6 « exprimés hors taxes », aucune « toutes taxes comprises »');
    ok(accueil9.includes('Prix hors taxes.') && !/\bTTC\b|toutes taxes/i.test(accueil9), 'franchise : accueil « Prix hors taxes. », aucun « TTC »');
    ok(/\bHT\b/.test(llms9) && !/\bTTC\b|toutes taxes/i.test(llms9), 'franchise : llms.txt « HT », aucun « TTC »');
  }
}

// ---------------------------------------------------------------- 10. date de version provisoire
titre(`10. date de version provisoire des CGU (${RELEASE ? 'mode --release : echec' : 'avertissement, echoue avec --release'})`);
let avertissements = 0;
{
  const html = lire('cgu.html');
  const provisoires = [];
  if (/\bdata-version-provisoire\b/.test(html)) provisoires.push('cgu.html : attribut data-version-provisoire sur la ligne de version');
  if (new RegExp(`"dateModified"\\s*:\\s*"${DATE_PROVISOIRE}"`).test(html)) provisoires.push(`cgu.html : dateModified = ${DATE_PROVISOIRE} (valeur provisoire)`);
  if (visible(html).includes('[date de mise en ligne]')) provisoires.push('cgu.html : « [date de mise en ligne] » affiche dans la ligne de version');
  if (!provisoires.length) ok(true, 'aucune date de version provisoire : les CGU portent une date de mise en ligne');
  for (const p of provisoires) {
    if (RELEASE) ok(false, p + ' : la mise en ligne exige une date de version posee');
    else { avertissements++; console.log('  AVERTISSEMENT  ' + p + ' (echoue avec --release)'); }
  }
}

// ---------------------------------------------------------------- 12. parcours de paiement et d inscription (lot S5)
titre("12. paiement et inscription : rien n a change depuis fb60c83 (fin du lot S4)");
{
  const REF = "fb60c83";
  // toute adresse buy.stripe.com de la page (lien affiche et donnees structurees) ; ensemble identique a celui de REF
  const stripe = (h) => [...new Set([...h.matchAll(/https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+/g)].map((m) => m[0]))].sort();
  const avant = stripe(depart("index.html", REF)), apres = stripe(lire("index.html"));
  ok(avant.length === 2 && JSON.stringify(apres) === JSON.stringify(avant), "liens de paiement Stripe : les deux memes adresses qu en " + REF + " (" + apres.join(" , ") + ")");
  ok(avant.every((u) => (lire("index.html").match(new RegExp('href="' + u.replace(/[.\/]/g, "\\$&") + '"', "g")) || []).length === 1), "liens de paiement Stripe : chacun affiche une fois comme lien de souscription");
  ok(depart("inscription.js", REF) === lire("inscription.js"), "inscription.js : identique a " + REF + ", octet pour octet");
  const form = (h) => (h.match(/<form id="form-register"[\s\S]*?<\/form>/) || [""])[0];
  ok(form(lire("inscription.html")) !== "" && form(depart("inscription.html", REF)) === form(lire("inscription.html")), "formulaire d inscription : identique a " + REF + ", octet pour octet");
  if (ECRITES.includes("tarifs.html")) ok(JSON.stringify(stripe(lire("tarifs.html"))) === JSON.stringify(avant), "tarifs.html : les deux memes liens de paiement que l accueil, aucun autre");
}

// ---------------------------------------------------------------- 11. decisions S7 a S15 (lot S5)
titre('11. decisions S7 a S15 : phrases retirees, formules gardees mot pour mot');
{
  // Phrases retirees en S3 et S4, plus celles que la maquette 41g portait et que l'application dement (S5). Recherche dans le
  // texte affiche (casse ignoree) de l'accueil, de la page Telechargement et de llms.txt. Une seule exception decidee :
  // « 100 % » pour les couleurs (« Les couleurs sont 100 % personnalisables »).
  const PHRASES_RETIREES = [
    /\b8 modules\b/i, /rapport patrimonial/i, /\b7 pages\b/i, /comparez plusieurs sc[eé]narios/i, /en temps r[eé]el/i, /en un clic/i, /\b1 clic\b/i,
    /application native/i, /pas en quelques heures/i, /gagner des heures/i, /moins de 5 minutes/i, /\b2 minutes\b/i, /rejoignez les premiers/i,
    /toujours [àa] jour/i, /instantan[eé]/i, /pleinement/i, /tous les calculs fiscaux/i, /acc[eè]s prioritaire/i, /support e-?mail d[eé]di[eé]/i,
    /influence sur la roadmap/i, /l'absence d'outils/i, /trop chers/i, /solution enterprise/i, /calculs (fiables|justes)/i, /\bACPR\b/,
    /donn[eé]es chez vous/i, /mise [àa] jour [àa] chaque [eé]volution r[eé]glementaire/i, /aide (contextuelle )?sur chaque champ(?! difficile)/i,
    /moteur v[eé]rifi[eé]/i, /\biPhone\b/i, /\bsign[eé]\b/i, /frais de notaire/i, /aucune r[eè]gle de calcul n'a chang[eé]/i, /\[[^\]]*date/i,
    /\bet mes donn[eé]es chez vous/i, /en (moins de )?\d+ ?min(utes)?\b(?! de d[eé]mo)/i
  ];
  const separe = (h) => norm(decoder(h.slice(h.search(/<body/i)).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')));
  const AUTORISE_100 = 'Les couleurs sont 100 % personnalisables';
  for (const f of ['index.html', 'telechargement.html', 'llms.txt', ...ECRITES]) {
    // chaque balise, meme en ligne, separe les mots : « <b>iPad et iPhone</b><span>Installable » ne doit pas coller en « iPhoneInstallable »
    const v = f.endsWith('.html') ? separe(lire(f)) : lire(f);
    const trouves = PHRASES_RETIREES.filter((re) => re.test(v)).map(String);
    ok(!trouves.length, `${f} : aucune phrase retiree (${PHRASES_RETIREES.length} motifs ; trouves : ${trouves.join(' ') || 'aucun'})`);
    const cent = (v.match(/100 ?%/g) || []).length, permis = v.split(AUTORISE_100).length - 1;
    ok(cent === permis, `${f} : « 100 % » seulement pour les couleurs (${cent} occurrence(s), ${permis} permise(s))`);
  }
  const vis = visible(lire('index.html'));
  // S7 : la question sur les textes cites et sa reponse, telles que le lot S4 les a ecrites
  ok(vis.includes("Quels textes les documents réglementaires citent-ils ? La lettre de mission cite les articles L.521-2, L.521-4 et L.512-7 du Code des assurances, et l'article L.616-1 du Code de la consommation. Le document d'entrée en relation cite l'article L.521-2 et la directive sur la distribution d'assurances (DDA), la fiche de conseil renvoie à la DDA et au Code des assurances, la déclaration d'adéquation à la directive MIF II. Ploutos vous aide à produire ces documents ; il ne certifie pas leur conformité, qui reste de votre responsabilité de conseiller."),
    'S7 : question « Quels textes les documents reglementaires citent-ils ? » et sa reponse S4, mot pour mot');
  ok(/installation guidée/i.test(vis) && /Installation guidée|suivez les étapes/.test(visible(lire('telechargement.html'))), 'S8 : « installation guidee » (accueil) et etapes de l\'installateur (Telechargement)');
  ok(vis.includes('Un bilan patrimonial complet, en quelques minutes'), 'S9 : accroche « Un bilan patrimonial complet, en quelques minutes » (portee aussi par og-image.png, controle visuel)');
  ok(vis.includes('Données d\'abord chez vous'), 'S14 A : « Donnees d\'abord chez vous »');
  ok(vis.includes('Préparez vos rendez-vous en quelques minutes'), 'appel final : titre du lot S4 « Preparez vos rendez-vous en quelques minutes »');
  ok(!/Accès prioritaire|Support email dédié|roadmap/i.test(vis), 'S13 A : aucun des trois avantages retires du plan annuel');
  ok(vis.includes('20 % de remise') && !/stripe[^.]*remise|remise[^.]*stripe/i.test(vis), 'remise de 20 % a partir de quatre licences : ecrite, sans pretendre que les liens de paiement l\'appliquent');
  // S15 A : l'accuse de reception du formulaire de contact garde « sera lu personnellement » (fonction Netlify inchangee)
  ok(lire('netlify/functions/submission-created.mjs').includes('sera lu personnellement') && /<form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="\/merci-contact"/.test(lire('index.html')) && lire('index.html').includes('<input type="hidden" name="form-name" value="contact" />') && /name="bot-field"/.test(lire('index.html')),
    'S15 A et formulaire de contact : « sera lu personnellement », form-name, champ piege, action /merci-contact, data-netlify');
}

// ---------------------------------------------------------------- 13. titre, description, h1, canonique (lot S2)
titre('13. titre, description, h1 et canonique de chaque page indexable');
{
  const pages = [...new Set([...PAGES_INDEXABLES, ...ECRITES])];
  const titres = [], descriptions = [];
  for (const f of pages) {
    const html = lire(f);
    const t = [...tete(html).matchAll(/<title>([\s\S]*?)<\/title>/g)].map((m) => txt(m[1]));
    const d = meta(html, 'description').map(norm);
    const h1 = (html.match(/<h1\b/g) || []).length;
    const c = liens(html).filter((l) => attr(l, 'rel') === 'canonical').map((l) => attr(l, 'href'));
    const lt = [...(t[0] || '')].length, ld = [...(d[0] || '')].length;
    ok(t.length === 1 && lt <= 60 && d.length === 1 && ld <= 160 && h1 === 1 && c.length === 1 && c[0] === urlAttendue(f),
      `${f} : titre ${lt}/60, description ${ld}/160, ${h1} h1, canonique vers elle-meme`);
    titres.push(t[0]); descriptions.push(d[0]);
  }
  ok(new Set(titres).size === titres.length && new Set(descriptions).size === descriptions.length, `titres et descriptions tous differents (${pages.length} pages)`);
}

// ---------------------------------------------------------------- 14. les pages de fonction et de service (lot S2)
titre('14. pages de fonction et de service');
{
  if (!ECRITES.length) console.log('  (aucune page du lot ecrite)');
  const PROSCRITS = [/dans un monde o[uù]/i, /plus que jamais/i, /r[eé]volutionn/i, /\bboost/i, /solution innovante/i,
    /\bgaranti[a-zé]*\b[^.]{0,60}conformit/i, /\bassure[nz]?\b[^.]{0,40}conformit/i, /chaque r[eé]sultat cite/i,
    /\b(CNCGP|ANACOFI|CNCEF|CNCIF)\b/, /chambre (syndicale|nationale)|association professionnelle/i,
    /\d[\d\s.,]*\s*(utilisateurs|cabinets|clients|conventions)\b/i];
  const DAVID = ["Ploutos n'agrège pas les comptes de vos clients.", "Ploutos n'est pas un CRM.",
    "La signature électronique n'est pas intégrée aujourd'hui ; elle est prévue."];
  const AUTOUR_CRM = "à côté d'un CRM si votre cabinet en a un";
  const RESERVE = "Ploutos vous aide à produire ces documents ; il ne certifie pas leur conformité, qui reste de votre responsabilité de conseiller.";
  for (const f of ECRITES) {
    const html = lire(f), vis = visible(html), url = urlAttendue(f), g = graphe[f]?.[0]?.['@graph'] || [];
    const h1 = txt((html.match(/<h1>([\s\S]*?)<\/h1>/) || [, ''])[1]), desc = norm(meta(html, 'description')[0] || '');
    const titreP = txt((html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1]);
    const typePage = f === 'a-propos.html' ? 'AboutPage' : 'WebPage';
    const wp = g.find((n) => n['@type'] === typePage), bc = g.find((n) => n['@type'] === 'BreadcrumbList'), faq = g.find((n) => n['@type'] === 'FAQPage');
    const trouves = g.map((n) => n['@type']);
    ok(graphe[f]?.length === 1 && JSON.stringify(trouves) === JSON.stringify([typePage, 'BreadcrumbList', ...(faq ? ['FAQPage'] : [])]), `${f} : un @graph ${trouves.join(' + ')}`);
    ok(wp && wp.name === h1 && wp.description === desc && wp.url === url && wp.isPartOf?.['@id'] === ORIGINE + '/#website' && /^\d{4}-\d{2}-\d{2}$/.test(wp.dateModified) && wp.dateModified >= '2026-12-08',
      `${f} : ${typePage} : nom = h1, description, url, isPartOf, dateModified`);
    const it = bc?.itemListElement || [];
    ok(wp?.breadcrumb?.['@id'] === bc?.['@id'] && it.length === 2 && it[0].name === 'Accueil' && it[0].item === ORIGINE + '/' && it[1].item === url && Boolean(it[1].name), `${f} : fil d'Ariane Accueil › page`);
    const principal = (html.match(/<main\b[\s\S]*<\/main>/) || [''])[0];
    const visibles = [...principal.matchAll(/<details\b[^>]*><summary>([\s\S]*?)<\/summary><div class="faq-a">([\s\S]*?)<\/div><\/details>/g)].map((m) => ({ q: txt(m[1]), a: txt(m[2]) }));
    const dedans = (faq?.mainEntity || []).map((e) => ({ q: norm(e.name), a: txt(e.acceptedAnswer.text) }));
    ok((principal.match(/<details\b/g) || []).length === visibles.length && JSON.stringify(visibles) === JSON.stringify(dedans), `${f} : FAQPage identique aux ${visibles.length} question(s) visibles`);
    const attendues = { 'og:type': 'website', 'og:url': url, 'og:title': titreP, 'og:description': desc, 'og:image': ORIGINE + '/og-image.png', 'og:image:width': '1200', 'og:image:height': '630',
      'og:locale': 'fr_FR', 'og:site_name': 'Ploutos', 'twitter:card': 'summary_large_image', 'twitter:title': titreP, 'twitter:description': desc, 'twitter:image': ORIGINE + '/og-image.png' };
    const manques = Object.entries(attendues).filter(([k, v]) => meta(html, k).length !== 1 || norm(meta(html, k)[0]) !== v).map(([k]) => k);
    ok(!manques.length, `${f} : balises de partage completes (${manques.join(', ') || Object.keys(attendues).length + ' sur ' + Object.keys(attendues).length})`);
    const k = cles(graphe[f]?.[0]);
    ok(!INTERDITS.some((x) => k.has(x)), `${f} : aucune note, aucun avis, aucun compteur`);
    // recherche sans troncature : le fichier entier (balises comprises) et le texte sans balises
    const entier = norm(html), nu = norm(html.replace(/<[^>]+>/g, ' '));
    const proscrits = PROSCRITS.filter((re) => re.test(entier) || re.test(nu)).map(String);
    ok(!proscrits.length, `${f} : aucun mot proscrit, aucun nombre d'utilisateurs, de cabinets, de clients ou de conventions (${proscrits.join(' ') || 'rien trouve'})`);
    const reste = [...DAVID, AUTOUR_CRM].reduce((a, p) => a.split(p).join(' '), vis);
    ok(!/signature [eé]lectronique|agr[eè]g|\bCRM\b/i.test(reste), `${f} : signature electronique, agregation et CRM dits avec les phrases fournies, jamais autrement`);
    if (f === 'logiciel-cgp.html') ok(DAVID.every((p) => vis.includes(p)), `${f} : les trois phrases fournies, mot pour mot`);
    if (f === 'documents-reglementaires.html') ok(vis.includes(RESERVE) && vis.includes(DAVID[2]), `${f} : reserve de l'accueil et phrase sur la signature, mot pour mot`);
    if (f === 'calculs-rapides.html') ok(![titreP, desc, h1].some((s) => /\d|\b(neuf|dix|onze|douze|treize)\b/i.test(s)), `${f} : aucun nombre dans le titre, la description ni le h1`);
    if (f === 'a-propos.html') ok(wp?.about?.['@id'] === ORIGINE + '/#organization', `${f} : renvoie a l'Organization de l'accueil`);
    if (f === 'tarifs.html') ok(wp?.about?.['@id'] === ORIGINE + '/#software' && !['offers', 'price', 'priceCurrency'].some((x) => k.has(x)), `${f} : renvoie a la SoftwareApplication de l'accueil, sans redeclarer ses offres`);
  }
}

// ---------------------------------------------------------------- 15. liens internes et couverture (lot S2)
titre('15. liens internes et couverture des dix pages');
{
  const html = readdirSync(RACINE).filter((f) => f.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f));
  ok(PAGES_S2.every((f) => ECRITES.includes(f) && PAGES_INDEXABLES.includes(f)), 'les dix pages du lot sont ecrites et au plan du site');
  const oubliees = html.filter((f) => !/noindex/i.test(meta(lire(f), 'robots').join(' ')) && !PAGES_INDEXABLES.includes(f));
  ok(!oubliees.length, `toute page sans noindex est au plan du site (${oubliees.join(', ') || 'aucune oubliee'})`);
  const ancres = (f) => new Set([...lire(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const entrants = new Map(PAGES_S2.map((f) => [f, new Set()])), casses = [];
  let total = 0;
  for (const f of html) {
    const sortants = new Set();
    for (const m of lire(f).matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      let h = m[1].startsWith(ORIGINE) ? m[1].slice(ORIGINE.length) || '/' : m[1];
      if (/^(https?:|mailto:|tel:)/.test(h)) continue;
      total++;
      if (!h.startsWith('/') && !h.startsWith('#')) { casses.push(`${f} : ${m[1]} (lien relatif)`); continue; }
      const [chemin, ancre] = h.split('#');
      let cible = chemin === '' ? f : chemin === '/' ? 'index.html' : chemin.slice(1).split('?')[0];
      if (!existsSync(RACINE + cible) && existsSync(RACINE + cible + '.html')) cible += '.html';
      if (!existsSync(RACINE + cible)) { casses.push(`${f} : ${m[1]}`); continue; }
      if (ancre && cible.endsWith('.html') && !ancres(cible).has(ancre)) casses.push(`${f} : ${m[1]} (ancre absente)`);
      if (cible !== f && cible.endsWith('.html')) { sortants.add(cible); entrants.get(cible)?.add(f); }
    }
    if (PAGES_S2.includes(f)) ok(sortants.size >= 3, `${f} : donne des liens vers ${sortants.size} autres pages (3 au moins)`);
  }
  ok(!casses.length, `${total} liens internes, tous vers une page, un fichier ou une ancre qui existe` + (casses.length ? ' ; casses : ' + casses.join(' ; ') : ''));
  for (const [f, s] of entrants) ok(s.size >= 3, `${f} : recoit des liens de ${s.size} autres pages (3 au moins)`);
  const llms = lire('llms.txt');
  ok(PAGES_S2.every((f) => llms.includes(`](${urlAttendue(f)})`)), 'llms.txt : les dix pages du lot sont citees');
  ok(["Ploutos n'agrège pas les comptes de vos clients.", "Ploutos n'est pas un CRM.", "La signature électronique n'est pas intégrée aujourd'hui ; elle est prévue."].every((p) => llms.includes(p)), 'llms.txt : les trois phrases « ne fait pas », mot pour mot');
}

console.log(echecs
  ? `\n${echecs} controle(s) en echec : la gate echoue${RELEASE ? ' (mode --release)' : ''}`
  : '\nTous les controles passent' + (RELEASE ? ' (mode --release : pret pour la mise en ligne)' : avertissements ? ` (${avertissements} avertissement(s) : a lever avant la mise en ligne, voir --release)` : ''));
process.exit(echecs ? 1 : 0);
