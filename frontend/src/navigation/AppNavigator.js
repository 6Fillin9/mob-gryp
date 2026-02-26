import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, StatusBar, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../store/AuthContext';

import WelcomeScreen  from '../screens/WelcomeScreen';
import LoginScreen    from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen     from '../screens/HomeScreen';
import GameScreen     from '../screens/GameScreen';
import ProgressScreen from '../screens/ProgressScreen';
import RatingsScreen  from '../screens/RatingsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import RulesScreen    from '../screens/RulesScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

function SettingsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SettingsMain" component={SettingsScreen} />
      <Stack.Screen name="Rules"        component={RulesScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0e0e24',
          borderTopWidth: 1,
          borderTopColor: 'rgba(124,58,237,0.2)',
          // Android: высота нижней панели фиксирована (нет safe area снизу по умолчанию)
          // iOS: safe area учитывается автоматически через react-native-safe-area-context
          height: Platform.OS === 'android' ? 60 : 64,
          paddingBottom: Platform.OS === 'android' ? 8 : 10,
          paddingTop: 6,
          // Android: elevation даёт тень над контентом снизу
          elevation: Platform.OS === 'android' ? 12 : 0,
        },
        tabBarActiveTintColor:   '#a78bfa',
        tabBarInactiveTintColor: '#3e3e5a',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          letterSpacing: 0.3,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Главная',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home-variant-outline" color={color} size={23} />
          ),
        }}
      />
      <Tab.Screen
        name="GameTab"
        component={GameScreen}
        options={{
          tabBarLabel: 'Игра',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="cards-outline" color={color} size={23} />
          ),
        }}
      />
      <Tab.Screen
        name="ProgressTab"
        component={ProgressScreen}
        options={{
          tabBarLabel: 'Прогресс',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="chart-areaspline" color={color} size={23} />
          ),
        }}
      />
      <Tab.Screen
        name="RatingsTab"
        component={RatingsScreen}
        options={{
          tabBarLabel: 'Рейтинг',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="trophy-outline" color={color} size={23} />
          ),
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStack}
        options={{
          tabBarLabel: 'Настройки',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="tune-variant" color={color} size={23} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#07071a',
        }}
      >
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {/*
        StatusBar — управление строкой состояния устройства.
        barStyle="light-content" → белые иконки на тёмном фоне (для нашей тёмной темы).
        Android-специфично:
          backgroundColor="transparent" + translucent=true — контент рисуется
          под строкой состояния, создавая эффект edge-to-edge (Material You).
          На iOS эти пропы игнорируются, управление только через barStyle.
      */}
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <>
            <Stack.Screen name="Welcome"  component={WelcomeScreen} />
            <Stack.Screen name="Login"    component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Rules"    component={RulesScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
