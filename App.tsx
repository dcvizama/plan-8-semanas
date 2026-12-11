import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { COLORS } from './src/theme';
import { TodayScreen } from './src/screens/TodayScreen';
import { MealsScreen } from './src/screens/MealsScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { GuideScreen } from './src/screens/GuideScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: COLORS.card },
            headerTitleStyle: { fontWeight: '800', color: COLORS.primary },
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textMuted,
            tabBarStyle: {
              height: 64,
              paddingBottom: 8,
              paddingTop: 6,
              backgroundColor: COLORS.card,
              borderTopColor: COLORS.border,
            },
            tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
            tabBarIcon: ({ focused, color, size }) => {
              let iconName: any = 'fitness';
              if (route.name === 'HOY') iconName = focused ? 'fitness' : 'fitness-outline';
              else if (route.name === 'COMIDAS') iconName = focused ? 'nutrition' : 'nutrition-outline';
              else if (route.name === 'PROGRESO') iconName = focused ? 'trending-up' : 'trending-up-outline';
              else if (route.name === 'GUÍA') iconName = focused ? 'book' : 'book-outline';
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="HOY" component={TodayScreen} options={{ title: 'Hoy' }} />
          <Tab.Screen name="COMIDAS" component={MealsScreen} options={{ title: 'Comidas' }} />
          <Tab.Screen name="PROGRESO" component={ProgressScreen} options={{ title: 'Progreso' }} />
          <Tab.Screen name="GUÍA" component={GuideScreen} options={{ title: 'Guía' }} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}