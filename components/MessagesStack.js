import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import DirectMessages from './screens/DirectMessages';
import ChatScreen from './screens/ChatScreen';
import NewConversation from './screens/NewConversation'; // ADD THIS IMPORT

const Stack = createStackNavigator();

const MessagesStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="DirectMessages" 
        component={DirectMessages} 
        options={{ title: 'Messages' }}
      />
      <Stack.Screen 
        name="NewConversation" 
        component={NewConversation} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="ChatScreen" 
        component={ChatScreen} 
        options={({ route }) => ({ title: route.params?.username || 'Chat' })}
      />
    </Stack.Navigator>
  );
};

export default MessagesStack;