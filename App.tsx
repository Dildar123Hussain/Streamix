import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomTabs from './src/tabs/BottomTab';
import Splash from './src/screens/Splash'
import { AuthProvider } from './src/Context/AuthContext';
import SocketListeners  from './src/Context/SocketListeners'

export default function App() {

  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000); // Show splash for 3 seconds

    return () => clearTimeout(timer);
  }, [])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
      <NavigationContainer>
        <SocketListeners />
        {showSplash ? <Splash navigation={undefined} /> : <BottomTabs />}
      </NavigationContainer>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}