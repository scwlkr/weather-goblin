import { Linking, StyleSheet, Text } from 'react-native';

interface AttributionProps {
  color: string;
}

export function Attribution({ color }: AttributionProps) {
  return (
    <Text
      accessibilityRole="text"
      maxFontSizeMultiplier={1.4}
      style={[styles.text, { color }]}
    >
      Weather data by{' '}
      <Text
        accessibilityRole="link"
        onPress={() => Linking.openURL('https://open-meteo.com/')}
        style={styles.link}
      >
        Open-Meteo.com
      </Text>
      , adapted ·{' '}
      <Text
        accessibilityRole="link"
        onPress={() => Linking.openURL('https://creativecommons.org/licenses/by/4.0/')}
        style={styles.link}
      >
        CC BY 4.0
      </Text>
      {' · '}
      <Text
        accessibilityRole="link"
        onPress={() =>
          Linking.openURL('https://scwlkr.github.io/weather-goblin-site/privacy/')
        }
        style={styles.link}
      >
        Privacy
      </Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontFamily: 'Menlo',
    fontSize: 9,
    letterSpacing: -0.15,
    textAlign: 'center',
  },
  link: {
    textDecorationLine: 'underline',
  },
});
