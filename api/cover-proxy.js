export default async function handler(req, res) {
  const { url } = req.query;
  if (!url || !url.startsWith("https://cdn2.steamgriddb.com/")) {
    return res.status(400).json({ error: "Invalid url" });
  }
  try {
    const response = await fetch(url);
    if (!response.ok) return res.status(502).json({ error: "Fetch failed" });
    const buffer = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", response.headers.get("content-type") || "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(200).send(buffer);
  } catch {
    return res.status(502).json({ error: "Fetch failed" });
  }
}