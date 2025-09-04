import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import ManifestScreen from './src/screens/ManifestScreen';
import RouteScreen from './src/screens/RouteScreen';
import DeliveryScreen from './src/screens/DeliveryScreen';

const Stack = createStackNavigator();

const App = () => {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Manifest" 
            component={ManifestScreen}
            options={{ title: 'Delivery Manifest' }}
          />
          <Stack.Screen 
            name="Route" 
            component={RouteScreen}
            options={{ title: 'Today\'s Route' }}
          />
          <Stack.Screen 
            name="Delivery" 
            component={DeliveryScreen}
            options={{ title: 'Delivery Details' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
};

export default App;
