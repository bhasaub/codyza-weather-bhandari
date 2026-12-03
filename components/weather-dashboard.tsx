'use client';
import { useState } from 'react';
import { defaultPlace } from '../lib/locations';
import type { Place, Unit } from '../lib/types';
import { useWeather } from '../hooks/use-weather';
import { useSavedLocations } from '../hooks/use-saved-locations';
import { Header } from './header';
import { LocationSearch } from './location-search';
import { CurrentWeather } from './current-weather';
import { WeatherMetrics } from './weather-metrics';
import { HourlyForecast, DailyForecast } from './forecasts';
import { AirQualityPanel } from './air-quality';
import { SavedLocations } from './saved-locations';
import { WeatherMap } from './weather-map';

export function WeatherDashboard() {
  const [place, setPlace] = useState<Place>(defaultPlace);
  const [unit, setUnit] = useState<Unit>('imperial');
  const {data: weather, loading, error, retry} = useWeather(place, unit);
  const saved = useSavedLocations();
  function choose(next: Place) { setPlace(next); saved.remember(next); }
  return <main>
    <Header unit={unit} onUnit={setUnit}/>
    <LocationSearch onChoose={choose} recent={saved.recent}/>
    <CurrentWeather place={place} weather={weather} loading={loading} error={error} retry={retry} saved={saved.isSaved(place)} onSave={() => saved.toggle(place)} storageReady={saved.ready}/>
    {weather && <><WeatherMetrics weather={weather} unit={unit}/><HourlyForecast weather={weather}/><DailyForecast weather={weather}/></>}
      <WeatherMap place={place} weather={weather} onChoose={choose} />
      <AirQualityPanel place={place}/>    
<SavedLocations places={saved.favorites} onChoose={choose} error={saved.error}/>
    <footer>Powered by Codyza · Weather data: <a href="https://open-meteo.com/">Open-Meteo</a><p>About Codyza Weather: a global weather information dashboard.</p></footer>
  </main>;
}