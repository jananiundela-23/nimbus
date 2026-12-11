/**
 * Live weather via Open-Meteo (no API key required).
 *
 * Optional: OpenWeatherMap
 * 1. Get a free key at https://home.openweathermap.org/api_keys
 * 2. Paste it into OPENWEATHER_API_KEY below to use that API instead.
 */
const OPENWEATHER_API_KEY = "";
const DEFAULT_CITY = "London";

const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const button = document.getElementById("search-btn");
const statusEl = document.getElementById("status");
const card = document.getElementById("weather-card");

const cityNameEl = document.getElementById("city-name");
const localTimeEl = document.getElementById("local-time");
const iconEl = document.getElementById("weather-icon");
const temperatureEl = document.getElementById("temperature");
const conditionEl = document.getElementById("condition");
const feelsLikeEl = document.getElementById("feels-like");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");

const WEATHER_CODES = {
  0: { label: "Clear sky", icon: "01" },
  1: { label: "Mainly clear", icon: "02" },
  2: { label: "Partly cloudy", icon: "03" },
  3: { label: "Overcast", icon: "04" },
  45: { label: "Fog", icon: "50" },
  48: { label: "Icy fog", icon: "50" },
  51: { label: "Light drizzle", icon: "09" },
  53: { label: "Drizzle", icon: "09" },
  55: { label: "Heavy drizzle", icon: "09" },
  56: { label: "Light freezing drizzle", icon: "09" },
  57: { label: "Freezing drizzle", icon: "09" },
  61: { label: "Light rain", icon: "10" },
  63: { label: "Rain", icon: "10" },
  65: { label: "Heavy rain", icon: "10" },
  66: { label: "Light freezing rain", icon: "13" },
  67: { label: "Freezing rain", icon: "13" },
  71: { label: "Light snow", icon: "13" },
  73: { label: "Snow", icon: "13" },
  75: { label: "Heavy snow", icon: "13" },
  77: { label: "Snow grains", icon: "13" },
  80: { label: "Light showers", icon: "09" },
  81: { label: "Showers", icon: "09" },
  82: { label: "Heavy showers", icon: "09" },
  85: { label: "Light snow showers", icon: "13" },
  86: { label: "Snow showers", icon: "13" },
  95: { label: "Thunderstorm", icon: "11" },
  96: { label: "Thunderstorm with hail", icon: "11" },
  99: { label: "Severe thunderstorm", icon: "11" },
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = input.value.trim();

  if (!city) {
    showError("Enter a city name to search.");
    return;
  }

  await loadWeather(city);
});

async function loadWeather(city) {
  setLoading(true);
  showStatus("Fetching live weather…");

  try {
    const weather = OPENWEATHER_API_KEY
      ? await fetchOpenWeather(city)
      : await fetchOpenMeteo(city);

    renderWeather(weather);
    showStatus("");
  } catch (error) {
    card.classList.add("is-hidden");
    if (error instanceof TypeError) {
      showError("Network error. Check your connection and try again.");
    } else {
      showError(error.message);
    }
  } finally {
    setLoading(false);
  }
}

async function fetchOpenMeteo(city) {
  const geoResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );

  if (!geoResponse.ok) {
    throw new Error("Weather data is unavailable right now. Try again shortly.");
  }

  const geoData = await geoResponse.json();
  const place = geoData.results?.[0];

  if (!place) {
    throw new Error("City not found. Check the spelling and try again.");
  }

  const weatherResponse = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&timezone=auto`
  );

  if (!weatherResponse.ok) {
    throw new Error("Weather data is unavailable right now. Try again shortly.");
  }

  const weatherData = await weatherResponse.json();
  const current = weatherData.current;
  const code = WEATHER_CODES[current.weather_code] || {
    label: "Unknown conditions",
    icon: "01",
  };
  const dayPart = current.is_day ? "d" : "n";

  return {
    name: place.name,
    country: place.country_code || place.country || "",
    timezone: weatherData.timezone,
    temp: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windKmh: current.wind_speed_10m,
    description: code.label,
    icon: `${code.icon}${dayPart}`,
  };
}

async function fetchOpenWeather(city) {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric`
  );

  if (response.status === 404) {
    throw new Error("City not found. Check the spelling and try again.");
  }

  if (response.status === 401) {
    throw new Error("Invalid API key. Confirm OPENWEATHER_API_KEY in script.js.");
  }

  if (!response.ok) {
    throw new Error("Weather data is unavailable right now. Try again shortly.");
  }

  const data = await response.json();
  const weather = data.weather?.[0];

  return {
    name: data.name,
    country: data.sys.country,
    timezoneOffset: data.timezone,
    temp: data.main.temp,
    feelsLike: data.main.feels_like,
    humidity: data.main.humidity,
    windKmh: data.wind.speed * 3.6,
    description: weather?.description || "Unavailable",
    icon: weather?.icon || "01d",
  };
}

function renderWeather(data) {
  cityNameEl.textContent = data.country ? `${data.name}, ${data.country}` : data.name;
  localTimeEl.textContent = formatLocalTime(data);
  temperatureEl.textContent = Math.round(data.temp);
  conditionEl.textContent = data.description;
  feelsLikeEl.textContent = `${Math.round(data.feelsLike)}°C`;
  humidityEl.textContent = `${Math.round(data.humidity)}%`;
  windEl.textContent = `${Math.round(data.windKmh)} km/h`;
  iconEl.src = `https://openweathermap.org/img/wn/${data.icon}@4x.png`;
  iconEl.alt = `${data.description} icon`;
  card.classList.remove("is-hidden");
}

function formatLocalTime(data) {
  const options = { hour: "2-digit", minute: "2-digit", hour12: false };

  if (data.timezone) {
    return `Local time ${new Intl.DateTimeFormat("en-GB", {
      ...options,
      timeZone: data.timezone,
    }).format(new Date())}`;
  }

  const local = new Date(Date.now() + data.timezoneOffset * 1000);
  const hours = String(local.getUTCHours()).padStart(2, "0");
  const minutes = String(local.getUTCMinutes()).padStart(2, "0");
  return `Local time ${hours}:${minutes}`;
}

function setLoading(isLoading) {
  button.disabled = isLoading;
  input.disabled = isLoading;
}

function showStatus(message) {
  statusEl.classList.remove("error");
  statusEl.textContent = message;
}

function showError(message) {
  statusEl.classList.add("error");
  statusEl.textContent = message;
}

loadWeather(DEFAULT_CITY);
