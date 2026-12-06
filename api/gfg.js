// Vercel serverless function: fetches GeeksforGeeks stats server-side
const USER = "joelhehehnre";
const H = { "User-Agent": "Mozilla/5.0 (portfolio)", Accept: "application/json,text/html" };
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  try {
    const r = await fetch(`https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle=${USER}`, { headers: H });
    const j = await r.json();
    const i = j.info || {};
    if (i.total_problems_solved != null)
      return res.status(200).json({ totalProblemsSolved: i.total_problems_solved, codingScore: i.score });
  } catch (e) {}
  try {
    const html = await (await fetch(`https://www.geeksforgeeks.org/profile/${USER}`, { headers: H })).text();
    const m = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
    const u = JSON.parse(m[1]).props.pageProps.userInfo;
    return res.status(200).json({ totalProblemsSolved: u.total_problems_solved, codingScore: u.score });
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
};
