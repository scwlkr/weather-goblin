import { HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  containerBackground,
  containerRelativeFrame,
  clipShape,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  multilineTextAlignment,
  minimumScaleFactor,
  padding,
  resizable,
  shadow,
  widgetAccentedRenderingMode,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { WeatherGoblinWidgetProps } from './buildTimeline';

export const WEATHER_GOBLIN_WIDGET_NAME = 'WeatherGoblinWidget';

/**
 * The Home Screen widget.
 *
 * It carries the same layered props the app resolves — colours, labels, mood —
 * and shows one precomposed figure per entry. Pose is baked offline into that
 * figure (`widgetFigureKey`) so WidgetKit still gets a single image: stacking
 * pose overlays on flat base art would grow a second arm.
 */
function WeatherGoblinWidgetView(
  props: WeatherGoblinWidgetProps,
  environment: WidgetEnvironment
) {
  'widget';

  const isMedium = environment.widgetFamily === 'systemMedium';
  const isDark = environment.colorScheme === 'dark';
  // WidgetKit supplies the container size on iOS 17+. A fixed reference-phone
  // frame exposes the pale container background on larger Home Screen cells.
  const canvasFrame = environment.widgetContentMargins
    ? containerRelativeFrame({ axes: 'both' })
    : frame({ width: isMedium ? 350 : 164, height: 164 });

  // Keep the light/dark cold-start background until composed scenery arrives.
  // Warm white glyphs with a dark halo read over sky, terrain and fallback.
  const colors = props.layer?.colors;
  const backgroundColor = props.scenery?.background ?? colors?.background ?? (isDark ? '#29483F' : '#D9E2D3');
  const primaryColor = '#FFF9EC';
  const secondaryColor = primaryColor;
  // Shadow follows glyph alpha, leaving every part of the scene uncovered.
  const textShadow = shadow({ color: '#15231FFF', radius: 1, x: 0, y: 1 });

  const figureKey = props.layer?.figureKey ?? props.layer?.baseArt ?? 'neutral';
  const figureUri = props.artUris?.[figureKey] ?? '';
  const temperatureLabel = props.temperatureLabel ?? '--°';
  const displayLabel = props.displayLabel ?? 'GUB CHECKING SKY';
  const detailsLabel = props.detailsLabel ?? 'WEATHER UNAVAILABLE';
  const dialogue = props.dialogue ?? 'GUB LOOKING OUTSIDE…';
  const backdrop=props.scenery?.uri?<Image uiImage={props.scenery.uri} modifiers={[
    resizable(),aspectRatio({contentMode:'fill'}),canvasFrame,widgetAccentedRenderingMode('fullColor'),
  ]}/>:null;

  if (isMedium) {
    return (
      <ZStack modifiers={[canvasFrame,clipShape('roundedRectangle',22),containerBackground(backgroundColor,'widget'),widgetURL('weather-goblin://weather')]}>
       {backdrop}
       <HStack
        alignment="center"
        spacing={10}
        modifiers={[
          frame({ maxWidth: 360, maxHeight: 170 }),
          padding({ all: 10 }),
        ]}
      >
        <ZStack alignment="center" modifiers={[frame({ width: 124, height: 124 }), clipShape('roundedRectangle', 20)]}>
          <Image
            uiImage={figureUri}
            modifiers={[
              resizable(),
              aspectRatio({ contentMode: 'fit' }),
              frame({ width: 124, height: 124 }),
              widgetAccentedRenderingMode('fullColor'),
            ]}
          />
        </ZStack>
        <VStack
          alignment="leading"
          spacing={1}
          modifiers={[padding({all:8}),foregroundStyle(primaryColor),frame({ maxWidth:190,maxHeight:144,alignment:'leading' })]}
        >
          <Text
            modifiers={[
              font({ size: 44, weight: 'black', design: 'rounded' }),
              foregroundStyle(primaryColor),
              textShadow,
              lineLimit(1),
              minimumScaleFactor(0.6),
            ]}
          >
            {temperatureLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 10, weight: 'bold', design: 'rounded' }),
              foregroundStyle(secondaryColor),
              textShadow,
              lineLimit(1),
            ]}
          >
            {displayLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 10, weight: 'medium', design: 'rounded' }),
              foregroundStyle(secondaryColor),
              textShadow,
              lineLimit(2),
              multilineTextAlignment('leading'),
            ]}
          >
            {detailsLabel}
          </Text>
          <Spacer minLength={2} />
          <Text
            modifiers={[
              font({ size: 13, weight: 'bold', design: 'rounded' }),
              foregroundStyle(primaryColor),
              textShadow,
              lineLimit(2),
            ]}
          >
            {dialogue}
          </Text>
        </VStack>
       </HStack>
      </ZStack>
    );
  }

  return (
   <ZStack modifiers={[canvasFrame,clipShape('roundedRectangle',22),containerBackground(backgroundColor,'widget'),widgetURL('weather-goblin://weather')]}>
    {backdrop}
    <VStack
      alignment="center"
      spacing={1}
      modifiers={[
        frame({ maxWidth: 170, maxHeight: 170 }),
        padding({ all: 8 }),
      ]}
    >
      <ZStack alignment="center" modifiers={[frame({ width: 146, height: 84 })]}>
        <HStack alignment="center" spacing={0}>
          <Text
            modifiers={[
              font({ size: 36, weight: 'black', design: 'rounded' }),
              foregroundStyle(primaryColor),
              textShadow,
              lineLimit(1),
              minimumScaleFactor(0.6),
              frame({ width: 60, alignment: 'leading' }),
            ]}
          >
            {temperatureLabel}
          </Text>
          <Image
            uiImage={figureUri}
            modifiers={[
              resizable(),
              aspectRatio({ contentMode: 'fit' }),
              frame({ width: 84, height: 84 }),
              widgetAccentedRenderingMode('fullColor'),
            ]}
          />
        </HStack>
      </ZStack>
      <VStack spacing={1} modifiers={[padding({horizontal:6,vertical:3}),frame({width:148,height:59})]}>
      <Text
        modifiers={[
          font({ size: 9, weight: 'bold', design: 'rounded' }),
          foregroundStyle(secondaryColor),
          textShadow,
          multilineTextAlignment('center'),
          lineLimit(1),
        ]}
      >
        {displayLabel}
      </Text>
      <Text
        modifiers={[
          font({ size: 13, weight: 'bold', design: 'rounded' }),
          foregroundStyle(primaryColor),
          textShadow,
          multilineTextAlignment('center'),
          lineLimit(2),
        ]}
      >
        {dialogue}
      </Text>
      </VStack>
    </VStack>
   </ZStack>
  );
}

export const WeatherGoblinWidget = createWidget<WeatherGoblinWidgetProps>(
  WEATHER_GOBLIN_WIDGET_NAME,
  WeatherGoblinWidgetView
);

export default WeatherGoblinWidget;
export type { WeatherGoblinWidgetProps };
