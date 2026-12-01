import { useLocales } from 'expo-localization';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { WeatherSnapshot } from '../domain/weather';
import {
  DEFAULT_LOCATION_LABEL,
  formatWeatherDisplay,
  resolveTemperatureUnit,
  type TemperatureUnit,
  type WeatherDisplayValues,
} from '../lib/weatherFormatting';
import {
  LocationAccessError,
  requestForegroundCoordinates,
  reverseGeocodeLocationLabel,
} from '../services/location';
import { fetchWeather, WeatherDataError } from '../services/openMeteo';
import { cancelInFlightWeatherLoad } from './weatherLoadLifecycle';

export const WEATHER_STALE_AFTER_MS = 30 * 60 * 1000;

export type WeatherLoadStatus =
  | 'loading'
  | 'ready'
  | 'locationDenied'
  | 'offline'
  | 'weatherError';

interface WeatherState {
  status: WeatherLoadStatus;
  weather: WeatherSnapshot | null;
  locationLabel: string;
  fetchedAtMs: number | null;
  isRefreshing: boolean;
}

export interface UseWeatherResult {
  status: WeatherLoadStatus;
  weather: WeatherSnapshot | null;
  locationLabel: string;
  fetchedAtMs: number | null;
  isRefreshing: boolean;
  display: WeatherDisplayValues | null;
  locale: string;
  temperatureUnit: TemperatureUnit;
  retry: () => void;
}

function isOfflineFailure(error: unknown): boolean {
  if (error instanceof WeatherDataError || error instanceof LocationAccessError) {
    return false;
  }

  if (error instanceof TypeError) {
    return true;
  }

  return (
    error instanceof Error &&
    /network request failed|fetch failed|internet connection|offline/i.test(error.message)
  );
}

function statusForFailure(error: unknown): Exclude<WeatherLoadStatus, 'loading' | 'ready'> {
  if (error instanceof LocationAccessError) {
    return 'locationDenied';
  }

  return isOfflineFailure(error) ? 'offline' : 'weatherError';
}

function isStale(lastFetchAtMs: number | null, nowMs = Date.now()): boolean {
  return lastFetchAtMs === null || nowMs - lastFetchAtMs >= WEATHER_STALE_AFTER_MS;
}

export function useWeather(): UseWeatherResult {
  const [primaryLocale] = useLocales();
  const locale = primaryLocale?.languageTag || 'en-US';
  const temperatureUnit = resolveTemperatureUnit(primaryLocale?.temperatureUnit);
  const [state, setState] = useState<WeatherState>({
    status: 'loading',
    weather: null,
    locationLabel: DEFAULT_LOCATION_LABEL,
    fetchedAtMs: null,
    isRefreshing: false,
  });
  const mountedRef = useRef(true);
  const inFlightRef = useRef<AbortController | null>(null);
  const lastFetchAtRef = useRef<number | null>(null);

  const load = useCallback(async (force: boolean) => {
    if (AppState.currentState !== 'active' || inFlightRef.current) {
      return;
    }

    if (!force && !isStale(lastFetchAtRef.current)) {
      return;
    }

    const controller = new AbortController();
    inFlightRef.current = controller;
    setState((current) => ({
      ...current,
      status: current.weather ? 'ready' : 'loading',
      isRefreshing: current.weather !== null,
    }));

    try {
      const coordinates = await requestForegroundCoordinates();
      if (controller.signal.aborted) {
        return;
      }

      const [weather, locationLabel] = await Promise.all([
        fetchWeather(coordinates, controller.signal),
        reverseGeocodeLocationLabel(coordinates),
      ]);

      if (!mountedRef.current || controller.signal.aborted) {
        return;
      }

      const fetchedAtMs = Date.now();
      lastFetchAtRef.current = fetchedAtMs;
      setState({
        status: 'ready',
        weather,
        locationLabel,
        fetchedAtMs,
        isRefreshing: false,
      });
    } catch (error) {
      if (!mountedRef.current || controller.signal.aborted) {
        return;
      }

      setState((current) => ({
        ...current,
        status: statusForFailure(error),
        isRefreshing: false,
      }));
    } finally {
      if (inFlightRef.current === controller) {
        inFlightRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    if (AppState.currentState === 'active') {
      void load(false);
    }

    let previousState = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextState) => {
      const returnedToForeground = previousState !== 'active' && nextState === 'active';
      previousState = nextState;

      if (nextState === 'background') {
        if (cancelInFlightWeatherLoad(inFlightRef)) {
          setState((current) =>
            current.isRefreshing ? { ...current, isRefreshing: false } : current
          );
        }
      } else if (returnedToForeground) {
        void load(false);
      }
    });

    return () => {
      mountedRef.current = false;
      cancelInFlightWeatherLoad(inFlightRef);
      subscription.remove();
    };
  }, [load]);

  const display = useMemo(
    () =>
      state.weather
        ? formatWeatherDisplay(state.weather, temperatureUnit, locale)
        : null,
    [locale, state.weather, temperatureUnit]
  );
  const retry = useCallback(() => {
    void load(true);
  }, [load]);

  return {
    ...state,
    display,
    locale,
    temperatureUnit,
    retry,
  };
}
