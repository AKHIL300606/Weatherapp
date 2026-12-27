import { useState, useEffect } from "react";
import { getForecast } from "./weather";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";

function InfoBox(props) {
  const weather = props.weather;
  const unit = props.unit;

  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let cardClass = "weather-card";

  if (weather.temperature <= 0) {
    cardClass = "weather-card snow-theme";
  }

  let nextUnit = "F";

  if (unit === "F") {
    nextUnit = "C";
  }

  let dayNight = "Night";
  let dayIcon = "🌙";

  if (weather.isDay) {
    dayNight = "Day";
    dayIcon = "☀️";
  }

  function changeUnit() {
    props.setUnit(nextUnit);
  }

  // Fetch forecast when location changes
  useEffect(() => {
    let active = true;

    async function loadForecast() {
      setLoading(true);
      setError("");
      setForecast([]);

      try {
        const data = await getForecast(
          weather.latitude,
          weather.longitude
        );

        if (active) {
          setForecast(data);
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadForecast();

    return () => {
      active = false;
    };
  }, [weather.latitude, weather.longitude]);

  // Forecast weather icons
  function getForecastIcon(icon) {
    if (icon === "01d") return "☀️";
    if (icon === "01n") return "🌙";
    if (icon === "02d") return "🌤️";
    if (icon === "02n") return "☁️";

    if (icon.startsWith("03")) return "☁️";
    if (icon.startsWith("04")) return "☁️";
    if (icon.startsWith("09")) return "🌧️";
    if (icon.startsWith("10")) return "🌦️";
    if (icon.startsWith("11")) return "⛈️";
    if (icon.startsWith("13")) return "❄️";
    if (icon.startsWith("50")) return "🌫️";

    return "🌤️";
  }

  return (
    <>
      {/* Current Weather */}

      <section className={cardClass}>

        <p className="location">
          📍 {weather.city}, {weather.country}
        </p>

        <div className="weather-main">

          <div>
            <h1>
              {props.convertTemp(weather.temperature)}°{unit}
            </h1>

            <p>
              {props.getWeatherDescription(weather.code)}
            </p>
          </div>

          <span className="weather-icon">
            {props.getWeatherIcon(
              weather.code,
              weather.isDay
            )}
          </span>

        </div>

        <button
          className="unit-toggle"
          onClick={changeUnit}
        >
          Switch to °{nextUnit}
        </button>

        <p className="date">
          Live weather information
        </p>

      </section>

      {/* Weather Forecast */}

      <section className="forecast-section">

        <div className="forecast-header">
          <h3>Next 24 Hours</h3>
          <span>3-hour intervals</span>
        </div>

        {loading && (
          <div className="forecast-loading">
            <CircularProgress size={28} />
            <p>Loading forecast...</p>
          </div>
        )}

        {error && (
          <Alert severity="error">
            {error}
          </Alert>
        )}

        {!loading && !error && (
          <div className="forecast-container">

            {forecast.map((item, index) => (
              <div className="forecast-card" key={index}>

                <p className="forecast-time">
                  {item.time}
                </p>

                <span className="forecast-icon">
                  {getForecastIcon(item.icon)}
                </span>

                <h2>
                  {props.convertTemp(item.temperature)}°{unit}
                </h2>

                <p className="forecast-description">
                  {item.description}
                </p>

                <p className="rain-chance">
                  💧 {item.rainChance}%
                </p>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* Today's Highlights */}

      <h3>Today's Highlights</h3>

      <section className="details">

        <div className="detail-card">
          <span>💧</span>
          <p>Humidity</p>
          <h2>{weather.humidity}%</h2>
        </div>

        <div className="detail-card">
          <span>💨</span>
          <p>Wind Speed</p>
          <h2>{weather.wind} km/h</h2>
        </div>

        <div className="detail-card">
          <span>🌡️</span>
          <p>Feels Like</p>
          <h2>
            {props.convertTemp(weather.feelsLike)}°{unit}
          </h2>
        </div>

        <div className="detail-card">
          <span>{dayIcon}</span>
          <p>Day / Night</p>
          <h2>{dayNight}</h2>
        </div>

      </section>
    </>
  );
}

export default InfoBox;