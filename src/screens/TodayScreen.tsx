import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { DAYS_OF_WEEK, DayKey, getRoutineForDay } from '../data/routines';
import { Timer } from '../components/Timer';

export const TodayScreen: React.FC = () => {
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [selectedDay, setSelectedDay] = useState<DayKey>('Lunes');
  const [completedDays, setCompletedDays] = useState<Record<string, boolean>>({});
  const [saturdayChoice, setSaturdayChoice] = useState<'Trote suave' | 'Bicicleta'>('Trote suave');
  const [checkedExercises, setCheckedExercises] = useState<Record<string, boolean>>({});

  const dayKey = `W${selectedWeek}-${selectedDay}`;
  const isCompleted = !!completedDays[dayKey];
  const routine = getRoutineForDay(selectedWeek, selectedDay);

  useEffect(() => {
    AsyncStorage.getItem('completed_days').then((data) => {
      if (data) setCompletedDays(JSON.parse(data));
    });
  }, []);

  const toggleCompleteDay = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const updated = { ...completedDays, [dayKey]: !isCompleted };
    setCompletedDays(updated);
    await AsyncStorage.setItem('completed_days', JSON.stringify(updated));
  };

  const toggleExercise = (exId: string) => {
    const key = `${dayKey}-${exId}`;
    setCheckedExercises((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>Entrenamiento de Campo</Text>
      <Text style={styles.headerSub}>Plan de 8 semanas • Definición y energía</Text>
      {/* Selector de Semana */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekScroll}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
          <TouchableOpacity
            key={w}
            style={[styles.weekChip, selectedWeek === w && styles.weekChipActive]}
            onPress={() => setSelectedWeek(w)}
          >
            <Text style={[styles.weekText, selectedWeek === w && styles.weekTextActive]}>
              Sem {w}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Selector de Día */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
        {DAYS_OF_WEEK.map((d) => {
          const done = !!completedDays[`W${selectedWeek}-${d}`];
          return (
            <TouchableOpacity
              key={d}
              style={[styles.dayChip, selectedDay === d && styles.dayChipActive]}
              onPress={() => setSelectedDay(d)}
            >
              <Text style={[styles.dayText, selectedDay === d && styles.dayTextActive]}>
                {d.slice(0, 3)}
              </Text>
              {done && (
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color={selectedDay === d ? '#fff' : COLORS.success}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Tarjeta Principal de Rutina */}
      <View style={styles.routineCard}>
        <Text style={styles.routineTitle}>{routine.title}</Text>
        <Text style={styles.routineSub}>{routine.subtitle}</Text>
        <Text style={styles.routineNotes}>{routine.notes}</Text>

        {routine.type === 'sabado' && (
          <View style={styles.choiceRow}>
            {(['Trote suave', 'Bicicleta'] as const).map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.choiceBtn, saturdayChoice === opt && styles.choiceBtnActive]}
                onPress={() => setSaturdayChoice(opt)}
              >
                <Text style={[styles.choiceText, saturdayChoice === opt && { color: '#fff' }]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {routine.exercises && (
          <View style={styles.exerciseList}>
            {routine.exercises.map((ex, idx) => {
              const checked = !!checkedExercises[`${dayKey}-${ex.id}`];
              return (
                <TouchableOpacity
                  key={ex.id}
                  style={[styles.exerciseItem, checked && styles.exerciseDone]}
                  onPress={() => toggleExercise(ex.id)}
                >
                  <Ionicons
                    name={checked ? 'checkbox' : 'square-outline'}
                    size={24}
                    color={checked ? COLORS.primary : COLORS.textMuted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exName, checked && styles.exNameDone]}>
                      {idx + 1}. {ex.name}
                    </Text>
                    <Text style={styles.exReps}>{ex.reps}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* Temporizador Integrado */}
      <Timer
        intervals={routine.intervals}
        defaultSeconds={30}
        modeLabel={routine.type === 'fuerza' ? 'Descanso Circuito (30s / 60s)' : 'Cronómetro'}
      />

      {/* Botón Completar Día */}
      <TouchableOpacity
        style={[styles.completeBtn, isCompleted && styles.completedBtnActive]}
        onPress={toggleCompleteDay}
      >
        <Ionicons
          name={isCompleted ? 'checkmark-done-circle' : 'checkmark-circle-outline'}
          size={26}
          color="#fff"
        />
        <Text style={styles.completeBtnText}>
          {isCompleted ? '¡Día Completado!' : 'Marcar día como completado'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 13, color: COLORS.primary, fontWeight: '600', marginBottom: 14 },
  weekScroll: { marginBottom: 10 },
  weekChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  weekChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  weekText: { fontWeight: '700', color: COLORS.text },
  weekTextActive: { color: '#fff' },
  dayScroll: { marginBottom: 14 },
  dayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayChipActive: { backgroundColor: COLORS.primaryDark, borderColor: COLORS.primaryDark },
  dayText: { fontWeight: '700', color: COLORS.text },
  dayTextActive: { color: '#fff' },
  routineCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  routineTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  routineSub: { fontSize: 14, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  routineNotes: { fontSize: 14, color: COLORS.textMuted, marginTop: 8, lineHeight: 20 },
  choiceRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  choiceBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
  },
  choiceBtnActive: { backgroundColor: COLORS.primary },
  choiceText: { fontWeight: '700', color: COLORS.primaryDark },
  exerciseList: { marginTop: 14, gap: 10 },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.background,
  },
  exerciseDone: { backgroundColor: COLORS.primaryLight },
  exName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  exNameDone: { textDecorationLine: 'line-through', color: COLORS.primaryDark },
  exReps: { fontSize: 13, color: COLORS.textMuted },
  completeBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    height: 58,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  completedBtnActive: { backgroundColor: COLORS.success },
  completeBtnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
});