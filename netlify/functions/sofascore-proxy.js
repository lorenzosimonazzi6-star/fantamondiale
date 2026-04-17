const https = require("https");

exports.handler = async function (event) {
  const eventId = event.queryStringParameters?.eventId;

  if (!eventId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "eventId mancante" }),
    };
  }

  // Headers che simulano una richiesta browser reale
  const options = {
    hostname: "api.sofascore.com",
    path: `/api/v1/event/${eventId}/lineups`,
    method: "GET",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Accept: "application/json, text/plain, */*",
      "Accept-Language": "it-IT,it;q=0.9,en-US;q=0.8,en;q=0.7",
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
      Referer: "https://www.sofascore.com/",
      Origin: "https://www.sofascore.com",
    },
  };

  try {
    const data = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          if (res.statusCode !== 200) {
            reject(
              new Error(
                `Sofascore ha risposto con status ${res.statusCode}: ${body}`
              )
            );
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch {
            reject(new Error("Risposta non JSON da Sofascore"));
          }
        });
      });
      req.on("error", reject);
      req.end();
    });

    // Estrae i dati rilevanti da home e away
    const result = { home: [], away: [] };

    for (const side of ["home", "away"]) {
      const players = data[side]?.players || [];
      for (const entry of players) {
        const p = entry.player;
        const stats = entry.statistics;
        // Sofascore usa "rating" come stringa es. "7.2"
        const rating = stats?.rating ? parseFloat(stats.rating) : null;
        // didNotPlay: true se non è entrato
        const didNotPlay =
          entry.substitute === true && !stats?.minutesPlayed;

        result[side].push({
          id: p.id,
          name: p.name,
          shortName: p.shortName,
          position: mapPosition(p.position),
          rating: rating,
          didNotPlay: didNotPlay,
          minutesPlayed: stats?.minutesPlayed || 0,
        });
      }
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(result),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: err.message }),
    };
  }
};

// Mappa posizione Sofascore → nostro formato P/D/C/A
function mapPosition(pos) {
  if (!pos) return "C";
  const p = pos.toUpperCase();
  if (p === "G" || p === "GK" || p === "GOALKEEPER") return "P";
  if (p === "D" || p === "DEFENDER" || p === "DC" || p === "DL" || p === "DR" || p === "WB") return "D";
  if (p === "M" || p === "MIDFIELDER" || p === "MC" || p === "ML" || p === "MR" || p === "AM" || p === "DM") return "C";
  if (p === "F" || p === "FORWARD" || p === "ATTACKER" || p === "ST" || p === "SS" || p === "LW" || p === "RW") return "A";
  return "C";
}
