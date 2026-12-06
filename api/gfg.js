// Vercel serverless function: GeeksforGeeks stats (handles the new {data:{...}} response shape)
const USER = "joelhehehnre";
const H = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  Accept: "application/json, */*",
  Origin: "https://www.geeksforgeeks.org",
  Referer: "https://www.geeksforgeeks.org/",
};
// walk the JSON and collect every key -> value
function flat(o, p = "", out = {}) {
  if (o && typeof o === "object")
    for (const k in o) flat(o[k], p ? p + "." + k : k, out);
  else out[p] = o;
  return out;
}
const pick = (f, re) => {
  const k = Object.keys(f).find((x) => re.test(x.split(".").pop()) && typeof f[x] !== "object" && f[x] !== null && f[x] !== "");
  return k ? f[k] : null;
};
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
  try {
    const u = `https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle=${USER}&article_count=false&redirect=true`;
    const j = await (await fetch(u, { headers: H })).json();
    const f = flat(j.data || j.info || j);
    const solved = pick(f, /^(total_problems_solved|problems_solved|total_solved)$/i);
    const score = pick(f, /^(score|coding_score|overall_coding_score)$/i);
    if (solved != null) {
      let b = null;
      try {
        const r2 = await fetch("https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/", {
          method: "POST",
          headers: { ...H, "Content-Type": "application/json" },
          body: JSON.stringify({ handle: USER, requestType: "", year: "", month: "" }),
        });
        const rs = (await r2.json()).result || {};
        const n = (k) => (rs[k] ? Object.keys(rs[k]).length : 0);
        b = { school: n("School"), basic: n("Basic"), easy: n("Easy"), medium: n("Medium"), hard: n("Hard") };
        if (!(b.school + b.basic + b.easy + b.medium + b.hard)) b = null;
      } catch (e) {}
      return res.status(200).json({ totalProblemsSolved: Number(solved), codingScore: score != null ? Number(score) : null, breakdown: b });
    }
    res.status(502).json({ error: "solved count not in response", keys: Object.keys(f).slice(0, 60) });
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
};
