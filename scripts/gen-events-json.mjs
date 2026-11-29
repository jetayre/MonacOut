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

let vues = {};
let registreExistait = false;
try {
  vues = JSON.parse(readFileSync(REGISTRE_VUES, 'utf8'));
  registreExistait = Object.keys(vues).length > 0;
} catch { /* premier passage */ }

const vivants = new Set(ALL_EVENTS.map(e => String(e.id)));
for (const e of ALL_EVENTS) {
  const k = String(e.id);
  if (!vues[k]) vues[k] = AUJ;
}
// On oublie les fiches disparues : le registre ne doit pas gonfler indéfiniment.
for (const k of Object.keys(vues)) if (!vivants.has(k)) delete vues[k];
writeFileSync(REGISTRE_VUES, JSON.stringify(vues, null, 0), 'utf8');

const estNouveau = (id) => {
  if (!registreExistait) return false;          // premier passage : on ne sait pas
  const d = vues[String(id)];
  if (!d) return false;
  const jours = Math.floor((Date.parse(AUJ) - Date.parse(d)) / 86400000);
  return jours >= 0 && jours < FENETRE_NOUVEAU;
};
const nbNouveaux = ALL_EVENTS.filter(e => estNouveau(e.id)).length;

const events = ALL_EVENTS.map(e => ({
  ...e,
  title: e.title.replace(/\s*ⓘ\s*$/, ""),
  titleEn: e.titleEn ? e.titleEn.replace(/\s*ⓘ\s*$/, "") : e.titleEn,
  ...(estNouveau(e.id) ? { nouveau: true } : {}),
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
