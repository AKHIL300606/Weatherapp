 const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

// Search weather by city name
export function getWeather(city) {
  return fetchWeather({ q: city.trim() });
}

// Get weather using current location
export function getWeatherByLocation(latitude, longitude) {
  return fetchWeather({
    lat: latitude,
    lon: longitude,
  });
}

// Fetch weather information
async function fetchWeather(location) {
  if (!API_KEY) {
    throw new Error("API key is missing");
  }

  const params = new URLSearchParams({
    ...location,
    appid: API_KEY,
    units: "metric",
  });

  let response;

  try {
    response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?${params}`,
      { signal: AbortSignal.timeout(12000) }
    );
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw new Error("Weather request timed out. Try again.");
    }

    throw new Error("Check your internet connection");
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("City not found");
    }

    if (response.status === 401) {
      throw new Error("API key invalid or not activated");
    }

    if (response.status === 429) {
      throw new Error("Too many requests. Try again later.");
    }

    throw new Error("Unable to fetch weather");
  }

  const data = await response.json();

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
    city: data.name || location.q || "Current location",
    latitude: data.coord.lat,
    longitude: data.coord.lon,
    country: data.sys.country,
    temperature: data.main.temp,
    humidity: data.main.humidity,
    feelsLike: data.main.feels_like,
    wind: Number((data.wind.speed * 3.6).toFixed(1)),
    code: code,
    isDay: data.weather[0].icon.endsWith("d"),
  };
}
// Get city suggestions
export async function getCitySuggestions(city, signal) {
  const response = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city.trim())}&limit=5&appid=${API_KEY}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Unable to fetch suggestions");
  }

  const data = await response.json();

  return data.map((place) => ({
    name: place.name,
    state: place.state || "",
    country: place.country,
    latitude: place.lat,
    longitude: place.lon,
  }));
}
// Next 24 hours weather forecast
export async function getForecast(latitude, longitude) {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&cnt=8`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch forecast");
  }

  const data = await response.json();

  return data.list.map((item) => {
    const localTime = new Date(
      (item.dt + data.city.timezone) * 1000
    );

    return {
      time: localTime.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      }),
      temperature: item.main.temp,
      description: item.weather[0].main,
      icon: item.weather[0].icon,
      humidity: item.main.humidity,
      rainChance: Math.round(item.pop * 100),
    };
  });
}