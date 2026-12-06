// Vercel serverless function: fetches LeetCode stats server-side (no CORS issues)
const USER = "f1LmIh7Ust";
module.exports = async (req, res) => {
  try {
    const r = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
        "User-Agent": "Mozilla/5.0 (portfolio)",
      },
      body: JSON.stringify({
        query: `query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}} allQuestionsCount{difficulty count}}`,
        variables: { u: USER },
      }),
    });
    const j = await r.json();
    const ac = j.data.matchedUser.submitStatsGlobal.acSubmissionNum;
    const all = j.data.allQuestionsCount;
    const a = (arr, d) => (arr.find((x) => x.difficulty === d) || {}).count || 0;
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({
      status: "success",
      totalSolved: a(ac, "All"),
      easySolved: a(ac, "Easy"),
      mediumSolved: a(ac, "Medium"),
      hardSolved: a(ac, "Hard"),
      totalEasy: a(all, "Easy"),
      totalMedium: a(all, "Medium"),
      totalHard: a(all, "Hard"),
    });
  } catch (e) {
    res.status(502).json({ status: "error", message: String(e) });
  }
};
