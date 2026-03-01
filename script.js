const searchBox = document.querySelector(".searchBox");
const search_bar = document.querySelector(".search-bar");
const card = document.querySelector(".card");
const locationBtn = document.getElementById("locationBtn");


searchBox.addEventListener("submit", async (e) => {
    e.preventDefault();
    const city = search_bar.value.trim();
    if (city) fetchByCity(city);
});

async function fetchByCity(city) {
    try {
        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${city}`;
        const geoRes = await fetch(geoURL);
        const geoData = await geoRes.json();

        if (!geoData.results) throw new Error("City not found");

        const { latitude, longitude, name } = geoData.results[0];
        fetchWeather(latitude, longitude, name);
    } catch (err) {
        showError(err.message);
    }
}

async function fetchWeather(lat, lon, cityName) {
    try {
        const URL = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
        const res = await fetch(URL);
        const data = await res.json();
        displayWeatherInfo(data.current_weather, cityName);
    } catch {
        showError("Unable to fetch weather");
    }
}

function displayWeatherInfo(weather, cityName) {
    card.innerHTML = `
        <div class="weatherCard">
            <h2 class="city">${cityName}</h2>

            <div class="tempRow">
                <img src="${getWeatherIcon(weather.weathercode)}" class="weatherIcon">
                <div class="temp">${weather.temperature}°C</div>
            </div>

            <div class="details">
                🌬 Wind: ${weather.windspeed} km/h
            </div>
        </div>
    `;
}
function getWeatherIcon(code) {
    if (code === 0) return "https://cdn-icons-png.flaticon.com/512/869/869869.png";
    if (code >= 1 && code <= 3) return "https://cdn-icons-png.flaticon.com/512/414/414825.png";
    if (code >= 45 && code <= 48) return "https://cdn-icons-png.flaticon.com/512/4005/4005901.png";
    if (code >= 51 && code <= 67) return "https://cdn-icons-png.flaticon.com/512/3076/3076129.png";
    if (code >= 71 && code <= 77) return "https://cdn-icons-png.flaticon.com/512/642/642102.png";
    if (code >= 80) return "https://cdn-icons-png.flaticon.com/512/1163/1163624.png";
    return "https://cdn-icons-png.flaticon.com/512/414/414825.png";
}

locationBtn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            fetchWeather(latitude, longitude, "Your Location");
        },
        () => showError("Location permission denied")
    );
});

function showError(msg) {
    card.innerHTML = `<div class="weatherCard"><p>${msg}</p></div>`;
}


function changeMode() {
    document.body.classList.toggle("dark-mode");
}

window.onload = () => fetchByCity(DEFAULT_CITY);
