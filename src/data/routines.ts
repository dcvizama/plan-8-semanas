export type DayKey = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado' | 'Domingo';

export const DAYS_OF_WEEK: DayKey[] = [
  'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'
];

export interface ExerciseItem {
  id: string;
  name: string;
  reps: string;
  workSeconds?: number;
}

export interface DayRoutine {
  title: string;
  subtitle: string;
  type: 'trote' | 'fuerza' | 'bici' | 'sabado' | 'descanso';
  durationMinutes?: number;
  intervals?: { label: string; seconds: number; isRest?: boolean }[];
  exercises?: ExerciseItem[];
  notes: string;
}

export const CIRCUIT_EXERCISES: ExerciseItem[] = [
  { id: '1', name: 'Flexiones de brazos', reps: '10-15 reps' },
  { id: '2', name: 'Plancha con toque de hombros', reps: '20 toques totales' },
  { id: '3', name: 'Fondos de tríceps en silla', reps: '10-12 reps' },
  { id: '4', name: 'Plancha lateral', reps: '30s por lado', workSeconds: 30 },
  { id: '5', name: 'Remo con mochila cargada', reps: '12 reps por brazo' },
  { id: '6', name: 'Bicicleta abdominal lenta', reps: '16 reps controladas' },
];

export function getRoutineForDay(week: number, day: DayKey): DayRoutine {
  if (day === 'Lunes' || day === 'Viernes') {
    if (week <= 2) {
      const intervals = Array.from({ length: 7 }, (_, i) => [
        { label: `Ronda ${i + 1}: Trote suave`, seconds: 120, isRest: false },
        { label: `Ronda ${i + 1}: Caminata`, seconds: 120, isRest: true },
      ]).flat();
      return {
        title: 'Trote en Cancha de Tierra',
        subtitle: 'Semanas 1-2 • 28 min totales',
        type: 'trote',
        durationMinutes: 28,
        intervals,
        notes: 'Alterna 2 min de trote suave + 2 min de caminata rápida (7 repeticiones). Mantén paso cómodo.',
      };
    } else if (week <= 4) {
      const intervals = Array.from({ length: 6 }, (_, i) => [
        { label: `Ronda ${i + 1}: Trote`, seconds: 240, isRest: false },
        { label: `Ronda ${i + 1}: Caminata`, seconds: 60, isRest: true },
      ]).flat();
      return {
        title: 'Trote en Cancha de Tierra',
        subtitle: 'Semanas 3-4 • 30 min totales',
        type: 'trote',
        durationMinutes: 30,
        intervals,
        notes: 'Alterna 4 min de trote + 1 min de caminata (6 repeticiones). Postura erguida y abdomen firme.',
      };
    } else if (week <= 6) {
      return {
        title: 'Trote en Cancha de Tierra',
        subtitle: 'Semanas 5-6 • 32 min totales',
        type: 'trote',
        durationMinutes: 32,
        intervals: [
          { label: 'Bloque 1: Trote continuo', seconds: 20 * 60, isRest: false },
          { label: 'Recuperación: Caminata', seconds: 2 * 60, isRest: true },
          { label: 'Bloque 2: Trote final', seconds: 10 * 60, isRest: false },
        ],
        notes: '20 min de trote continuo + 2 min de caminata + 10 min de trote final.',
      };
    } else {
      return {
        title: 'Trote Continuo en Cancha',
        subtitle: 'Semanas 7-8 • 35 min totales',
        type: 'trote',
        durationMinutes: 35,
        intervals: [
          { label: 'Trote continuo', seconds: 35 * 60, isRest: false },
        ],
        notes: '35 minutos de trote continuo a ritmo constante y respirable.',
      };
    }
  }

  if (day === 'Martes' || day === 'Jueves') {
    return {
      title: 'Circuito de Fuerza en Casa',
      subtitle: '3 rondas • Abdomen, espalda y brazos',
      type: 'fuerza',
      exercises: CIRCUIT_EXERCISES,
      notes: '30 segundos de descanso entre ejercicios y 60 segundos al terminar cada ronda.',
    };
  }

  if (day === 'Miércoles') {
    return {
      title: 'Bicicleta en Terreno Plano',
      subtitle: '40 min • Cadencia ágil',
      type: 'bici',
      durationMinutes: 40,
      intervals: [{ label: 'Pedaleo plano continuo', seconds: 40 * 60, isRest: false }],
      notes: 'Usa cambios suaves y pedaleo ágil (sin resistencia pesada para no hipertrofiar piernas/glúteos).',
    };
  }

  if (day === 'Sábado') {
    return {
      title: 'Cardio a Elección (35 min)',
      subtitle: 'Trote suave o Bicicleta en plano',
      type: 'sabado',
      durationMinutes: 35,
      intervals: [{ label: 'Cardio continuo (Trote o Bici)', seconds: 35 * 60, isRest: false }],
      notes: 'Elige entre trote suave en cancha o bicicleta en terreno plano según cómo sientas tu cuerpo.',
    };
  }

  return {
    title: 'Descanso Activo',
    subtitle: '20 min • Caminata suave',
    type: 'descanso',
    durationMinutes: 20,
    intervals: [{ label: 'Caminata suave de recuperación', seconds: 20 * 60, isRest: false }],
    notes: 'Caminata relajada al aire libre para desinflamar y favorecer la recuperación muscular.',
  };
}

export const MEAL_GUIDE = [
  {
    meal: 'Desayuno',
    icon: 'sunny-outline',
    description: '2 huevos (revueltos sin aceite o duros) + medio pan amasado pequeño (o 1 fruta) + té o café sin azúcar.',
  },
  {
    meal: 'Almuerzo',
    icon: 'restaurant-outline',
    description: 'Pollo, pescado o vacuno magro (150g) + ensalada abundante verde/tomate + 1 papa cocida (o carne al asado tamaño palma sin grasa visible + ensalada).',
  },
  {
    meal: 'Once',
    icon: 'cafe-outline',
    description: 'Yogur natural o quesillo + 1 fruta (o el medio pan amasado pequeño con huevo/pollo si no lo comiste al desayuno).',
  },
  {
    meal: 'Cena',
    icon: 'moon-outline',
    description: 'Sopa casera de verduras con pollo o vacuno magro (120g), o pescado/huevos con verduras salteadas o cocidas.',
  },
];

export const GUIDE_CARDS = [
  {
    id: 'calentamiento',
    title: 'Calentamiento y Estiramientos Post-Trote',
    icon: 'body-outline',
    content: [
      'ANTES DE TROTAR (5 min): Movilidad articular de tobillos, rodillas y cadera, círculos amplios de brazos y 2 minutos de caminata rápida progresiva.',
      'DESPUÉS DE TROTAR (5-7 min): Estiramiento suave de pantorrillas (30s por pierna), cuádriceps de pie (30s por pierna), isquiotibiales sin forzar y apertura de pecho/espalda respirando profundo para bajar pulsaciones.',
    ],
  },
  {
    id: 'bicicleta',
    title: 'Revisión Rápida de Bicicleta Antes de Salir',
    icon: 'bicycle-outline',
    content: [
      '1. PRESIÓN DE NEUMÁTICOS: Revisa con el pulgar que estén firmes (en caminos de tierra un neumático desinflado exige mucha fuerza extra).',
      '2. FRENOS: Prueba freno delantero y trasero antes de subirte.',
      '3. ALTURA DEL SILLÍN: Al apoyar el talón en el pedal abajo, la pierna debe quedar casi estirada (evita sobrecargar rodillas y muslos).',
      '4. CAMBIOS: Deja puesta una marcha suave/liviana para mantener pedaleo ágil.',
    ],
  },
  {
    id: 'cerro',
    title: 'Recomendaciones para Caminatas en Cerro',
    icon: 'trail-sign-outline',
    content: [
      '• SOLO CAMINATAS SUAVES: Si vas al cerro de paseo, camina a ritmo tranquilo.',
      '• CERO TROTE EN SUBIDA: Correr o subir pendientes muy inclinadas a paso rápido activa intensamente el glúteo mayor y aumenta su volumen.',
      '• PASO CORTO EN PENDIENTE: Si hay inclinación, da pasos cortos y mantén el torso ligeramente inclinado hacia adelante sin empujar fuerte con el talón.',
    ],
  },
];