'use client';
import type { AirQuality, Place, Unit, Weather } from '../lib/types';
import { useResource } from './use-resource';

export function useWeather(place: Place, unit: Unit) {
  return useResource<Weather>(`/api/weather?lat=${place.latitude}&lon=${place.longitude}&unit=${unit}`, 300_000);
}

export function useAirQuality(place: Place) {
  return useResource<AirQuality>(`/api/air-quality?lat=${place.latitude}&lon=${place.longitude}`, 900_000);
}
