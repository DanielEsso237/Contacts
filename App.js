import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ContactsProvider } from './src/context/ContactsContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ContactsProvider>
          <StatusBar style="light" backgroundColor="#000" />
          <AppNavigator />
        </ContactsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}