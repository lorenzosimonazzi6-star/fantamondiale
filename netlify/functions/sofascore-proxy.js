const https = require("https");

exports.handler = async function (event) {
  const eventId = event.queryStringParameters?.eventId;
  if (!eventId) {
    return { statusCode: 400, body: JSON.stringify({ error: "eventId mancante" }) };
  }

  try {
    const data   = await fetchRapidAPI(eventId);
    const result = parseLineups(data);
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify(result),
    };
  } catch (err) {
    if (err.status === 404) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ home: [], away: [], unavailable: true, reason: "Dati non ancora disponibili" }),
      };
    }
    return {
      statusCode: err.status || 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: err.message }),
    };
  }
};

function fetchRapidAPI(matchId) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "sofascore.p.rapidapi.com",
      path: `/matches/get-lineups?matchId=${matchId}`,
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
          const err = new Error(`RapidAPI status ${res.statusCode}: ${raw.slice(0, 200)}`);
          err.status = res.statusCode;
          reject(err);
          return;
        }
        try { resolve(JSON.parse(raw)); }
        catch { reject(new Error("Risposta non JSON da RapidAPI")); }
      });
    });
    req.on("error", reject);
    req.end();
  });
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

// Estrae i flags (bonus/malus) dalle statistiche grezze di Sofascore
function extractFlags(stats, ruolo, goalsAgainst) {
  if (!stats) return {};
  const flags = {};

  // ── BONUS ──────────────────────────────────────────────
  // Gol (multi) — tutti i ruoli
  if (stats.goals > 0)
    flags.gol = stats.goals;

  // Assist (multi) — tutti i ruoli
  if (stats.goalAssist > 0)
    flags.assist = stats.goalAssist;

  // Solo portiere
  if (ruolo === "P") {
    // Rigore parato (multi)
    if (stats.penaltySave > 0)
      flags.rigpar = stats.penaltySave;

    // Porta inviolata: portiere ha giocato >=90 min e la squadra avversaria ha segnato 0
    if (stats.minutesPlayed >= 90 && goalsAgainst === 0)
      flags.pi = 1;

    // Gol subiti (multi) — deducibile dai gol avversari
    if (goalsAgainst > 0)
      flags.gs = goalsAgainst;
  }

  // ── MALUS ──────────────────────────────────────────────
  // Ammonizione (singolo)
  if (stats.yellowCards > 0)
    flags.amm = true;

  // Espulsione (singolo) — rosso diretto o doppio giallo
  if (stats.redCards > 0 || stats.yellowRedCards > 0)
    flags.esp = true;

  // Autogol (multi)
  if (stats.ownGoals > 0)
    flags.aut = stats.ownGoals;

  // Rigore sbagliato (singolo)
  if (stats.penaltyMiss > 0)
    flags.rig = true;

  return flags;
}

function parseLineups(data) {
  const result = { home: [], away: [] };

  // Calcola gol segnati da ciascuna squadra per porta inviolata e gol subiti
  const goalsHome = (data.home?.players || [])
    .reduce((sum, e) => sum + (e.statistics?.goals || 0), 0);
  const goalsAway = (data.away?.players || [])
    .reduce((sum, e) => sum + (e.statistics?.goals || 0), 0);

  for (const side of ["home", "away"]) {
    const goalsAgainst = side === "home" ? goalsAway : goalsHome;
    const players = data[side]?.players || [];

    for (const entry of players) {
      const p      = entry.player;
      const stats  = entry.statistics;
      const ruolo  = mapPosition(entry.position || p.position);
      const rating = stats?.rating ? Math.round(parseFloat(stats.rating) * 10) / 10 : null;
      const didNotPlay = entry.substitute === true && !(stats?.minutesPlayed > 0);
      const flags  = extractFlags(stats, ruolo, goalsAgainst);

      result[side].push({
        id: p.id,
        name: p.name,
        shortName: p.shortName,
        position: ruolo,
        rating,
        flags,
        didNotPlay,
        minutesPlayed: stats?.minutesPlayed || 0,
      });
    }
  }
  return result;
}
