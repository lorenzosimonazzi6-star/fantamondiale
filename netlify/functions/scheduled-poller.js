// ============================================================
// FANTAMONDIALE 2026 — scheduled-poller.js
// Netlify Scheduled Function — cron ogni 5 min
// Chiama RapidAPI ogni 15 min per partita attiva
// ============================================================

const https = require("https");
const admin = require("firebase-admin");

// ── MATCHES ────────────────────────────────────────────────
const MATCHES = {
  "1": [
    { eventId: "15186710", home: "Messico",          away: "Sudafrica",       kickoff: "2026-06-11T21:00:00Z" },
    { eventId: "15186720", home: "Corea del Sud",    away: "Repubblica Ceca", kickoff: "2026-06-12T04:00:00Z" },
    { eventId: "15186836", home: "Canada",           away: "Bosnia",          kickoff: "2026-06-12T21:00:00Z" },
    { eventId: "15186873", home: "USA",              away: "Paraguay",        kickoff: "2026-06-13T03:00:00Z" },
    { eventId: "15186526", home: "Qatar",            away: "Svizzera",        kickoff: "2026-06-13T21:00:00Z" },
    { eventId: "15186850", home: "Brasile",          away: "Marocco",         kickoff: "2026-06-14T00:00:00Z" },
    { eventId: "15186853", home: "Haiti",            away: "Scozia",          kickoff: "2026-06-14T03:00:00Z" },
    { eventId: "15186874", home: "Australia",        away: "Turchia",         kickoff: "2026-06-14T06:00:00Z" },
    { eventId: "15186899", home: "Germania",         away: "Curacao",         kickoff: "2026-06-14T19:00:00Z" },
    { eventId: "15186945", home: "Olanda",           away: "Giappone",        kickoff: "2026-06-14T22:00:00Z" },
    { eventId: "15186904", home: "Costa d'Avorio",   away: "Ecuador",         kickoff: "2026-06-15T01:00:00Z" },
    { eventId: "15186951", home: "Svezia",           away: "Tunisia",         kickoff: "2026-06-15T04:00:00Z" },
    { eventId: "15186783", home: "Spagna",           away: "Capo Verde",      kickoff: "2026-06-15T18:00:00Z" },
    { eventId: "15186837", home: "Belgio",           away: "Egitto",          kickoff: "2026-06-15T21:00:00Z" },
    { eventId: "15186811", home: "Arabia Saudita",   away: "Uruguay",         kickoff: "2026-06-16T00:00:00Z" },
    { eventId: "15186832", home: "Iran",             away: "Nuova Zelanda",   kickoff: "2026-06-16T03:00:00Z" },
    { eventId: "15186501", home: "Francia",          away: "Senegal",         kickoff: "2026-06-16T21:00:00Z" },
    { eventId: "15186773", home: "Iraq",             away: "Norvegia",        kickoff: "2026-06-17T00:00:00Z" },
    { eventId: "15186854", home: "Argentina",        away: "Algeria",         kickoff: "2026-06-17T03:00:00Z" },
    { eventId: "15186751", home: "Austria",          away: "Giordania",       kickoff: "2026-06-17T06:00:00Z" },
    { eventId: "15186709", home: "Portogallo",       away: "Congo",           kickoff: "2026-06-17T19:00:00Z" },
    { eventId: "15186504", home: "Inghilterra",      away: "Croazia",         kickoff: "2026-06-17T22:00:00Z" },
    { eventId: "15186687", home: "Ghana",            away: "Panama",          kickoff: "2026-06-18T01:00:00Z" },
    { eventId: "15186722", home: "Uzbekistan",       away: "Colombia",        kickoff: "2026-06-18T04:00:00Z" },
  ],
  "2": [
    { eventId: "15186731", home: "Repubblica Ceca",  away: "Sudafrica",       kickoff: "2026-06-18T18:00:00Z" },
    { eventId: "15186806", home: "Svizzera",         away: "Bosnia",          kickoff: "2026-06-18T21:00:00Z" },
    { eventId: "15186798", home: "Canada",           away: "Qatar",           kickoff: "2026-06-19T00:00:00Z" },
    { eventId: "15186490", home: "Messico",          away: "Corea del Sud",   kickoff: "2026-06-19T03:00:00Z" },
    { eventId: "15186878", home: "USA",              away: "Australia",       kickoff: "2026-06-19T21:00:00Z" },
    { eventId: "15186859", home: "Scozia",           away: "Marocco",         kickoff: "2026-06-20T00:00:00Z" },
    { eventId: "15186856", home: "Brasile",          away: "Haiti",           kickoff: "2026-06-20T02:30:00Z" },
    { eventId: "15186879", home: "Turchia",          away: "Paraguay",        kickoff: "2026-06-20T05:00:00Z" },
    { eventId: "15186957", home: "Olanda",           away: "Svezia",          kickoff: "2026-06-20T19:00:00Z" },
    { eventId: "15186905", home: "Germania",         away: "Costa d'Avorio",  kickoff: "2026-06-20T22:00:00Z" },
    { eventId: "15186906", home: "Ecuador",          away: "Curacao",         kickoff: "2026-06-21T02:00:00Z" },
    { eventId: "15186963", home: "Tunisia",          away: "Giappone",        kickoff: "2026-06-21T06:00:00Z" },
    { eventId: "15186840", home: "Spagna",           away: "Arabia Saudita",  kickoff: "2026-06-21T18:00:00Z" },
    { eventId: "15186499", home: "Belgio",           away: "Iran",            kickoff: "2026-06-21T21:00:00Z" },
    { eventId: "15186800", home: "Uruguay",          away: "Capo Verde",      kickoff: "2026-06-22T00:00:00Z" },
    { eventId: "15186827", home: "Nuova Zelanda",    away: "Egitto",          kickoff: "2026-06-22T03:00:00Z" },
    { eventId: "15186502", home: "Argentina",        away: "Austria",         kickoff: "2026-06-22T19:00:00Z" },
    { eventId: "15186769", home: "Francia",          away: "Iraq",            kickoff: "2026-06-22T23:00:00Z" },
    { eventId: "15186770", home: "Norvegia",         away: "Senegal",         kickoff: "2026-06-23T02:00:00Z" },
    { eventId: "15186740", home: "Giordania",        away: "Algeria",         kickoff: "2026-06-23T05:00:00Z" },
    { eventId: "15186858", home: "Portogallo",       away: "Uzbekistan",      kickoff: "2026-06-23T19:00:00Z" },
    { eventId: "15186672", home: "Inghilterra",      away: "Ghana",           kickoff: "2026-06-23T22:00:00Z" },
    { eventId: "15186520", home: "Panama",           away: "Croazia",         kickoff: "2026-06-24T01:00:00Z" },
    { eventId: "15186713", home: "Colombia",         away: "Congo",           kickoff: "2026-06-24T04:00:00Z" },
  ],
  "3": [
    { eventId: "15186829", home: "Bosnia",           away: "Qatar",           kickoff: "2026-06-24T21:00:00Z" },
    { eventId: "15186821", home: "Svizzera",         away: "Canada",          kickoff: "2026-06-24T21:00:00Z" },
    { eventId: "15186864", home: "Marocco",          away: "Haiti",           kickoff: "2026-06-25T00:00:00Z" },
    { eventId: "15186861", home: "Scozia",           away: "Brasile",         kickoff: "2026-06-25T00:00:00Z" },
    { eventId: "15186732", home: "Repubblica Ceca",  away: "Messico",         kickoff: "2026-06-25T03:00:00Z" },
    { eventId: "15186744", home: "Sudafrica",        away: "Corea del Sud",   kickoff: "2026-06-25T03:00:00Z" },
    { eventId: "15186908", home: "Curacao",          away: "Costa d'Avorio",  kickoff: "2026-06-25T22:00:00Z" },
    { eventId: "15186907", home: "Ecuador",          away: "Germania",        kickoff: "2026-06-25T22:00:00Z" },
    { eventId: "15186972", home: "Giappone",         away: "Svezia",          kickoff: "2026-06-26T01:00:00Z" },
    { eventId: "15186973", home: "Tunisia",          away: "Olanda",          kickoff: "2026-06-26T01:00:00Z" },
    { eventId: "15186891", home: "Paraguay",         away: "Australia",       kickoff: "2026-06-26T04:00:00Z" },
    { eventId: "15186887", home: "Turchia",          away: "USA",             kickoff: "2026-06-26T04:00:00Z" },
    { eventId: "15186537", home: "Norvegia",         away: "Francia",         kickoff: "2026-06-26T21:00:00Z" },
    { eventId: "15186771", home: "Senegal",          away: "Iraq",            kickoff: "2026-06-26T21:00:00Z" },
    { eventId: "15186803", home: "Capo Verde",       away: "Arabia Saudita",  kickoff: "2026-06-27T02:00:00Z" },
    { eventId: "15186841", home: "Uruguay",          away: "Spagna",          kickoff: "2026-06-27T02:00:00Z" },
    { eventId: "15186828", home: "Egitto",           away: "Iran",            kickoff: "2026-06-27T05:00:00Z" },
    { eventId: "15186822", home: "Nuova Zelanda",    away: "Belgio",          kickoff: "2026-06-27T05:00:00Z" },
    { eventId: "15186624", home: "Croazia",          away: "Ghana",           kickoff: "2026-06-27T23:00:00Z" },
    { eventId: "15186676", home: "Panama",           away: "Inghilterra",     kickoff: "2026-06-27T23:00:00Z" },
    { eventId: "15186696", home: "Colombia",         away: "Portogallo",      kickoff: "2026-06-28T01:30:00Z" },
    { eventId: "15186717", home: "Congo",            away: "Uzbekistan",      kickoff: "2026-06-28T01:30:00Z" },
    { eventId: "15186747", home: "Algeria",          away: "Austria",         kickoff: "2026-06-28T04:00:00Z" },
    { eventId: "15186734", home: "Giordania",        away: "Argentina",       kickoff: "2026-06-28T04:00:00Z" },
  ],
  "4": [], "5": [], "6": [], "7": [], "8": [],
};

// Fasi eliminatorie (4-8) hanno supplementari possibili → finestra più lunga
const GIORNATE_ELIMINATORIE = ["4","5","6","7","8"];
const FINESTRA_GIRONI_MS    = 120 * 60 * 1000; // 120 min
const FINESTRA_ELIM_MS      = 165 * 60 * 1000; // 165 min
const POLLING_INTERVAL_MS   = 5 * 60 * 1000;   // 5 min — piano pro RapidAPI 10k chiamate/mese (4062 totali mondiale)

// ── FIREBASE ADMIN INIT ────────────────────────────────────
let firebaseApp;
function getFirebase() {
  if (!firebaseApp) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.FIREBASE_DATABASE_URL,
    });
  }
  return admin.database();
}

// ── HELPERS ────────────────────────────────────────────────

// Restituisce le partite attive considerando la finestra corretta per fase
function getActiveMatches(nowMs) {
  const active = [];
  for (const [gId, matches] of Object.entries(MATCHES)) {
    const isElim = GIORNATE_ELIMINATORIE.includes(gId);
    const finestra = isElim ? FINESTRA_ELIM_MS : FINESTRA_GIRONI_MS;
    for (const match of matches) {
      if (!match.eventId || !match.kickoff) continue;
      const ko  = new Date(match.kickoff).getTime();
      const end = ko + finestra;
      if (nowMs >= ko && nowMs <= end) {
        active.push({ ...match, giornata: gId });
      }
    }
  }
  return active;
}

// Controlla se è passato abbastanza tempo dall'ultimo polling per questa partita
// Usa Firebase per salvare il timestamp dell'ultimo polling
async function shouldPoll(db, eventId, nowMs) {
  const ref = db.ref(`pollerState/${eventId}/lastPolled`);
  const snap = await ref.once("value");
  const lastPolled = snap.val() || 0;
  if (nowMs - lastPolled >= POLLING_INTERVAL_MS) {
    await ref.set(nowMs);
    return true;
  }
  return false;
}

function mapPosition(pos) {
  if (!pos) return "C";
  const p = pos.toUpperCase();
  if (["G","GK","GOALKEEPER"].includes(p)) return "P";
  if (["D","DEFENDER","DC","DL","DR","WB"].includes(p)) return "D";
  if (["M","MIDFIELDER","MC","ML","MR","AM","DM"].includes(p)) return "C";
  if (["F","FORWARD","ATTACKER","ST","SS","LW","RW"].includes(p)) return "A";
  return "C";
}

function fetchRapidAPI(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "sofascore.p.rapidapi.com",
      path,
      method: "GET",
      headers: {
        "x-rapidapi-host": "sofascore.p.rapidapi.com",
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
      },
    };
    const req = https.request(options, (res) => {
      const chunks = [];
      res.on("data", chunk => chunks.push(chunk));
      res.on("end", () => {
        const raw = Buffer.concat(chunks).toString("utf-8");
        if (res.statusCode !== 200) {
          const err = new Error(`RapidAPI status ${res.statusCode}`);
          err.status = res.statusCode;
          reject(err);
          return;
        }
        try { resolve(JSON.parse(raw)); }
        catch { reject(new Error("Risposta non JSON")); }
      });
    });
    req.on("error", reject);
    req.end();
  });
}

// Costruisce mappa cartellini e rigori dagli incidents
function parseCardsFromIncidents(incidents) {
  const cards = {};
  const penaltyScored = {};
  for (const inc of (incidents.incidents || [])) {
    if (inc.incidentType === "card" && inc.player) {
      const name = inc.player.name;
      if (!cards[name]) cards[name] = { amm: false, esp: false };
      if (inc.incidentClass === "yellow") {
        cards[name].amm = true;
      } else if (inc.incidentClass === "red" || inc.incidentClass === "yellowRed") {
        cards[name].esp = true;
        cards[name].amm = false;
      }
    }
    if (inc.incidentType === "goal" && inc.incidentClass === "penalty" && inc.player) {
      penaltyScored[inc.player.name] = (penaltyScored[inc.player.name] || 0) + 1;
    }
  }
  return { cards, penaltyScored };
}

function extractFlags(stats, ruolo, goalsAgainst, goalsAgainstPenalty, cardInfo) {
  const flags = {};
  if ((stats?.goals || 0) > 0) flags.gol = stats.goals;
  if ((stats?.goalAssist || 0) > 0) flags.assist = stats.goalAssist;
  if ((stats?.ownGoals || 0) > 0) flags.aut = stats.ownGoals;
  if (ruolo === "P") {
    const faced = stats?.penaltyFaced || 0;
    const rigPar = Math.max(0, faced - (goalsAgainstPenalty || 0));
    if (rigPar > 0) flags.rigpar = rigPar;
    if ((stats?.minutesPlayed || 0) >= 90 && goalsAgainst === 0) flags.pi = 1;
    if (goalsAgainst > 0) flags.gs = goalsAgainst;
  }
  // Cartellini da incidents (affidabili)
  if (cardInfo?.amm) flags.amm = true;
  if (cardInfo?.esp) flags.esp = true;
  if ((stats?.penaltyMiss || 0) > 0) flags.rig = true;
  return flags;
}

async function parseLineups(lineups, incidents, match) {
  const result = {};
  const { cards, penaltyScored } = parseCardsFromIncidents(incidents);

  const goalsHome = (lineups.home?.players || [])
    .reduce((s, e) => s + (e.statistics?.goals || 0), 0)
    + (lineups.away?.players || []).reduce((s, e) => s + (e.statistics?.ownGoals || 0), 0);
  const goalsAway = (lineups.away?.players || [])
    .reduce((s, e) => s + (e.statistics?.goals || 0), 0)
    + (lineups.home?.players || []).reduce((s, e) => s + (e.statistics?.ownGoals || 0), 0);

  const penaltyAgainstHome = Object.entries(penaltyScored)
    .filter(([name]) => (lineups.away?.players || []).some(e => e.player.name === name))
    .reduce((s, [,v]) => s + v, 0);
  const penaltyAgainstAway = Object.entries(penaltyScored)
    .filter(([name]) => (lineups.home?.players || []).some(e => e.player.name === name))
    .reduce((s, [,v]) => s + v, 0);

  for (const [side, nazione] of [["home", match.home], ["away", match.away]]) {
    result[nazione] = {};
    const goalsAgainst   = side === "home" ? goalsAway : goalsHome;
    const penaltyAgainst = side === "home" ? penaltyAgainstHome : penaltyAgainstAway;
    const players = lineups[side]?.players || [];

    for (const entry of players) {
      const p      = entry.player;
      const stats  = entry.statistics;
      const ruolo  = mapPosition(entry.position || p.position);
      const rating = stats?.rating ? Math.round(parseFloat(stats.rating) * 10) / 10 : null;
      const sv     = entry.substitute === true && !(stats?.minutesPlayed > 0);
      const flags  = extractFlags(stats, ruolo, goalsAgainst, penaltyAgainst, cards[p.name]);

      if (sv) {
        result[nazione][p.name] = { sv: true, flags, source: "sofascore" };
      } else if (rating !== null) {
        result[nazione][p.name] = { v: rating, sv: false, flags, source: "sofascore" };
      }
    }
  }
  return result;
}

async function writeVoti(db, giornata, votiNuovi) {
  const writes = [];
  for (const [nazione, giocatori] of Object.entries(votiNuovi)) {
    for (const [nome, dati] of Object.entries(giocatori)) {
      const ref  = db.ref(`global/voti/${nazione}/${giornata}/${nome}`);
      const snap = await ref.once("value");
      const existing = snap.val() || {};
      // Strategia merge flags:
      // - Se il voto viene da Sofascore per la prima volta → usa flags automatici
      // - Se il superadmin ha già modificato manualmente i flags → preserva le sue modifiche
      const existingFlags = existing.flags || {};
      const hasManualEdits = existing.source === "sofascore" &&
        JSON.stringify(existingFlags) !== JSON.stringify(dati.flags || {});
      writes.push(ref.set({
        ...dati,
        flags: hasManualEdits ? existingFlags : (dati.flags || {}),
      }));
    }
  }
  await Promise.all(writes);
  // Aggiorna _updatedAt così listenGlobal() nel client riceve l'update
  await db.ref("global/_updatedAt").set(Date.now());
}

// ── HANDLER PRINCIPALE ─────────────────────────────────────
exports.handler = async function () {
  const now = Date.now();
  const activeMatches = getActiveMatches(now);

  if (!activeMatches.length) {
    console.log(`[poller] Nessuna partita attiva alle ${new Date(now).toISOString()}`);
    return { statusCode: 200, body: "Nessuna partita attiva" };
  }

  console.log(`[poller] ${activeMatches.length} partite attive: ${activeMatches.map(m => `${m.home}-${m.away}`).join(", ")}`);

  let db;
  try {
    db = getFirebase();
  } catch (err) {
    console.error("[poller] Errore init Firebase:", err.message);
    return { statusCode: 500, body: "Errore Firebase" };
  }

  const results = [];
  for (const match of activeMatches) {
    // Controlla se sono passati 15 min dall'ultimo polling per questa partita
    const doPoll = await shouldPoll(db, match.eventId, now);
    if (!doPoll) {
      console.log(`[poller] ⏭ Skip ${match.home}-${match.away} (polling < 15 min fa)`);
      results.push(`⏭ ${match.home}-${match.away}: skipped`);
      continue;
    }

    try {
      const [lineups, incidents] = await Promise.all([
        fetchRapidAPI(`/matches/get-lineups?matchId=${match.eventId}`),
        fetchRapidAPI(`/matches/get-incidents?matchId=${match.eventId}`),
      ]);
      const voti = await parseLineups(lineups, incidents, match);
      await writeVoti(db, match.giornata, voti);
      const nHome = Object.keys(voti[match.home] || {}).length;
      const nAway = Object.keys(voti[match.away] || {}).length;
      results.push(`✓ ${match.home}(${nHome}) - ${match.away}(${nAway})`);
      console.log(`[poller] ✓ ${match.home}-${match.away}: ${nHome}+${nAway} voti scritti`);
    } catch (err) {
      results.push(`✗ ${match.home}-${match.away}: ${err.message}`);
      console.error(`[poller] ✗ ${match.home}-${match.away}:`, err.message);
    }
  }

  return { statusCode: 200, body: results.join("\n") };
};
