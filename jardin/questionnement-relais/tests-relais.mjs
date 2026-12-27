/* Harnais de tests du relais du questionnement — à lancer en local :
     node tests-relais.mjs
   Aucun réseau réel : Stripe et OpenRouter sont remplacés par des
   doublures, et le binding Workers AI par une fonction simulée. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const source = readFileSync(new URL("./relais-questionnement.js", import.meta.url), "utf8");
mkdirSync("/tmp/harnais-relais", { recursive: true });
writeFileSync("/tmp/harnais-relais/relais.mjs", source);
const worker = (await import(pathToFileURL("/tmp/harnais-relais/relais.mjs").href)).default;

let total = 0, echecs = 0;
function verifie(nom, condition, detail) {
  total++;
  if (condition) { console.log("ok    - " + nom); }
  else { echecs++; console.log("ÉCHEC - " + nom + (detail ? " :: " + detail : "")); }
}

async function appel(methode, chemin, corps, env) {
  const init = { method: methode, headers: {} };
  if (corps !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = typeof corps === "string" ? corps : JSON.stringify(corps);
  }
  const rep = await worker.fetch(new Request("https://relais.test" + chemin, init), env || {});
  let data = null;
  try { data = await rep.json(); } catch (e) { /* pas de JSON */ }
  return { statut: rep.status, data: data, entetes: rep.headers };
}

function fauxAI(reponse) {
  const appels = [];
  return {
    appels: appels,
    run: async function (modele, params) {
      appels.push({ modele: modele, params: params });
      if (reponse instanceof Error) throw reponse;
      return { response: reponse };
    }
  };
}

const vraiFetch = globalThis.fetch;
function reponseJsonStub(objet) {
  return new Response(JSON.stringify(objet), { status: 200, headers: { "Content-Type": "application/json" } });
}

/* ---------- Socle existant : CORS, santé, chemins ---------- */

{
  const r = await appel("OPTIONS", "/gratuit");
  verifie("OPTIONS répond 204", r.statut === 204, "statut " + r.statut);
  verifie("CORS limité au site du jeu", r.entetes.get("Access-Control-Allow-Origin") === "https://alturforge.github.io");
}
{
  const r = await appel("GET", "/sante", undefined, {});
  verifie("/sante sans rien : ok:false", r.data && r.data.ok === false);
  verifie("/sante sans binding AI : gratuit:false", r.data && r.data.gratuit === false);
  verifie("/sante : présences toutes fausses", r.data && r.data.configuration &&
    !r.data.configuration.STRIPE_CLE_TEST && !r.data.configuration.SECRET_JETON &&
    !r.data.configuration.CLE_OPENROUTER && !r.data.configuration.CLE_API);
}
{
  const r = await appel("GET", "/sante", undefined, { AI: fauxAI("x") });
  verifie("/sante avec binding AI : gratuit:true", r.data && r.data.gratuit === true);
  verifie("/sante avec binding AI seul : ok reste false (Stripe non configuré)", r.data && r.data.ok === false);
}
{
  const r = await appel("GET", "/nimporte-quoi", undefined, {});
  verifie("chemin inconnu : 404", r.statut === 404, "statut " + r.statut);
}
{
  const r = await appel("POST", "/verifier", { session_id: "cs_test_123" }, {});
  verifie("/verifier sans secrets : 500 propre", r.statut === 500 && !!(r.data && r.data.erreur), "statut " + r.statut);
}

/* ---------- Voie Stripe (régression, doublures réseau) ---------- */

{
  const env = { STRIPE_CLE_TEST: "rk_test_x", SECRET_JETON: "phrase de test", CLE_OPENROUTER: "sk-or-x" };
  globalThis.fetch = async function (url) {
    if (String(url).indexOf("api.stripe.com") !== -1) {
      return reponseJsonStub({ payment_status: "paid", status: "complete", mode: "payment", amount_total: 500, currency: "eur" });
    }
    return reponseJsonStub({ choices: [{ message: { content: "Réponse du guide." } }] });
  };
  const v = await appel("POST", "/verifier", { session_id: "cs_test_123" }, env);
  verifie("/verifier session payée : 200 + jeton", v.statut === 200 && !!(v.data && v.data.jeton), "statut " + v.statut);
  const d = await appel("POST", "/dialogue", { jeton: v.data.jeton, messages: [{ role: "user", content: "bonjour" }] }, env);
  verifie("/dialogue avec jeton : 200 + réponse + jeton renouvelé",
    d.statut === 200 && d.data && d.data.reponse === "Réponse du guide." && !!d.data.jeton, "statut " + d.statut);
  const d2 = await appel("POST", "/dialogue", { jeton: "jeton.bidon", messages: [{ role: "user", content: "bonjour" }] }, env);
  verifie("/dialogue mauvais jeton : 401", d2.statut === 401, "statut " + d2.statut);
  globalThis.fetch = vraiFetch;
}

/* ---------- Étape gratuite : POST /gratuit ---------- */

{
  const r = await appel("POST", "/gratuit", { sphere: "Akasha", intention: "comprendre", croyance: "je suis nul", messages: [] }, {});
  verifie("/gratuit sans binding AI : 503 explicite", r.statut === 503 && !!(r.data && r.data.erreur), "statut " + r.statut);
}
{
  const ai = fauxAI("Bienvenue. Qu'est-ce qui te fait dire qu'elle est vraie ?");
  const r = await appel("POST", "/gratuit",
    { sphere: "Akasha", intention: "comprendre d'où elle vient", croyance: "je ne suis pas capable", messages: [] },
    { AI: ai });
  verifie("/gratuit ouverture : 200 + réponse", r.statut === 200 && r.data && typeof r.data.reponse === "string" && r.data.reponse.length > 0, "statut " + r.statut);
  verifie("/gratuit ouverture : pas terminé, 6 échanges restants", r.data && r.data.termine === false && r.data.echanges_restants === 6);
  verifie("/gratuit : modèle Workers AI fixe (Mistral Small 3.1)", ai.appels.length === 1 && ai.appels[0].modele === "@cf/mistralai/mistral-small-3.1-24b-instruct", ai.appels.length ? ai.appels[0].modele : "aucun appel");
  verifie("/gratuit : max_tokens modeste (220)", ai.appels.length === 1 && ai.appels[0].params.max_tokens === 220);
  const systeme = ai.appels.length ? ai.appels[0].params.messages[0].content : "";
  verifie("/gratuit : le prompt pose la première question", systeme.indexOf("Qu'est-ce qui te fait dire qu'elle est vraie ?") !== -1);
  verifie("/gratuit : le prompt porte la croyance", systeme.indexOf("Je crois que je ne suis pas capable") !== -1);
  verifie("/gratuit Akasha : coloration héritage / prêtresse du passé",
    systeme.indexOf("prêtresse du passé") !== -1 && systeme.indexOf("héritage") !== -1);
  verifie("/gratuit : CORS présent sur la réponse", r.entetes.get("Access-Control-Allow-Origin") === "https://alturforge.github.io");
}
{
  const aiN = fauxAI("Question Noosphère.");
  await appel("POST", "/gratuit", { sphere: "Noosphère", intention: "préparer la suite", croyance: "je n'y arriverai jamais", messages: [] }, { AI: aiN });
  const sN = aiN.appels.length ? aiN.appels[0].params.messages[0].content : "";
  verifie("/gratuit Noosphère : coloration futur / Oracle", sN.indexOf("Oracle") !== -1 && sN.indexOf("futur") !== -1);

  const aiG = fauxAI("Question Gaïa.");
  await appel("POST", "/gratuit", { sphere: "Gaïa", intention: "servir le vivant", croyance: "mon geste ne compte pas", messages: [] }, { AI: aiG });
  const sG = aiG.appels.length ? aiG.appels[0].params.messages[0].content : "";
  verifie("/gratuit Gaïa : coloration collectif / vivant", sG.indexOf("collectif") !== -1 && sG.indexOf("vivant") !== -1);
}
{
  /* 6 réponses de la personne : le 6e appel doit conclure. */
  const messages = [];
  for (let i = 1; i <= 6; i++) {
    messages.push({ role: "user", content: "réponse " + i });
    if (i < 6) messages.push({ role: "assistant", content: "question " + i });
  }
  const ai = fauxAI("Belle traversée de cette première question.");
  const r = await appel("POST", "/gratuit",
    { sphere: "Gaïa", intention: "x", croyance: "ça ne sert à rien", messages: messages }, { AI: ai });
  verifie("/gratuit 6e échange : termine:true, 0 restant", r.data && r.data.termine === true && r.data.echanges_restants === 0, JSON.stringify(r.data));
  const systeme = ai.appels.length ? ai.appels[0].params.messages[0].content : "";
  verifie("/gratuit 6e échange : consigne de clôture dans le prompt", systeme.indexOf("DERNIER échange") !== -1);
}
{
  /* Historique forcé (7 messages « user » dans la fenêtre de 12) :
     plafond dépassé, clôture fixe sans appeler le modèle. Dans un
     dialogue normal qui alterne, c'est le 6e échange (test ci-dessus)
     qui conclut, avec termine:true. */
  const messages = [];
  for (let i = 1; i <= 7; i++) {
    messages.push({ role: "user", content: "réponse " + i });
    if (i <= 5) messages.push({ role: "assistant", content: "question " + i });
  }
  const ai = fauxAI("ne devrait jamais être appelé");
  const r = await appel("POST", "/gratuit",
    { sphere: "Gaïa", intention: "x", croyance: "ça ne sert à rien", messages: messages }, { AI: ai });
  verifie("/gratuit plafond dépassé : termine:true", r.data && r.data.termine === true);
  verifie("/gratuit plafond dépassé : clôture fixe", !!(r.data && r.data.reponse && r.data.reponse.indexOf("L'étape gratuite s'arrête ici") !== -1));
  verifie("/gratuit plafond dépassé : modèle non appelé", ai.appels.length === 0, ai.appels.length + " appel(s)");
}
{
  const ai = fauxAI(new Error("quota épuisé"));
  const r = await appel("POST", "/gratuit",
    { sphere: "Akasha", intention: "x", croyance: "c'est de famille", messages: [] }, { AI: ai });
  verifie("/gratuit Workers AI en panne : 502 propre", r.statut === 502 && !!(r.data && r.data.erreur), "statut " + r.statut);
}
{
  const r = await appel("POST", "/gratuit", "{pas du json", { AI: fauxAI("x") });
  verifie("/gratuit JSON illisible : 400", r.statut === 400, "statut " + r.statut);
  const r2 = await appel("POST", "/gratuit", "x".repeat(70000), { AI: fauxAI("x") });
  verifie("/gratuit corps énorme : 413", r2.statut === 413, "statut " + r2.statut);
  const r3 = await appel("POST", "/gratuit", { sphere: "Akasha", intention: "x", messages: [] }, { AI: fauxAI("x") });
  verifie("/gratuit sans croyance : 400", r3.statut === 400, "statut " + r3.statut);
}

console.log("\n" + (total - echecs) + "/" + total + " tests réussis");
process.exit(echecs ? 1 : 0);
