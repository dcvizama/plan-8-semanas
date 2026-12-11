import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { MEAL_GUIDE } from '../data/routines';

interface DailyNutrition {
  date: string;
  waterGlasses: number; // 8 vasos = 2L
  noSugar: boolean;
  controlledBread: boolean;
  proteinAllMeals: boolean;
}

export const MealsScreen: React.FC = () => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [state, setState] = useState<DailyNutrition>({
    date: todayStr,
    waterGlasses: 0,
    noSugar: false,
    controlledBread: false,
    proteinAllMeals: false,
  });

  useEffect(() => {
    AsyncStorage.getItem('daily_nutrition').then((raw) => {
      if (raw) {
        const parsed: DailyNutrition = JSON.parse(raw);
        if (parsed.date === todayStr) {
          setState(parsed);
        }
      }
    });
  }, [todayStr]);

  const updateState = async (patch: Partial<DailyNutrition>) => {
    Haptics.selectionAsync();
    const next = { ...state, ...patch, date: todayStr };
    setState(next);
    await AsyncStorage.setItem('daily_nutrition', JSON.stringify(next));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>Plan de Campo</Text>
      <Text style={styles.headerSub}>Se reinicia automáticamente cada día ({todayStr})</Text>

      {/* Contador de Agua */}
      <View style={styles.card}>
        <View style={styles.waterHeader}>
          <Ionicons name="water" size={24} color="#0284c7" />
          <Text style={styles.cardTitle}>
            Agua: {(state.waterGlasses * 0.25).toFixed(2)} L / 2.00 L
          </Text>
        </View>
        <View style={styles.glassesRow}>
          {Array.from({ length: 8 }, (_, i) => {
            const filled = i < state.waterGlasses;
            return (
              <TouchableOpacity
                key={i}
                style={[styles.glassBtn, filled && styles.glassBtnFilled]}
                onPress={() =>
                  updateState({ waterGlasses: i + 1 === state.waterGlasses ? i : i + 1 })
                }
              >
                <Ionicons name="water" size={20} color={filled ? '#fff' : '#0284c7'} />
                <Text style={[styles.glassLabel, filled && { color: '#fff' }]}>250</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Checklist Diario */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Metas Clave de Hoy</Text>

        {[
          {
            key: 'noSugar' as const,
            label: 'Cero bebidas azucaradas ni azúcar en té/café',
          },
          {
            key: 'controlledBread' as const,
            label: 'Máximo 1 porción controlada de pan amasado (medio pan pequeño)',
          },
          {
            key: 'proteinAllMeals' as const,
            label: 'Proteína incluida en desayuno, almuerzo, once y cena',
          },
        ].map((item) => {
          const checked = state[item.key];
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.checkRow, checked && styles.checkRowDone]}
              onPress={() => updateState({ [item.key]: !checked })}
            >
              <Ionicons
                name={checked ? 'checkbox' : 'square-outline'}
                size={24}
                color={checked ? COLORS.primary : COLORS.textMuted}
              />
              <Text style={[styles.checkText, checked && styles.checkTextDone]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Recordatorio Importante */}
      <View style={styles.alertBox}>
        <Ionicons name="alert-circle" size={22} color="#b45309" />
        <Text style={styles.alertText}>
          Evita papas fritas y limita el cordero o chivo a máximo 1-2 veces por semana en porción moderada.
        </Text>
      </View>

      {/* Guía Rápida de Comidas */}
      <Text style={styles.sectionTitle}>Guía de Alimentos de Campo</Text>
      {MEAL_GUIDE.map((m) => (
        <View key={m.meal} style={styles.mealCard}>
          <View style={styles.mealHeader}>
            <Ionicons name={m.icon as any} size={20} color={COLORS.primary} />
            <Text style={styles.mealTitle}>{m.meal}</Text>
          </View>
          <Text style={styles.mealDesc}>{m.description}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 13, color: COLORS.textMuted, marginBottom: 14 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  waterHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  glassesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  glassBtn: {
    width: '22%',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#e0f2fe',
    alignItems: 'center',
  },
  glassBtnFilled: { backgroundColor: '#0284c7' },
  glassLabel: { fontSize: 11, fontWeight: '700', color: '#0284c7', marginTop: 2 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    marginTop: 8,
  },
  checkRowDone: { backgroundColor: COLORS.primaryLight },
  checkText: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text },
  checkTextDone: { color: COLORS.primaryDark },
  alertBox: {
    flexDirection: 'row',
    backgroundColor: '#fef3c7',
    padding: 14,
    borderRadius: 14,
    gap: 10,
    alignItems: 'center',
    marginBottom: 18,
  },
  alertText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#92400e', lineHeight: 18 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  mealCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  mealHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  mealTitle: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  mealDesc: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
});