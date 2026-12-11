import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../theme';

export interface WeeklyLog {
  week: number;
  date: string;
  weight: number;
  waist: number;
  notes: string;
}

export const ProgressChart: React.FC<{ logs: WeeklyLog[] }> = ({ logs }) => {
  const sorted = [...logs].sort((a, b) => a.week - b.week);

  if (sorted.length < 2) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>
          Registra al menos 2 semanas de peso y cintura para visualizar tu curva de evolución.
        </Text>
      </View>
    );
  }

  const width = Dimensions.get('window').width - 64;
  const height = 160;
  const padX = 24;
  const padY = 24;

  const weights = sorted.map((l) => l.weight);
  const waists = sorted.map((l) => l.waist);

  const minW = Math.min(...weights) - 1;
  const maxW = Math.max(...weights) + 1;
  const minC = Math.min(...waists) - 2;
  const maxC = Math.max(...waists) + 2;

  const getX = (index: number) =>
    padX + (index / (sorted.length - 1)) * (width - padX * 2);

  const getYW = (val: number) =>
    height - padY - ((val - minW) / (maxW - minW || 1)) * (height - padY * 2);

  const getYC = (val: number) =>
    height - padY - ((val - minC) / (maxC - minC || 1)) * (height - padY * 2);

  const weightPoints = sorted.map((l, i) => `${getX(i)},${getYW(l.weight)}`).join(' ');
  const waistPoints = sorted.map((l, i) => `${getX(i)},${getYC(l.waist)}`).join(' ');

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Evolución Peso (kg) vs Cintura (cm)</Text>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
          <Text style={styles.legendText}>Cintura (cm)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#f59e0b' }]} />
          <Text style={styles.legendText}>Peso (kg)</Text>
        </View>
      </View>

      <Svg width={width} height={height}>
        <Line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#cbd5e1" strokeWidth="1" />
        <Polyline fill="none" stroke={COLORS.primary} strokeWidth="3" points={waistPoints} />
        <Polyline fill="none" stroke="#f59e0b" strokeWidth="3" points={weightPoints} />

        {sorted.map((l, i) => (
          <React.Fragment key={l.week}>
            <Circle cx={getX(i)} cy={getYC(l.waist)} r="4" fill={COLORS.primary} />
            <SvgText x={getX(i)} y={getYC(l.waist) - 8} fontSize="10" fill={COLORS.primaryDark} textAnchor="middle">
              {l.waist}
            </SvgText>
            <Circle cx={getX(i)} cy={getYW(l.weight)} r="4" fill="#f59e0b" />
            <SvgText x={getX(i)} y={height - 6} fontSize="10" fill={COLORS.textMuted} textAnchor="middle">
              S{l.week}
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  legendRow: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  emptyBox: {
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  emptyText: { color: COLORS.textMuted, textAlign: 'center', fontSize: 14 },
});