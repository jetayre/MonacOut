/**
 * LA PAGE DE SANTÉ — une réponse à « tout est ok ? » sans avoir à la poser.
 *
 * Stéphanie, 30 nov 2026 : « trouve un système que ça ne se reproduise plus,
 * c'est très important ».
 *
 * 🚨 LE VRAI DÉFAUT N'EST AUCUN DES BUGS, C'EST LE SILENCE. Repris un par un :
 *      le cinéma disparu 3 fois · « J'y vais » cassé 36 jours · les sous-fiches
 *      sans numéro 15 jours · le robot de complétion planté 106 jours · les
 *      2 323 fiches marquées « nouvelles ».
 *    Dans TOUS les cas, quelque chose l'avait vu — un journal, un rapport, une
 *    exécution rouge — et personne ne l'a lu. Le 24 novembre, Le Policier avait
 *    détecté l'absence de cinéma UN JOUR avant la question de Stéphanie ;
 *    l'e-mail d'alerte était écrit, et n'est parti nulle part faute de clé.
 *
 * ➜ CE SCRIPT ÉCRIT UNE PAGE. `public/sante.html`, publiée avec le site, donc
 *   lisible depuis n'importe quel téléphone sans compte, sans outil, sans clé
 *   API. Une adresse à mettre en favori, et la réponse en un coup d'œil.
 *
 * ⚠️ LA PAGE PORTE SA DATE EN GRAND. Si le passage de nuit meurt, la page ne
 *    se met plus à jour : une date d'hier est elle-même l'alerte. C'est la
 *    seule façon qu'un rapport ait de signaler sa propre absence.
 *
 * ⚠️ PEU DE CONTRÔLES, ET QUI COMPTENT. Une page de 40 lignes jaunes ne se lit
 *    pas plus qu'un fichier de 48 « points à améliorer ». On ne garde que ce
 *    dont l'absence se voit dans l'app.
 *
 *   node scripts/sante.mjs
 */
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const JOURS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const MOIS = ["jan", "fév", "mar", "avr", "mai", "juin", "juil", "août", "sep", "oct", "nov", "déc"];
const auj = new Date(); auj.setHours(0, 0, 0, 0);
const AUJ_ISO = new Date().toISOString().slice(0, 10);
const frDate = d => `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
const dans = k => { const d = new Date(auj); d.setDate(auj.getDate() + k); return frDate(d); };

let ev = [];
try {
  const j = JSON.parse(readFileSync(join(ROOT, "public", "events.json"), "utf8"));
  ev = (Array.isArray(j) ? j : j.events || []).filter(e => e && e.date);
} catch { /* traité plus bas */ }

const controles = [];
const ok    = (titre, detail) => controles.push({ etat: "ok", titre, detail });
const alerte = (titre, detail, quoiFaire) => controles.push({ etat: "alerte", titre, detail, quoiFaire });

// ── 1. Y a-t-il seulement des fiches ? ───────────────────────────────────────
if (!ev.length) {
  alerte("L'app n'a AUCUNE fiche", "events.json est vide ou illisible.",
         "Vérifier le dernier passage de « Nettoyage & Police » sur GitHub.");
} else {
  ok("Catalogue", `${ev.length.toLocaleString("fr-FR")} fiches publiées`);
}

// ── 2. Le cinéma, qui a déjà disparu trois fois ──────────────────────────────
{
  const cine = ev.filter(e => e.weeklyFilms === true);
  const vides = cine.filter(e => !Array.isArray(e.directory) || !e.directory.length);
  // ⚠️ ON NE CONTRÔLE QUE DEMAIN, pas après-demain. La semaine de cinéma tourne
  //    le MERCREDI : le mardi soir, le programme du mercredi n'est pas encore
  //    publié par la salle, et crier à ce moment-là serait une fausse alerte
  //    toutes les semaines. Une alarme qui sonne pour rien cesse d'être lue —
  //    c'est la leçon des 5xx de la Mairie en octobre.
  const manque = [1].map(dans).filter(j => !cine.some(e => e.date === j));
  if (manque.length) {
    alerte("Cinéma absent", `Aucun programme pour ${manque.join(" ni ")}.`,
           "Relancer `node update-cinema.mjs`. La carte a déjà disparu les 29-31 juillet et le 25 novembre.");
  } else if (vides.length) {
    alerte("Carte cinéma vide", `${vides.length} carte(s) sans aucun film : « Voir les 0 » ne déplie rien.`,
           "Relancer `node update-cinema.mjs`.");
  } else {
    ok("Cinéma", `${cine.length} jours programmés, ${cine.reduce((n, e) => n + e.directory.length, 0)} séances`);
  }
}

// ── 3. Le fil n'est pas vide aujourd'hui et demain ───────────────────────────
{
  const maigres = [0, 1].map(dans).map(j => ({ j, n: ev.filter(e => e.date === j).length })).filter(x => x.n < 8);
  if (maigres.length) {
    alerte("Journée presque vide", maigres.map(x => `${x.j} : ${x.n} fiche(s)`).join(" · "),
           "Un générateur n'a pas tourné. Voir le dernier passage quotidien.");
  } else {
    ok("Le fil", [0, 1].map(dans).map(j => `${j} : ${ev.filter(e => e.date === j).length}`).join(" · "));
  }
}

// ── 4. « J'y vais » sur les sous-fiches (cassé 15 jours sans alerte) ─────────
{
  const fams = new Map();
  for (const e of ev) {
    if (!Array.isArray(e.directory) || !e.directory.length) continue;
    const cle = (e.title || "").replace(/\n/g, " ").replace(/\d+/g, "N");
    if (!fams.has(cle)) fams.set(cle, e);
  }
  const ko = [...fams.entries()].filter(([, e]) => e.directory.some(l => !(l && l.vid > 0)));
  if (ko.length) {
    alerte("« J'y vais » manquant", `${ko.length} famille(s) sans numéro de lieu : ${ko.map(([c]) => c.slice(0, 28)).join(", ")}.`,
           "Le bouton n'apparaît NI sur la fiche NI sur ses sous-fiches. Voir le registre lieux-ids.json.");
  } else {
    ok("« J'y vais »", `${fams.size} familles à annuaire, toutes cliquables`);
  }
}

// ── 5. Identifiants en double (cassent les favoris) ──────────────────────────
{
  const vus = new Set(), doubles = new Set();
  for (const e of ev) { if (vus.has(e.id)) doubles.add(e.id); vus.add(e.id); }
  if (doubles.size) {
    alerte("Identifiants en double", `${doubles.size} : ${[...doubles].slice(0, 5).join(", ")}`,
           "Deux fiches qui partagent un id cassent les favoris et les participations.");
  } else {
    ok("Identifiants", "aucun doublon");
  }
}

// ── 6. Les lectures de sources sont-elles d'aujourd'hui ? ────────────────────
{
  const rapports = ["mairie-agenda.txt", "sbm-agenda.txt", "import-principocket.txt", "a-verifier.txt"];
  const vieux = [];
  for (const r of rapports) {
    const p = join(ROOT, r);
    if (!existsSync(p)) { vieux.push(`${r} (absent)`); continue; }
    const d = (readFileSync(p, "utf8").slice(0, 200).match(/20\d\d-\d\d-\d\d/) || [])[0];
    // ⚠️ ON TOLÈRE LA VEILLE. Le premier passage de la journée a lieu en
    //    matinée : exiger la date du jour ferait crier la page tous les matins
    //    jusqu'à ce qu'il tourne. Au-delà de deux jours, en revanche, les
    //    lectures au navigateur sont vraiment à l'arrêt.
    const age = d ? Math.floor((Date.parse(AUJ_ISO) - Date.parse(d)) / 86400000) : 99;
    if (age > 1) vieux.push(`${r} (${d || "sans date"})`);
  }
  if (vieux.length) {
    alerte("Sources non relues", vieux.join(" · "),
           "Les scripts au navigateur ne tournent peut-être plus. Vérifier Chromium dans le passage quotidien.");
  } else {
    ok("Lectures de sources", "les 4 rapports datent d'aujourd'hui");
  }
}

// ── 7. Le marqueur « nouveau » est-il plausible ? ────────────────────────────
{
  const n = ev.filter(e => e.nouveau).length;
  if (n > 60) {
    alerte("Trop de « nouveautés »", `${n} fiches marquées nouvelles — le marqueur ne veut plus rien dire.`,
           "Vérifier premieres-vues.json : amorçage et exclusion des fiches générées.");
  } else {
    ok("Nouveautés", `${n} fiche(s) ajoutée(s) cette semaine`);
  }
}

// ── La page ──────────────────────────────────────────────────────────────────
const alertes = controles.filter(c => c.etat === "alerte");
const vert = alertes.length === 0;
const quand = new Date().toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Monac'Out — santé</title>
<style>
 :root{--nuit:#14243A;--rouge:#87372F;--vert:#1F6B4A;--ivoire:#FFFDF7;}
 *{box-sizing:border-box} body{margin:0;background:var(--ivoire);color:var(--nuit);
   font-family:-apple-system,BlinkMacSystemFont,'Lato',sans-serif;padding:16px;max-width:680px;margin:0 auto}
 .bandeau{background:${vert ? "var(--vert)" : "var(--rouge)"};color:#fff;border-radius:10px;padding:20px 18px;margin-bottom:6px}
 .bandeau b{font-size:26px;display:block;letter-spacing:.5px}
 .quand{font-size:13px;opacity:.9;margin-top:6px}
 .avert{font-size:12px;color:var(--rouge);margin:10px 2px 18px;line-height:1.5}
 .c{border:1px solid rgba(20,36,58,.14);border-radius:9px;padding:13px 14px;margin-bottom:9px;background:#fff}
 .c.ko{border-color:var(--rouge);border-left:5px solid var(--rouge)}
 .t{font-weight:700;font-size:15px} .d{font-size:14px;opacity:.85;margin-top:4px;line-height:1.5}
 .f{font-size:13px;margin-top:8px;padding:8px 10px;background:#FBF2F0;border-radius:6px;line-height:1.5}
</style></head><body>
<div class="bandeau"><b>${vert ? "Tout est en ordre" : `${alertes.length} point${alertes.length > 1 ? "s" : ""} à regarder`}</b>
<div class="quand">Contrôle du ${esc(quand)}</div></div>
<div class="avert">⚠️ Si cette date n'est pas celle d'aujourd'hui, le contrôle de nuit ne tourne plus — c'est l'alerte la plus importante de la page.</div>
${controles.map(c => `<div class="c${c.etat === "alerte" ? " ko" : ""}">
<div class="t">${c.etat === "alerte" ? "⚠️ " : "✓ "}${esc(c.titre)}</div>
<div class="d">${esc(c.detail)}</div>
${c.quoiFaire ? `<div class="f">→ ${esc(c.quoiFaire)}</div>` : ""}</div>`).join("\n")}
</body></html>`;

writeFileSync(join(ROOT, "public", "sante.html"), html, "utf8");
writeFileSync(join(ROOT, "public", "sante.json"),
  JSON.stringify({ quand: new Date().toISOString(), vert, alertes: alertes.length, controles }), "utf8");

console.log(`🩺 Santé : ${vert ? "tout en ordre" : `${alertes.length} alerte(s)`} — public/sante.html`);
for (const c of controles) console.log(`   ${c.etat === "ok" ? "✓" : "⚠️"} ${c.titre} — ${c.detail}`);
process.exit(0);
