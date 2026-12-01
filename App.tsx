import { useEffect, useMemo, useState } from 'react';
import { Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { WeatherScreen } from './src/components/WeatherScreen';
import {WidgetSceneryHost} from './src/widget/WidgetSceneryHost';
import {publishWidgetPreview} from './src/dev/widgetPreview';
import {buildWeatherScreenModel} from './src/lib/weatherScreenModel';
import { PREVIEW_SEEDS, PREVIEW_WEATHER } from './src/dev/fixtures';
import { parsePreviewLink,parsePreviewTime,parseStudioLink,stagesWidgetPreview } from './src/dev/studioLink';
import {forecastPresentation} from './src/lib/forecastPresentation';
import { useWeather } from './src/hooks/useWeather';
import {useForecastDay} from './src/hooks/useForecastDay';
import {
  formatWeatherDisplay,
} from './src/lib/weatherFormatting';
import { resolveGubScene } from './src/state/resolver';
import { updateWeatherGoblinWidget } from './src/widget';
import {installUserTimingDrain} from './src/dev/userTimingDrain';

/**
 * The app resolves a scene and hands it to the screen. Nothing here decides what
 * Gub is doing; the resolver is the single source of that decision, shared with
 * the widget, the studio, and the CLI.
 */

export default function App() {
  const weatherResult = useWeather();
  const [previewIndex, setPreviewIndex] = useState(-1);
  const [widgetPreviewRequest,setWidgetPreviewRequest]=useState(0);
  const [studioSeconds, setStudioSeconds] = useState<number | undefined>();
  const [studioRenderer, setStudioRenderer] = useState<'rig'|'atlas'>('rig');
  const preview = __DEV__ && previewIndex >= 0 ? PREVIEW_SEEDS[previewIndex] : null;

  const liveScene = useMemo(() => {
    if (weatherResult.status === 'ready' && weatherResult.weather) {
      return resolveGubScene({ mode: 'weather', snapshot: weatherResult.weather });
    }
    // A ready status with no snapshot is still unusable input, so it lands on
    // confused rather than on a lifecycle state that would misdescribe it.
    if (weatherResult.status === 'ready') {
      return resolveGubScene({ mode: 'confused' });
    }
    return resolveGubScene({ mode: weatherResult.status });
  }, [weatherResult.status, weatherResult.weather]);

  const previewDisplay = useMemo(
    () => formatWeatherDisplay(preview?.snapshot??PREVIEW_WEATHER, weatherResult.temperatureUnit, weatherResult.locale),
    [preview, weatherResult.locale, weatherResult.temperatureUnit]
  );

  const previewScene = useMemo(() => {
    if (!preview) {
      return null;
    }
    if (preview.mode) {
      return resolveGubScene({ mode: preview.mode });
    }
    return resolveGubScene({
      mode: 'weather',
      snapshot: preview.snapshot??PREVIEW_WEATHER,
      overrides: preview.overrides,
    });
  }, [preview]);

  const scene = previewScene ?? liveScene;
  const display = previewScene ? previewDisplay : weatherResult.display;
  const location = previewScene ? preview?.location??'Gub test yard' : weatherResult.locationLabel;
  const snapshot = previewScene ? preview?.snapshot??PREVIEW_WEATHER : weatherResult.weather;
  const forecastNowMs=useForecastDay(snapshot?.timezone,previewScene?snapshot?.observedAtMs:undefined);
  const forecast = useMemo(()=>snapshot&&scene.mode==='weather'?forecastPresentation(snapshot,weatherResult.temperatureUnit,weatherResult.locale,forecastNowMs):undefined,[snapshot,scene.mode,forecastNowMs,weatherResult.temperatureUnit,weatherResult.locale]);

  const model = useMemo(
    () => buildWeatherScreenModel({ scene, display, location }),
    [scene, display, location]
  );

  useEffect(() => {
    if (weatherResult.status !== 'ready' || !weatherResult.weather || !weatherResult.fetchedAtMs) {
      return;
    }

    void updateWeatherGoblinWidget(weatherResult.weather, {
      locale: weatherResult.locale,
      temperatureUnit: weatherResult.temperatureUnit,
    }).catch((error) => {
      if (__DEV__) {
        console.warn('Gub could not update the widget timeline.', error);
      }
    });
  }, [
    weatherResult.fetchedAtMs,
    weatherResult.locale,
    weatherResult.status,
    weatherResult.temperatureUnit,
    weatherResult.weather,
  ]);

  // Development only: React's dev renderer logs every render as a User Timing
  // measure and React Native keeps them all; drain the buffer so a long dev
  // session does not grow by tens of MB a minute.
  useEffect(() => (__DEV__ ? installUserTimingDrain() : undefined), []);

  useEffect(() => {
    const handleDeepLink = (url: string | null) => {
      if (!url) {
        return;
      }

      if (__DEV__ && url.startsWith('weather-goblin://studio/')) {
        const audition = parseStudioLink(url);
        if (audition) {
          setPreviewIndex(audition.index);
          setStudioRenderer(audition.renderer);
          setStudioSeconds(audition.seconds);
        }
        return;
      }

      if (__DEV__ && url.startsWith('weather-goblin://preview/')) {
        const index=parsePreviewLink(url);
        if(index!==null){setPreviewIndex(index);setStudioSeconds(parsePreviewTime(url));if(stagesWidgetPreview(url))setWidgetPreviewRequest(value=>value+1);}
        return;
      }

      if (__DEV__ && url.startsWith('weather-goblin://heap')) {
        // Development harness (perf:soak): report the Hermes heap to Metro so a
        // sustained run can split JS growth from native growth; ?gc=1 first
        // asks for a collection when the runtime exposes one.
        const hermes = (globalThis as {HermesInternal?: {getInstrumentedStats?: () => Record<string, number>}}).HermesInternal;
        const collect = (globalThis as {gc?: () => void}).gc;
        if (url.includes('gc=1') && collect) collect();
        const timeline = globalThis.performance as {getEntriesByType?: (type: string) => {name: string}[]; clearMarks?: () => void; clearMeasures?: () => void} | undefined;
        const marks = timeline?.getEntriesByType?.('mark') ?? [], measures = timeline?.getEntriesByType?.('measure') ?? [];
        const names = (entries: {name: string}[]) => Object.entries(entries.reduce<Record<string, number>>((tally, entry) => ({...tally, [entry.name]: (tally[entry.name] ?? 0) + 1}), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (url.includes('clear=1')) {timeline?.clearMarks?.(); timeline?.clearMeasures?.();}
        console.info('[Gub heap]', JSON.stringify({gc: url.includes('gc=1') && Boolean(collect), marks: marks.length, measures: measures.length, markNames: names(marks), measureNames: names(measures), ...hermes?.getInstrumentedStats?.()}));
        return;
      }

      if (__DEV__ && url === 'weather-goblin://refresh') {
        // Development harness (perf:soak): the same path as the header's
        // refresh action, so a sustained run can drive a live weather fetch.
        setPreviewIndex(-1);
        weatherResult.retry();
        return;
      }

      if (url === 'weather-goblin://weather') {
        // The widget deep-links to weather-goblin://weather. The app is always
        // on the weather screen, so this just acknowledges the URL was received.
        // No navigation is needed since there's only one screen.
        if (__DEV__) {
          console.log('Gub received widget tap:', url);
        }
      }
    };

    // Handle the URL that opened the app
    void Linking.getInitialURL().then(handleDeepLink);

    // Handle URLs while the app is running
    const subscription = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(()=>{
    if(__DEV__&&widgetPreviewRequest&&preview?.snapshot)void publishWidgetPreview(scene,preview.snapshot,weatherResult.temperatureUnit,weatherResult.locale).catch(error=>console.info('[Gub widget sample unavailable]',String(error)));
  },[widgetPreviewRequest]);

  const handleAction = () => {
    setPreviewIndex(-1);
    if (scene.mode === 'locationDenied') {
      void Linking.openSettings();
      return;
    }
    weatherResult.retry();
  };

  const cyclePreview = () => {
    if (!__DEV__) {
      return;
    }
    setStudioSeconds(undefined);
    setPreviewIndex((current) => (current + 1 >= PREVIEW_SEEDS.length ? -1 : current + 1));
  };

  return (
    <SafeAreaProvider>
      <WeatherScreen
        model={{...model, forecast, refreshing:weatherResult.isRefreshing, performance: __DEV__ ? preview?.performance : undefined, performanceSeconds: __DEV__&&preview ? studioSeconds : undefined, performanceRenderer: __DEV__&&preview ? studioRenderer : undefined}}
        onRefresh={()=>{setPreviewIndex(-1);weatherResult.retry();}}
        onAction={model.actionLabel ? handleAction : undefined}
        onGubLongPress={__DEV__ ? cyclePreview : undefined}
        previewLabel={preview?.label}
      />
      <WidgetSceneryHost/>
    </SafeAreaProvider>
  );
}
