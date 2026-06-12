import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from './src/store/useAuthStore';
import { RootNavigator } from './src/navigation/RootNavigator';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  const loadPersistedSession = useAuthStore((state) => state.loadPersistedSession);

  useEffect(() => {
    // Load local secure-store persisted session on mount
    loadPersistedSession();
  }, [loadPersistedSession]);

  return (
    <NavigationContainer>
      <RootNavigator />
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}
