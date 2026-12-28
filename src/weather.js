// Production calls the Vercel Function. Keep the existing local Vite setup for npm run dev.
async function request(type, fields, signal) {
  const params = new URLSearchParams({ type, ...fields });
  let url = "/api/weather?" + params;

  if (import.meta.env.DEV) {
    const key = import.meta.env.VITE_WEATHER_API_KEY;
    if (!key) throw new Error("Missing local weather key");
    const paths = {
      current: "/data/2.5/weather",
      forecast: "/data/2.5/forecast",
      cities: "/geo/1.0/direct",
    };
    params.delete("type");
    params.set("appid", key);
    if (type === "cities") params.set("limit", "5");
    else params.set("units", "metric");
    if (type === "forecast") params.set("cnt", "8");
    url = "https://api.openweathermap.org" + paths[type] + "?" + params;
  }

  const response = await fetch(url, { signal: signal || AbortSignal.timeout(15000) });
  if (response.status === 404) throw new Error("City or weather endpoint not found");
  if (response.status === 401) throw new Error("Weather API key invalid or inactive");
  if (response.status === 429) throw new Error("Too many requests. Try again later.");
  if (!response.ok) throw new Error("Weather unavailable. Please try again.");
  if (!response.headers.get("content-type")?.includes("json")) {
    throw new Error("Weather API missing. Use npm run dev locally.");
  }
  return response.json();
}

export function getWeather(city) {
  return current({ q: city.trim() });
}

export function getWeatherByLocation(latitude, longitude) {
  return current({ lat: latitude, lon: longitude });
}

async function current(fields) {
  const data = await request("current", fields);
  const id = data.weather[0].id;
  let code = 0;
  if (id >= 200 && id < 300) code = 95;
  else if (id >= 300 && id < 400) code = 51;
  else if (id >= 500 && id < 600) code = 61;
  else if (id >= 600 && id < 700) code = 71;
  else if (id >= 700 && id < 800) code = 45;
  else if (id === 801) code = 1;
  else if (id === 802) code = 2;
  else if (id >= 803) code = 3;

  return {
    city: data.name || fields.q || "Current location",
    country: data.sys.country,
    latitude: data.coord.lat,
    longitude: data.coord.lon,
    temperature: data.main.temp,
    humidity: data.main.humidity,
    feelsLike: data.main.feels_like,
    wind: Number((data.wind.speed * 3.6).toFixed(1)),
    code,
    isDay: data.weather[0].icon.endsWith("d"),
  };
}

export async function getCitySuggestions(city, signal) {
  const data = await request("cities", { q: city.trim() }, signal);
  return data.map(place => ({
    name: place.name,
    state: place.state || "",
    country: place.country,
    latitude: place.lat,
    longitude: place.lon,
  }));
}

export async function getForecast(latitude, longitude) {
  const data = await request("forecast", { lat: latitude, lon: longitude });
  return data.list.map(item => ({
    time: new Date((item.dt + data.city.timezone) * 1000).toLocaleTimeString("en-US", {
      hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC",
    }),
    temperature: item.main.temp,
    description: item.weather[0].main,
    icon: item.weather[0].icon,
    humidity: item.main.humidity,
    rainChance: Math.round((item.pop ?? 0) * 100),
  }));
}
