import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import ContactsListScreen from '../screens/ContactsListScreen';
import ContactDetailScreen from '../screens/ContactDetailScreen';
import ContactFormScreen from '../screens/ContactFormScreen';
import GroupsScreen from '../screens/GroupsScreen';
import GroupContactsScreen from '../screens/GroupContactsScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import { colors } from '../constants/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerShadowVisible: false,
};

function ContactsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Contacts" component={ContactsListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ContactDetail" component={ContactDetailScreen} options={{ title: '' }} />
      <Stack.Screen name="ContactForm" component={ContactFormScreen} options={{ title: 'Nouveau contact' }} />
    </Stack.Navigator>
  );
}

function GroupsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Groups" component={GroupsScreen} options={{ title: 'Groupes' }} />
      <Stack.Screen name="GroupContacts" component={GroupContactsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ContactDetail" component={ContactDetailScreen} options={{ title: '' }} />
      <Stack.Screen name="ContactForm" component={ContactFormScreen} options={{ title: 'Nouveau contact' }} />
    </Stack.Navigator>
  );
}

function FavoritesStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Favorites" component={FavoritesScreen} options={{ title: 'Favoris' }} />
      <Stack.Screen name="ContactDetail" component={ContactDetailScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarIcon: ({ focused, color, size }) => {
            const icons = {
              ContactsTab: focused ? 'people' : 'people-outline',
              GroupsTab: focused ? 'folder' : 'folder-outline',
              FavoritesTab: focused ? 'star' : 'star-outline',
            };
            return <Ionicons name={icons[route.name]} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="ContactsTab" component={ContactsStack} options={{ title: 'Contacts' }} />
        <Tab.Screen name="GroupsTab" component={GroupsStack} options={{ title: 'Groupes' }} />
        <Tab.Screen name="FavoritesTab" component={FavoritesStack} options={{ title: 'Favoris' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}