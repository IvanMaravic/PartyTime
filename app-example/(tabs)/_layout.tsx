import React from 'react';
import { Tabs } from 'expo-router';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View } from 'react-native';
import { useFonts } from '@expo-google-fonts/josefin-slab';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import UserScreen from './screens/UserScreen';
import UsersScreen from './screens/UsersScreen';
import ProfileScreen from './screens/ProfileScreen';
import MatchScreen from './screens/MatchScreen';
import AppScreen from './screens/AppScreen';
import { TabBarIcon } from '@/components/navigation/TabBarIcon';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

const Stack = createStackNavigator();

export default function TabLayout() {
  const colorScheme = useColorScheme();

  // Učitavanje fontova
  const [fontsLoaded] = useFonts({
    'JosefinSlab-Regular': require('@expo-google-fonts/josefin-slab/JosefinSlab_400Regular.ttf'),
    'JosefinSlab-Bold': require('@expo-google-fonts/josefin-slab/JosefinSlab_700Bold.ttf'),
  });

  if (!fontsLoaded) {
    return null; // Možete koristiti Spinner ili nešto drugo dok se font učitava
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'home' : 'home-outline'} color={color} />
          ),
        }}
      >
        {() => (
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Home">
              <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
              <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
              <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
              <Stack.Screen name="User" component={UserScreen} />
              <Stack.Screen name="Users" component={UsersScreen} />
              <Stack.Screen name="Profile" component={ProfileScreen} />
              <Stack.Screen name="Match" component={MatchScreen} />
              <Stack.Screen name="App" component={AppScreen} options={{ headerShown: false }} />
            </Stack.Navigator>
          </NavigationContainer>
        )}
      </Tabs.Screen>
    </Tabs>
  );
}
