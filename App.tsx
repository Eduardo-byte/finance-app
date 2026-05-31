import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { supabase } from './src/services/supabase';
import { useAuthStore } from './src/store/useAuthStore';
import { RootNavigator } from './src/navigation/RootNavigator';
import { StatusBar } from 'expo-status-bar';
import AppLogger from './src/utils/logger';

export default function App() {
  const setSession = useAuthStore((state) => state.setSession);

  useEffect(() => {
    // Check for initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      AppLogger.auth(`Auth State Change: ${event}`, session?.user?.email);
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, [setSession]);

  return (
    <NavigationContainer>
      <RootNavigator />
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}
