import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { DAYS_OF_WEEK } from '../data/routines';
import { ProgressChart, WeeklyLog } from '../components/ProgressChart';

export const ProgressScreen: React.FC = () => {
  const [completedDays, setCompletedDays] = useState<Record<string, boolean>>({});
  const [logs, setLogs] = useState<WeeklyLog[]>([]);

  const [week, setWeek] = useState('1');
  const [weight, setWeight] = useState('58.0');
  const [waist, setWaist] = useState('');
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    const cRaw = await AsyncStorage.getItem('completed_days');
    const lRaw = await AsyncStorage.getItem('weekly_logs');
    if (cRaw) setCompletedDays(JSON.parse(cRaw));
    if (lRaw) setLogs(JSON.parse(lRaw));
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const saveWeeklyLog = async () => {
    const wNum = parseInt(week, 10);
    const weightNum = parseFloat(weight.replace(',', '.'));
    const waistNum = parseFloat(waist.replace(',', '.'));

    if (isNaN(wNum) || wNum < 1 || wNum > 8 || isNaN(weightNum) || isNaN(waistNum)) {
      Alert.alert('Datos incompletos', 'Ingresa semana (1-8), peso y medida de cintura válidos.');
      return;
    }

    const newEntry: WeeklyLog = {
      week: wNum,
      date: new Date().toLocaleDateString('es-CL'),
      weight: weightNum,
      waist: waistNum,
      notes,
    };

    const filtered = logs.filter((l) => l.week !== wNum);
    const updated = [...filtered, newEntry].sort((a, b) => a.week - b.week);
    setLogs(updated);
    await AsyncStorage.setItem('weekly_logs', JSON.stringify(updated));
    Alert.alert('Guardado', `Registro de Semana ${wNum} guardado correctamente.`);
  };

  const exportBackupJSON = async () => {
    try {
      const allData = {
        exportedAt: new Date().toISOString(),
        completedDays,
        weeklyLogs: logs,
      };
      const fileUri = FileSystem.documentDirectory + 'respaldo_plan_8_semanas.json';
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(allData, null, 2));
      await Sharing.shareAsync(fileUri);
    } catch (e) {
      Alert.alert('Error', 'No se pudo exportar el respaldo.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>Progreso 8 Semanas</Text>
      <Text style={styles.headerSub}>Meta inicial: 1,58 m • 58 kg</Text>

      {/* Calendario Visual de 8 Semanas */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Calendario de Entrenamientos</Text>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
          <View key={w} style={styles.weekRow}>
            <Text style={styles.weekLabel}>S{w}</Text>
            <View style={styles.dotsRow}>
              {DAYS_OF_WEEK.map((d) => {
                const done = !!completedDays[`W${w}-${d}`];
                return (
                  <View key={d} style={[styles.dayBox, done && styles.dayBoxDone]}>
                    <Text style={[styles.dayBoxText, done && { color: '#fff' }]}>
                      {d[0]}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </View>

      {/* Gráfico de Evolución */}
      <ProgressChart logs={logs} />

      {/* Formulario de Registro Semanal */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Registrar Control Semanal (En Ayunas)</Text>
        <View style={styles.inputRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Semana (1-8)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={week}
              onChangeText={setWeek}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Peso (kg)</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              placeholder="57.5"
              value={weight}
              onChangeText={setWeight}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Cintura (cm)</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              placeholder="72.0"
              value={waist}
              onChangeText={setWaist}
            />
          </View>
        </View>

        <Text style={styles.inputLabel}>Notas (energía, hinchazón, sensaciones)</Text>
        <TextInput
          style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
          multiline
          placeholder="Ej: Menos hinchazón abdominal, buena energía al trotar..."
          value={notes}
          onChangeText={setNotes}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={saveWeeklyLog}>
          <Text style={styles.saveBtnText}>Guardar Registro Semanal</Text>
        </TouchableOpacity>
      </View>

      {/* Historial de Registros */}
      {logs.map((item) => (
        <View key={item.week} style={styles.logItem}>
          <Text style={styles.logHeader}>
            Semana {item.week} ({item.date}) — {item.weight} kg | Cintura: {item.waist} cm
          </Text>
          {!!item.notes && <Text style={styles.logNotes}>{item.notes}</Text>}
        </View>
      ))}

      {/* Botón Exportar JSON */}
      <TouchableOpacity style={styles.exportBtn} onPress={exportBackupJSON}>
        <Ionicons name="download-outline" size={20} color={COLORS.primary} />
        <Text style={styles.exportBtnText}>Respaldar / Exportar Datos (JSON)</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 13, color: COLORS.primary, fontWeight: '600', marginBottom: 14 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  weekRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  weekLabel: { width: 32, fontWeight: '700', color: COLORS.textMuted, fontSize: 13 },
  dotsRow: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  dayBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayBoxDone: { backgroundColor: COLORS.primary },
  dayBoxText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  inputRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 10,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  logItem: {
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  logHeader: { fontWeight: '700', color: COLORS.text, fontSize: 14 },
  logNotes: { color: COLORS.textMuted, fontSize: 13, marginTop: 4 },
  exportBtn: {
    flexDirection: 'row',
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  exportBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
});