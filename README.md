# ☁️ Nimbus – Live Weather App

Search any city and get real-time weather in a clean, glassmorphism-style interface.

🔗 **Live demo:** [your-link-here]https://github.com/jananiundela-23/nimbus.git

![Nimbus screenshot]()!](<Screenshot (54).png>)

## Features

- Search weather for any city worldwide
- Shows temperature, weather condition, feels-like, humidity, and wind speed
- Local time for the searched city
- Responsive glassmorphism UI
- No API key required

## Tech Stack

- HTML, CSS, JavaScript (vanilla)
- [Open-Meteo API](https://open-meteo.com/) for weather data (free, no key needed)
- Optional: [OpenWeatherMap API](https://openweathermap.org/api) support
- Built with AI assistance

## Getting Started

No installation or build step needed.

1. **Clone the repo**

   ```bash
   git clone https://github.com/jananiundela-23/nimbus.git
   cd nimbus
   ```

2. **Open the app**

   Open `index.html` in your browser, or use the VS Code Live Server extension.

That's it. The app works out of the box with Open-Meteo.

### Optional: use OpenWeatherMap instead

1. Get a free key at [openweathermap.org/api_keys](https://home.openweathermap.org/api_keys).
2. Paste it into `OPENWEATHER_API_KEY` at the top of `script.js`.

> Don't commit your personal key to a public repo.

## Project Structure

```
nimbus/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Roadmap

- [ ] Error handling for unknown cities


## Author

**Your Name** – [GitHub]https://github.com/jananiundela-23

## License

MIT
