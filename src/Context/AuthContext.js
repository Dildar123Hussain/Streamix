import React, { createContext, useState, useEffect, use } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userdata, setUserdata] = useState(null);
  const [userRole, setUserRole] = useState(null); // NEW
  const [connected, setConnected] = useState(null);
  const [connectionId, setConnectionId] = useState(null);
  const [adminId, setAdminId] = useState(null);

  useEffect(() => {
    const loadAuth = async () => {
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');
      const role = await AsyncStorage.getItem('userRole');
      if (token && userData) {
        const user = JSON.parse(userData);
        setIsLoggedIn(true);
        setUserdata(user);
      }
    };
    loadAuth();
  }, []);

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
      await AsyncStorage.removeItem('userRole');
      setConnectionId(null);
      setConnected(null)
      setIsLoggedIn(false);
      setUserdata(null)
      setAdminId(null)
    } catch (err) {
      console.error('❌ Logout error:', err.message);
    }
  };

  return (
    <AuthContext.Provider value={{
      isLoggedIn, setIsLoggedIn, userdata, setUserdata,
      logout, userRole,
      connected, setConnected,
      setUserRole, connectionId, setConnectionId,
      setAdminId,adminId
    }}>
      {children}
    </AuthContext.Provider>
  );
};
