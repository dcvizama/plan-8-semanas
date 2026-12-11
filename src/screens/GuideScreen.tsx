import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { GUIDE_CARDS } from '../data/routines';

export const GuideScreen: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>('calentamiento');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>Guía Rápida de Campo</Text>
      <Text style={styles.headerSub}>Toca cada tarjeta para desplegar recomendaciones</Text>

      {GUIDE_CARDS.map((card) => {
        const isOpen = openId === card.id;
        return (
          <View key={card.id} style={styles.card}>
            <TouchableOpacity
              style={styles.cardHeader}
              onPress={() => setOpenId(isOpen ? null : card.id)}
            >
              <View style={styles.titleRow}>
                <Ionicons name={card.icon as any} size={24} color={COLORS.primary} />
                <Text style={styles.cardTitle}>{card.title}</Text>
              </View>
              <Ionicons
                name={isOpen ? 'chevron-up' : 'chevron-down'}
                size={22}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>

            {isOpen && (
              <View style={styles.cardBody}>
                {card.content.map((line, idx) => (
                  <Text key={idx} style={styles.bodyText}>
                    {line}
                  </Text>
                ))}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 13, color: COLORS.textMuted, marginBottom: 16 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, flex: 1 },
  cardBody: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    gap: 10,
  },
  bodyText: { fontSize: 14, color: COLORS.text, lineHeight: 21 },
});