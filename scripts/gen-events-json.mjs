#!/usr/bin/env node
/**
 * MonacOut — Génère public/events.json (TOUS les événements à venir).
 * L'app le télécharge en direct à chaque ouverture → les corrections de données
 * apparaissent SANS repasser par Apple. Repli sur les données embarquées hors-ligne.
 *
 * Publié sur https://monacout.vercel.app/events.json à chaque déploiement.
 */

import { writeFileSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const { ALL_EVENTS } = await import('../src/data/events.js');

// 🚫 L'indice « ⓘ » collé au bout de CHAQUE titre est retiré (13 oct 2026).
// C'était un dépannage pour les iPhone d'avant la v1.7, qui n'avaient pas encore
// le bouton « Infos » : le glyphe signalait qu'une fiche cachait quelque chose.
// Depuis, le bouton existe et il est explicite. Stéphanie : « enlève le i de info
// et les infos qui sont liées à ce i, laisse le rectangle info et les sous-fiches ».
// Il était posé sur tous les titres, y compris ceux qui n'ont rien à déplier.
const HINT = " ⓘ";
/* ══════════════════════════════════════════════════════════════════════════
   🆕 MARQUER LES NOUVEAUTÉS

   Stéphanie, 29 nov 2026 : « change un peu l'ordre des events, sinon on voit
   toujours la même chose le matin — mets en 1er les nouveaux events ».

   Elle a raison et le fil le lui donnait : l'accueil trie d'abord par
   PROXIMITÉ, donc les mêmes sorties du jour gagnent chaque matin, et le
   mélange n'intervient qu'en dernier départage.

   ⚠️ « NOUVEAU » VEUT DIRE « AJOUTÉ RÉCEMMENT », PAS « QUI A LIEU BIENTÔT ».
      Une fiche n'a pas de date d'ajout : on la déduit en tenant un registre des
      PREMIÈRES VUES. Un identifiant aperçu pour la première fois aujourd'hui
      est noté avec la date du jour ; il reste « nouveau » pendant 7 jours.
   ⚠️ LE REGISTRE EST COMMITÉ. Sans lui, chaque passage du CI repartirait d'une
      page blanche et déclarerait les 2 300 fiches nouvelles d'un coup — le
      contraire du but.
   ⚠️ ET ON NE MARQUE RIEN AU PREMIER PASSAGE : un registre vide signifie
      « on ne sait pas », pas « tout est neuf ».
   ══════════════════════════════════════════════════════════════════════════ */
const REGISTRE_VUES = join(ROOT, 'premieres-vues.json');
const AUJ = new Date().toISOString().slice(0, 10);
const FENETRE_NOUVEAU = 7;   // jours

// 🚨 LE PIÈGE DU PREMIER REMPLISSAGE, et je suis tombé dedans.
// Le 29 nov, j'ai cru l'avoir évité avec « on ne marque rien si le registre est
// vide ». Le premier passage a bien marqué 0 fiche — mais il a daté les 2 323
// identifiants du JOUR MÊME. Au deuxième passage, le registre n'était plus
// vide, et les 2 323 dataient de la veille : **tout est sorti « nouveau »**.
// La garde protégeait le premier passage, pas le second.
// ➜ On note la date d'AMORÇAGE. Tout ce qui porte cette date-là est « connu
//   d'avant », jamais nouveau. Seuls les identifiants apparus APRÈS comptent.
let vues = {};
try { vues = JSON.parse(readFileSync(REGISTRE_VUES, 'utf8')); }
catch { /* premier passage */ }

const premierPassage = !vues.__amorcage;
if (premierPassage) vues.__amorcage = AUJ;
const AMORCAGE = vues.__amorcage;

const vivants = new Set(ALL_EVENTS.map(e => String(e.id)));
for (const e of ALL_EVENTS) {
  const k = String(e.id);
  if (!vues[k]) vues[k] = AUJ;
}
// On oublie les fiches disparues : le registre ne doit pas gonfler indéfiniment.
for (const k of Object.keys(vues)) if (k !== '__amorcage' && !vivants.has(k)) delete vues[k];
writeFileSync(REGISTRE_VUES, JSON.stringify(vues, null, 0), 'utf8');

// 🚨 UN IDENTIFIANT NEUF N'EST PAS UN ÉVÉNEMENT NEUF, et c'est le deuxième
// piège du même jour. Les scripts à fenêtre glissante — soirées du jour,
// musées, cinéma, danse, chorales, bien-être, nightlife — frappent de NOUVEAUX
// identifiants chaque nuit, simplement parce que l'horizon avance d'un jour.
// Résultat au premier essai : 457 fiches « nouvelles », dont 456 n'étaient que
// la énième occurrence d'une carte quotidienne. Une seule l'était vraiment.
// ➜ Seules les fiches SANS marqueur de générateur peuvent être « nouvelles ».
//   Ces marqueurs existent déjà, chacun posé par son script pour pouvoir
//   retirer ses propres lignes : on s'en sert ici comme signature.
const MARQUEURS_GENERATEUR = ['bam', 'bdj', 'bridge', 'chs', 'dns', 'esap',
                              'mdj', 'mdn', 'nlg', 'sdj', 'tdm', 'weeklyFilms', 'recap'];
const estGeneree = (e) => MARQUEURS_GENERATEUR.some(m => e[m]);

const estNouveau = (id) => {
  const d = vues[String(id)];
  if (!d) return false;
  // ⚠️ Le lot d'amorçage n'est jamais « nouveau » : on ne savait simplement
  //    pas encore quand ces fiches étaient arrivées.
  if (d === AMORCAGE) return false;
  const jours = Math.floor((Date.parse(AUJ) - Date.parse(d)) / 86400000);
  return jours >= 0 && jours < FENETRE_NOUVEAU;
};
const nbNouveaux = ALL_EVENTS.filter(e => !estGeneree(e) && estNouveau(e.id)).length;

const events = ALL_EVENTS.map(e => ({
  ...e,
  title: e.title.replace(/\s*ⓘ\s*$/, ""),
  titleEn: e.titleEn ? e.titleEn.replace(/\s*ⓘ\s*$/, "") : e.titleEn,
  ...(!estGeneree(e) && estNouveau(e.id) ? { nouveau: true } : {}),
}));

const payload = {
  generatedAt: new Date().toISOString(),
  count: events.length,
  events,
};

const out = join(ROOT, 'public', 'events.json');
writeFileSync(out, JSON.stringify(payload), 'utf8');
console.log(`   ${nbNouveaux} fiche(s) marquée(s) « nouveau » (ajoutées depuis moins de ${FENETRE_NOUVEAU} jours)`);
console.log(`✓ events.json généré (${ALL_EVENTS.length} événements) → ${out}`);
