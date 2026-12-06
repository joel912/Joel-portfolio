// Vercel serverless function: GeeksforGeeks stats, with several fallbacks and debug info
const USER = "joelhehehnre";
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  Accept: "application/json, text/html, */*",
  Origin: "https://www.geeksforgeeks.org",
  Referer: "https://www.geeksforgeeks.org/",
};
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
  const log = [];
  const ok = (solved, score, via) =>
    res.status(200).json({ totalProblemsSolved: solved, codingScore: score, via });

  // 1) JSON profile API
  try {
    const u = `https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle=${USER}&article_count=false&redirect=true`;
    const r = await fetch(u, { headers: H });
    const t = await r.text();
    log.push({ step: "authapi", status: r.status, sample: t.slice(0, 160) });
    const i = (JSON.parse(t).info) || {};
    if (i.total_problems_solved != null) return ok(i.total_problems_solved, i.score, "authapi");
  } catch (e) { log.push({ step: "authapi", error: String(e) }); }

  // 2) Profile page HTML (embedded JSON)
  try {
    const r = await fetch(`https://www.geeksforgeeks.org/profile/${USER}`, { headers: H });
    const html = await r.text();
    log.push({ step: "page", status: r.status, length: html.length });
    const a = html.match(/"total_problems_solved"\s*:\s*(\d+)/);
    const b = html.match(/"(?:score|codingScore|overall_coding_score)"\s*:\s*(\d+)/);
    if (a) return ok(Number(a[1]), b ? Number(b[1]) : null, "page");
  } catch (e) { log.push({ step: "page", error: String(e) }); }

  res.status(502).json({ error: "GfG data not found", attempts: log });
};
