const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherMessage = document.getElementById("weatherMessage");
const weatherResult = document.getElementById("weatherResult");

weatherForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (city === "") {
    weatherMessage.textContent = "Please enter a city name.";
    return;
  }

  weatherMessage.textContent = "Loading weather...";
  weatherResult.classList.add("hidden");

  try {
    // First, find the latitude and longitude of the city.
    const locationUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const locationResponse = await fetch(locationUrl);
    if (!locationResponse.ok) throw new Error("Could not connect to location service.");

    const locationData = await locationResponse.json();
    if (!locationData.results || locationData.results.length === 0) {
      throw new Error("City not found. Please check the spelling.");
    }

    const place = locationData.results[0];

    // Use the coordinates to get current weather information.
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) throw new Error("Could not get weather information.");

    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

    document.getElementById("placeName").textContent = `${place.name}, ${place.country}`;
    document.getElementById("temperature").textContent = `${current.temperature_2m} °C`;
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
    document.getElementById("wind").textContent = `${current.wind_speed_10m} km/h`;
    document.getElementById("condition").textContent = getWeatherCondition(current.weather_code);

    weatherMessage.textContent = "Weather information found.";
    weatherResult.classList.remove("hidden");
  } catch (error) {
    weatherMessage.textContent = error.message;
  }
});

function getWeatherCondition(code) {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather condition available";
}
