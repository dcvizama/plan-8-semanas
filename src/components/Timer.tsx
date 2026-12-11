import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';

interface IntervalStep {
  label: string;
  seconds: number;
  isRest?: boolean;
}

interface TimerProps {
  intervals?: IntervalStep[];
  defaultSeconds?: number;
  modeLabel?: string;
}

export const Timer: React.FC<TimerProps> = ({
  intervals,
  defaultSeconds = 30,
  modeLabel = 'Temporizador',
}) => {
  const safeIntervals = intervals ?? [];
  const hasIntervals = safeIntervals.length > 0;

  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(
    hasIntervals ? safeIntervals[0].seconds : defaultSeconds
  );
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setIsRunning(false);
    setStepIndex(0);
    setSecondsLeft(hasIntervals ? safeIntervals[0].seconds : defaultSeconds);
  }, [intervals, defaultSeconds, hasIntervals]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Vibration.vibrate([0, 400, 200, 400]);

          if (hasIntervals && stepIndex < safeIntervals.length - 1) {
            const nextIndex = stepIndex + 1;
            setStepIndex(nextIndex);
            return safeIntervals[nextIndex].seconds;
          } else {
            setIsRunning(false);
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, stepIndex, safeIntervals, hasIntervals]);

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleReset = () => {
    setIsRunning(false);
    setStepIndex(0);
    setSecondsLeft(hasIntervals ? safeIntervals[0].seconds : defaultSeconds);
  };

  const setQuickTime = (secs: number) => {
    setIsRunning(false);
    setSecondsLeft(secs);
  };

  const currentStep = hasIntervals ? safeIntervals[stepIndex] : null;
  const isRest = currentStep?.isRest ?? false;

  return (
    <View style={[styles.container, isRest && styles.restContainer]}>
      <View style={styles.headerRow}>
        <Ionicons
          name={isRest ? 'pause-circle-outline' : 'stopwatch-outline'}
          size={20}
          color={isRest ? COLORS.warning : COLORS.primary}
        />
        <Text style={[styles.label, isRest && { color: '#b45309' }]}>
          {currentStep
            ? `${currentStep.label} (${stepIndex + 1}/${safeIntervals.length})`
            : modeLabel}
        </Text>
      </View>

      <Text style={[styles.timeText, isRest && { color: '#b45309' }]}>
        {formatTime(secondsLeft)}
      </Text>

      {!hasIntervals && (
        <View style={styles.presetsRow}>
          {[30, 60].map((sec) => (
            <TouchableOpacity
              key={sec}
              style={styles.presetBtn}
              onPress={() => setQuickTime(sec)}
            >
              <Text style={styles.presetText}>{sec}s descanso</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.mainBtn, isRunning ? styles.pauseBtn : styles.startBtn]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setIsRunning(!isRunning);
          }}
        >
          <Ionicons name={isRunning ? 'pause' : 'play'} size={22} color="#fff" />
          <Text style={styles.mainBtnText}>{isRunning ? 'Pausar' : 'Iniciar'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Ionicons name="refresh" size={22} color={COLORS.text} />
          <Text style={styles.resetBtnText}>Reiniciar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 10,
    alignItems: 'center',
  },
  restContainer: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  timeText: {
    fontSize: 52,
    fontWeight: '800',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
    marginVertical: 6,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  presetBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  presetText: {
    color: COLORS.primaryDark,
    fontWeight: '600',
    fontSize: 13,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 6,
  },
  mainBtn: {
    flex: 2,
    flexDirection: 'row',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  startBtn: {
    backgroundColor: COLORS.primary,
  },
  pauseBtn: {
    backgroundColor: COLORS.warning,
  },
  mainBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  resetBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  resetBtnText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
});