// Vercel Function. Only the server reads the production API key.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status, message) => res.status(status).json({ message });
  if (req.method !== "GET") return fail(405, "GET required");
  const key = process.env.WEATHER_API_KEY;
  if (!key) return fail(503, "Weather service is not configured");

  const input = new URL(req.url, "https://localhost").searchParams;
  const type = input.get("type");
  const paths = {
    current: "/data/2.5/weather",
    forecast: "/data/2.5/forecast",
    cities: "/geo/1.0/direct",
  };
  if (!Object.hasOwn(paths, type)) return fail(400, "Invalid request");
  const url = new URL(paths[type], "https://api.openweathermap.org");
  const params = url.searchParams;
  const city = input.get("q")?.trim();

  if (type === "cities" || (type === "current" && city)) {
    if (!city || city.length > 120) return fail(400, "Invalid city");
    params.set("q", city);
  } else {
    for (const [field, max] of [["lat", 90], ["lon", 180]]) {
      const value = input.get(field)?.trim();
      if (!value || !Number.isFinite(Number(value)) || Math.abs(Number(value)) > max) {
        return fail(400, "Invalid coordinates");
      }
      params.set(field, String(Number(value)));
    }
  }

  if (type === "cities") params.set("limit", "5");
  else params.set("units", "metric");
  if (type === "forecast") params.set("cnt", "8");
  params.set("appid", key);

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) return fail(response.status, "Weather request failed");
    return res.status(200).json(await response.json());
  } catch {
    return fail(502, "Weather service unavailable");
  }
}
