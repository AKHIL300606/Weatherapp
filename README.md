# Weather App

A responsive weather dashboard developed as part of the Sapphire IQ Frontend Development Internship.

The application provides real-time weather information, location-based weather updates, city search suggestions and weather forecasts using the OpenWeatherMap API.

## Live Demo

https://weatherapp-phi-lake.vercel.app
## Screenshots
<img width="923" height="512" alt="image" src="https://github.com/user-attachments/assets/2ca6d62e-946f-4ac7-8b21-759002998c8c" />
<img width="1824" height="949" alt="image" src="https://github.com/user-attachments/assets/9b07a26e-d148-43c3-86ae-d3f3cc0eb9aa" />

## Features

- Real-time weather information
- Automatic location detection
- Default weather for Hyderabad
- City search with autocomplete suggestions
- Recent search history using localStorage
- Use My Current Location button
- Celsius and Fahrenheit conversion
- Next 24-hour forecast at 3-hour intervals
- Dynamic weather backgrounds
- Humidity, wind speed and feels-like temperature
- Loading indicators and error handling
- Responsive design for mobile and desktop

## Tech Stack

- React.js
- Material UI (MUI)
- JavaScript
- HTML5 and CSS3
- OpenWeatherMap REST API
- Fetch API with Async/Await
- Vite
- Vercel Functions

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/AKHIL300606/Weatherapp.git
```

### 2. Navigate to the project directory

```bash
cd Weatherapp
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root directory.

```env
VITE_WEATHER_API_KEY=your_openweathermap_api_key
```

Get an API key from https://openweathermap.org/

Do not commit your actual API key.

### 5. Run the application

```bash
npm run dev
```

### 6. Build for production

```bash
npm run build
```

### 7. Run lint checks

```bash
npm run lint
```

## Deployment

The application is deployed on Vercel.

Production API requests are handled through a Vercel
Function using the WEATHER_API_KEY environment variable.

## API Integration

- Current Weather Data API
- Geocoding API
- 5 Day / 3 Hour Forecast API

## Author

Akhil Kumar

GitHub: https://github.com/AKHIL300606

## Internship

Sapphire IQ – Frontend Development Internship
