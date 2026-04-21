import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';

import { colors } from '../theme';
import { RootTabParamList, RootStackParamList } from '../types';

// Screens
import HomeScreen from '../screens/HomeScreen';
import MatchesScreen from '../screens/MatchesScreen';
import LiveScreen from '../screens/LiveScreen';
import TeamsScreen from '../screens/TeamsScreen';
import StadiumsScreen from '../screens/StadiumsScreen';
import MapScreen from '../screens/MapScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MatchDetailScreen from '../screens/MatchDetailScreen';
import WhereToWatchScreen from '../screens/WhereToWatchScreen';
import MatchRadarScreen from '../screens/MatchRadarScreen';
import TeamDetailScreen from '../screens/TeamDetailScreen';
import StadiumDetailScreen from '../screens/StadiumDetailScreen';

// Tab icons
import HomeIcon from '../components/icons/HomeIcon';
import MatchesIcon from '../components/icons/MatchesIcon';
import LiveIcon from '../components/icons/LiveIcon';
import TeamsIcon from '../components/icons/TeamsIcon';
import StadiumsIcon from '../components/icons/StadiumsIcon';
import MapIcon from '../components/icons/MapIcon';
import ProfileIcon from '../components/icons/ProfileIcon';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color }) => <HomeIcon color={color} /> }}
      />
      <Tab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{ tabBarIcon: ({ color }) => <MatchesIcon color={color} /> }}
      />
      <Tab.Screen
        name="Live"
        component={LiveScreen}
        options={{
          tabBarIcon: ({ color }) => <LiveIcon color={color} />,
          tabBarBadge: undefined, // set dynamically from store
        }}
      />
      <Tab.Screen
        name="Teams"
        component={TeamsScreen}
        options={{ tabBarIcon: ({ color }) => <TeamsIcon color={color} /> }}
      />
      <Tab.Screen
        name="Stadiums"
        component={StadiumsScreen}
        options={{ tabBarIcon: ({ color }) => <StadiumsIcon color={color} /> }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{ tabBarIcon: ({ color }) => <MapIcon color={color} /> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ color }) => <ProfileIcon color={color} /> }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: styles.header,
          headerTintColor: colors.text,
          headerTitleStyle: styles.headerTitle,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen
          name="Main"
          component={TabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="MatchDetail"
          component={MatchDetailScreen}
          options={{ title: 'Match' }}
        />
        <Stack.Screen
          name="WhereToWatch"
          component={WhereToWatchScreen}
          options={({ route }) => ({
            title: 'Where to Watch',
            headerBackTitle: '',
          })}
        />
        <Stack.Screen
          name="MatchRadar"
          component={MatchRadarScreen}
          options={{ title: 'Match Radar' }}
        />
        <Stack.Screen
          name="TeamDetail"
          component={TeamDetailScreen}
          options={{ title: 'Team' }}
        />
        <Stack.Screen
          name="StadiumDetail"
          component={StadiumDetailScreen}
          options={{ title: 'Stadium' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 16,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  header: {
    backgroundColor: colors.background,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
});
