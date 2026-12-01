# Weather Goblin

[![Part of WLKR.SI](https://wlkr.si/brand/part-of-wlkr-si-light.svg#gh-light-mode-only)](https://wlkr.si)
[![Part of WLKR.SI](https://wlkr.si/brand/part-of-wlkr-si-dark.svg#gh-dark-mode-only)](https://wlkr.si)

Weather Goblin is an iPhone weather app and Home Screen widget starring Gub, an
animated goblin who reacts to local weather and the time of day.

[App Store](https://apps.apple.com/us/app/weather-goblin/id6799327738) ·
[Privacy](https://scwlkr.github.io/weather-goblin-site/privacy/) ·
[Support](https://scwlkr.github.io/weather-goblin-site/support/)

## Run locally

On a Mac with Node.js and npm, Xcode, CocoaPods, and an iOS simulator installed,
run these commands from the repository root. Choose an iPhone simulator when
Expo asks for a device.

```sh
npm ci
npm run ios -- --device
```

Use `npm run typecheck` to check TypeScript and `npm run ios:bundle` to export
an unsigned iOS JavaScript bundle. Expo generates the app and widget Xcode
targets locally.

Grant location permission in the simulator to load a forecast. Weather Goblin
sends rounded coordinates to the public Open-Meteo endpoint. A development run
against that endpoint needs no API key.

## Artwork

The app artwork is in `assets/gub`. Use `npm run art-sheet:build` to regenerate
the layered character sheets and baked widget poses. `npm run assets:build`
also regenerates the app icon and splash image. The runtime scenes and
animation code are under `src/art` and `src/animation`.

## License and weather data

The source is available under the [MIT License](LICENSE). Weather forecasts
come from [Open-Meteo](https://open-meteo.com/) under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use of the hosted
forecast endpoint is subject to [Open-Meteo's terms](https://open-meteo.com/en/terms).
