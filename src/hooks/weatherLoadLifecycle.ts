export interface WeatherLoadSlot {
  current: AbortController | null;
}

export function cancelInFlightWeatherLoad(slot: WeatherLoadSlot): boolean {
  const controller = slot.current;
  if (!controller) {
    return false;
  }

  controller.abort();
  if (slot.current === controller) {
    slot.current = null;
  }

  return true;
}
