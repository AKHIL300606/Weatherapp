import { useState, useEffect, useRef } from "react";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import { getWeather, getWeatherByLocation } from "./weather";
import SearchBox from "./SearchBox";
import InfoBox from "./InfoBox";
import "./App.css";

// Weather Icons
function getWeatherIcon(code, isDay) {
  if (code === 0) {
    return isDay ? "☀️" : "🌙";
  }

  if (code <= 3) {
    return isDay ? "🌤️" : "☁️";
  }

  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌦️";
  if (code >= 85 && code <= 86) return "❄️";
  if (code >= 95) return "⛈️";

  return "🌤️";
}

// Weather Description
function getWeatherDescription(code) {
  if (code === 0) return "Clear Sky";
  if (code <= 2) return "Partly Cloudy";
  if (code === 3) return "Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Rain Showers";
  if (code <= 86) return "Snow Showers";
  if (code <= 99) return "Thunderstorm";

  return "Unknown Weather";
}

// Dynamic Weather Background
function getBackground(weather) {
  if (!weather) {
    return "default-bg";
  }

  const code = weather.code;

  if (code >= 95) {
    return "storm-bg";
  }

  if (
    (code >= 71 && code <= 77) ||
    (code >= 85 && code <= 86)
  ) {
    return "snow-bg";
  }

  if (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82)
  ) {
    return "rain-bg";
  }

  if (code === 45 || code === 48) {
    return "fog-bg";
  }

  if (!weather.isDay) {
    return "night-bg";
  }

  if (code === 0) {
    return "sunny-bg";
  }

  if (code === 1 || code === 2) {
    return "partly-cloudy-bg";
  }

  return "cloudy-bg";
}

function App() {
  const [city, setCity] = useState("Hyderabad");
  const [weather, setWeather] = useState(null);
  const [unit, setUnit] = useState("C");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Load recent searches
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem("recentSearches");
      const history = saved ? JSON.parse(saved) : [];

      if (!Array.isArray(history)) return [];

      return history
        .filter((item) => item && typeof item.name === "string")
        .slice(0, 5);
    } catch {
      return [];
    }
  });

  const requestId = useRef(0);
  const edited = useRef(false);

  // Save recent searches in localStorage
  useEffect(() => {
    try {
      if (recentSearches.length === 0) {
        localStorage.removeItem("recentSearches");
      } else {
        localStorage.setItem(
          "recentSearches",
          JSON.stringify(recentSearches)
        );
      }
    } catch {
      console.log("Unable to save search history");
    }
  }, [recentSearches]);

  // Add city to recent searches
  function saveRecentSearch(place) {
    setRecentSearches((previous) => {
      const filtered = previous.filter((item) => {
        return !(
          item.name.toLowerCase() === place.name.toLowerCase() &&
          item.country === place.country &&
          (item.state || "") === (place.state || "")
        );
      });

      return [place, ...filtered].slice(0, 5);
    });
  }

  // Clear search history
  function clearHistory() {
    setRecentSearches([]);
  }

  // Temperature conversion
  function convertTemp(temp) {
    if (unit === "C") {
      return Math.round(temp);
    }

    return Math.round(temp * 9 / 5 + 32);
  }

  // Default city and automatic location
  useEffect(() => {
    const initialId = ++requestId.current;

    async function loadWeather(id, request, local) {
      setLoading(true);
      setError("");

      try {
        const result = await request;

        if (id !== requestId.current) return;

        setWeather(result);

        if (!edited.current) {
          setCity(result.city);
        }
      } catch (error) {
        if (id !== requestId.current) return;

        if (local) {
          setNotice(
            "Local weather unavailable. Using Hyderabad."
          );

          return loadWeather(
            ++requestId.current,
            getWeather("Hyderabad,IN"),
            false
          );
        }

        setError(error.message);
      } finally {
        if (id === requestId.current) {
          setLoading(false);
        }
      }
    }

    // Load default Hyderabad weather
    loadWeather(
      initialId,
      getWeather("Hyderabad,IN"),
      false
    );

    // Location permission denied
    function unavailable() {
      if (initialId === requestId.current) {
        setNotice(
          "Location unavailable or blocked. Using Hyderabad."
        );
      }
    }

    // Automatic location detection
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (initialId !== requestId.current) return;

          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;

          const request = getWeatherByLocation(
            latitude,
            longitude
          );

          loadWeather(
            ++requestId.current,
            request,
            true
          );
        },
        unavailable,
        {
          timeout: 8000,
          maximumAge: 300000,
        }
      );
    } else {
      unavailable();
    }

    return () => {
      requestId.current++;
    };
  }, []);

  // Manual city search
  async function searchWeather(event) {
    event.preventDefault();

    if (city.trim() === "") {
      setError("Please enter a city name");
      return;
    }

    const id = ++requestId.current;

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const result = await getWeather(city.trim());

      if (id === requestId.current) {
        setWeather(result);

        saveRecentSearch({
          name: result.city,
          country: result.country,
        });
      }
    } catch (error) {
      if (id === requestId.current) {
        setError(error.message);
        setWeather(null);
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
      }
    }
  }

  // Select city from suggestions or recent searches
  async function selectCity(place) {
    const id = ++requestId.current;

    edited.current = true;

    setCity(place.name);
    setLoading(true);
    setError("");
    setNotice("");

    try {
      let result;

      if (
        Number.isFinite(place.latitude) &&
        Number.isFinite(place.longitude)
      ) {
        result = await getWeatherByLocation(
          place.latitude,
          place.longitude
        );
      } else {
        const location = place.country
          ? `${place.name},${place.country}`
          : place.name;

        result = await getWeather(location);
      }

      if (id === requestId.current) {
        setWeather({
          ...result,
          city: place.name,
          country: place.country || result.country,
        });

        saveRecentSearch(place);
      }
    } catch (error) {
      if (id === requestId.current) {
        setError(error.message);
        setWeather(null);
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
      }
    }
  }

  // Use My Current Location
  function handleCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Location is not supported by your browser");
      return;
    }

    const id = ++requestId.current;

    setLoading(true);
    setError("");
    setNotice("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (id !== requestId.current) return;

        try {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;

          const result = await getWeatherByLocation(
            latitude,
            longitude
          );

          if (id === requestId.current) {
            setWeather(result);
            setCity(result.city);
            edited.current = true;
          }
        } catch (error) {
          if (id === requestId.current) {
            setError(error.message);
          }
        } finally {
          if (id === requestId.current) {
            setLoading(false);
          }
        }
      },

      (error) => {
        if (id !== requestId.current) return;

        if (error.code === 1) {
          setError("Please allow location permission");
        } else if (error.code === 2) {
          setError("Location information unavailable");
        } else if (error.code === 3) {
          setError("Location request timed out");
        } else {
          setError("Unable to detect your location");
        }

        setLoading(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  return (
    <div className={`app ${getBackground(weather)}`}>

      {/* Header */}

      <header className="header">
        <h2>☁ Weather</h2>
        <span>Live Weather Dashboard</span>
      </header>

      <main className="container">

        {/* Search Box */}

        <SearchBox
          city={city}
          setCity={(value) => {
            edited.current = true;
            setCity(value);
          }}
          searchWeather={searchWeather}
          selectCity={selectCity}
          loading={loading}
        />

        {/* Current Location Button */}

        <div className="location-container">
          <button
            type="button"
            className="location-btn"
            onClick={handleCurrentLocation}
            disabled={loading}
          >
            📍 Use My Current Location
          </button>
        </div>

        {/* Recent Searches */}

        {recentSearches.length > 0 && (
          <div className="recent-searches">

            <div className="recent-header">
              <h3>Recent Searches</h3>

              <button
                type="button"
                className="clear-history"
                onClick={clearHistory}
              >
                Clear History
              </button>
            </div>

            <div className="recent-cities">
              {recentSearches.map((place) => (
                <button
                  type="button"
                  key={`${place.name}-${place.state || ""}-${place.country}`}
                  className="recent-city"
                  onClick={() => selectCity(place)}
                  disabled={loading}
                >
                  {place.name}, {place.country}
                </button>
              ))}
            </div>

          </div>
        )}

        {/* Location Notification */}

        {notice && !error && (
          <Alert
            severity="info"
            sx={{ mb: 2 }}
            onClose={() => setNotice("")}
          >
            {notice}
          </Alert>
        )}

        {/* Loading */}

        {loading && (
          <div
            style={{
              textAlign: "center",
              margin: "20px",
            }}
          >
            <CircularProgress />
            <p>Fetching weather information...</p>
          </div>
        )}

        {/* Error Handling */}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Weather Information and Forecast */}

        {weather && (
          <InfoBox
            weather={weather}
            unit={unit}
            setUnit={setUnit}
            convertTemp={convertTemp}
            getWeatherIcon={getWeatherIcon}
            getWeatherDescription={getWeatherDescription}
          />
        )}

        {/* Footer */}

        <footer>
          Weather App • by AKHIL KUMAR
        </footer>

      </main>
    </div>
  );
}

export default App;