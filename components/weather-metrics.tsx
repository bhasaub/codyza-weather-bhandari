import type { Unit, Weather } from '../lib/types';
import { displayValue, forecastStart, visibility } from '../lib/weather';
export function WeatherMetrics({ weather, unit }: {
    weather: Weather;
    unit: Unit;
}) {
    const { current: c, current_units: units, hourly: h, daily: d } = weather;
    const hour = forecastStart(h.time, c.time);
    const metrics = [
        ['Humidity', displayValue(c.relative_humidity_2m, '%')],
        ['Wind', displayValue(c.wind_speed_10m, units.wind_speed_10m)],
        ['Wind direction', displayValue(c.wind_direction_10m, '°')],
        ['Pressure', unit === 'imperial' ? displayValue(c.surface_pressure == null ? null : Number((c.surface_pressure * 0.029529983).toFixed(2)), 'inHg') : displayValue(c.surface_pressure, units.surface_pressure)],
        ['Cloud cover', displayValue(c.cloud_cover, '%')],
        ['Precipitation', displayValue(c.precipitation, units.precipitation)],
        ['Visibility', visibility(h.visibility[hour], unit === 'imperial')],
        ['UV index', displayValue(h.uv_index[hour])],
        ['Sunrise', d.sunrise[0]?.slice(11) ?? 'Unavailable'],
        ['Sunset', d.sunset[0]?.slice(11) ?? 'Unavailable'],
    ];
    return <section className="metrics">{metrics.map(([label, value]) => <div className="panel metric" key={label}><small>{label}</small><strong>{value}</strong></div>)}</section>;
}
