'use client';
import { useEffect, useState } from 'react';
import { defaultPlace, parseCoordinates } from '../lib/locations';
import type { Place, Unit } from '../lib/types';
import { useWeather } from '../hooks/use-weather';
import { useAccount } from '../hooks/use-account';
import { useCloudLocations } from '../hooks/use-cloud-locations';
import { Header } from './header';
import { LocationSearch } from './location-search';
import { CurrentWeather } from './current-weather';
import { WeatherMetrics } from './weather-metrics';
import { HourlyForecast, DailyForecast } from './forecasts';
import { AirQualityPanel } from './air-quality';
import { SavedLocations } from './saved-locations';
import { WeatherMap } from './weather-map';
import { WeatherCharts } from './weather-charts';
import { ComparisonPanel } from './comparison-panel';
import { HistoryPanel } from './history-panel';
import { AlertPanel } from './alert-panel';
import { AccountControls } from './account-controls';
import { SiteFooter } from './page-chrome';
export function WeatherDashboard() {
    const [place, setPlace] = useState<Place>(defaultPlace), [unit, setUnit] = useState<Unit>('imperial'), [offline, setOffline] = useState(false);
    const account = useAccount(true);
    const userId = account.user?.id ?? null;
    const saved = useCloudLocations(userId);
    const { data: weather, loading, error, retry } = useWeather(place, unit);
    useEffect(() => { const params = new URLSearchParams(window.location.search); const coords = parseCoordinates(params.get('lat'), params.get('lon')); if (coords)
        setPlace({ name: params.get('name')?.slice(0, 100) || `${coords.latitude}, ${coords.longitude}`, ...coords }); const change = () => setOffline(!navigator.onLine); change(); window.addEventListener('online', change); window.addEventListener('offline', change); return () => { window.removeEventListener('online', change); window.removeEventListener('offline', change); }; }, []);
    function choose(next: Place) { setPlace(next); void saved.remember(next); }
    return <main className="extended"><Header unit={unit} onUnit={setUnit}/><AccountControls />{offline && <p className="offline-banner" role="alert">You are offline. Live updates are unavailable; previously loaded readings may be stale.</p>}<LocationSearch onChoose={choose} recent={saved.recent}/><CurrentWeather place={place} weather={weather} loading={loading} error={error} retry={retry} saved={saved.isSaved(place)} onSave={() => void saved.toggle(place)} storageReady={saved.ready && account.ready}/>{weather && <><WeatherMetrics weather={weather} unit={unit}/><HourlyForecast weather={weather}/><WeatherCharts weather={weather}/><DailyForecast weather={weather}/></>}<AlertPanel place={place}/><WeatherMap place={place} weather={weather} onChoose={choose}/><AirQualityPanel place={place}/><ComparisonPanel place={place} unit={unit} userId={userId}/><HistoryPanel place={place} unit={unit}/><SavedLocations places={saved.favorites} onChoose={choose} error={saved.error}/><SiteFooter /></main>;
}
