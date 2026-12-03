import { View, Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { useContext } from 'react';
import AppContext from '../../contexts/AppContext.js';

export default function RatingSlider({ value, onChange, isPending = false }) {
  const { theme } = useContext(AppContext);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Rating</Text>
        <Text style={[styles.value, { color: theme.colors.golden }]}>★ {value.toFixed(1)}</Text>
      </View>

      <Slider
        value={value}
        onValueChange={onChange}
        minimumValue={1}
        maximumValue={5}
        step={0.5}
        minimumTrackTintColor={theme.colors.accent}
        maximumTrackTintColor={theme.colors.textSecondary}
        thumbTintColor={theme.colors.accent}
        style={styles.slider}
        disabled={isPending}
      />

      <View style={styles.scale}>
        <Text style={[styles.scaleText, { color: theme.colors.textSecondary }]}>1</Text>
        <Text style={[styles.scaleText, { color: theme.colors.textSecondary }]}>5</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold'
  },
  scale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  scaleText: {
    fontSize: 12
  },
  slider: {
    width: "71%",
    alignSelf: "center",
    height: 48,
    transform: [{ scaleX: 1.4}, { scaleY: 1.4 }],
    marginVertical: 8
  }
});