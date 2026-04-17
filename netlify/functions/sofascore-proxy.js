const https = require("https");

exports.handler = async function (event) {
  const eventId = event.queryStringParameters?.eventId;

  if (!eventId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "eventId mancante" }),
    };
  }

  try {
    const data = await fetchRapidAPI(eventId);
    const result = parseLineups(data);
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(result),
    };
  } catch (err) {
    // Partita non ancora disponibile su Sofascore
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
  if (["G", "GK", "GOALKEEPER"].includes(p)) return "P";
  if (["D", "DEFENDER", "DC", "DL", "DR", "WB"].includes(p)) return "D";
  if (["M", "MIDFIELDER", "MC", "ML", "MR", "AM", "DM"].includes(p)) return "C";
  if (["F", "FORWARD", "ATTACKER", "ST", "SS", "LW", "RW"].includes(p)) return "A";
  return "C";
}

function parseLineups(data) {
  const result = { home: [], away: [] };
  for (const side of ["home", "away"]) {
    const players = data[side]?.players || [];
    for (const entry of players) {
      const p = entry.player;
      const stats = entry.statistics;
      const rating = stats?.rating ? Math.round(parseFloat(stats.rating) * 10) / 10 : null;
      const didNotPlay = entry.substitute === true && !(stats?.minutesPlayed > 0);
      result[side].push({
        id: p.id,
        name: p.name,
        shortName: p.shortName,
        position: mapPosition(entry.position || p.position),
        rating,
        didNotPlay,
        minutesPlayed: stats?.minutesPlayed || 0,
      });
    }
  }
  return result;
}
