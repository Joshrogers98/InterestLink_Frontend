import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../services/firebase/useAuth';
import { fetchWithParams } from '../../services/api';
import { useIsFocused } from '@react-navigation/native';

export default function DirectMessages({ navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!user?.uid) return;

    if (isFocused) {
      fetchConversations();
    }
  }, [user, isFocused]);

  const fetchConversations = async () => {
    try {
      console.log('Fetching conversations for user:', user.uid);
      const data = await fetchWithParams('getConversations', { user_id: user.uid });
      console.log('Conversations response:', data);
      
      setConversations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.conversation}
      onPress={() => navigation.navigate('ChatScreen', { 
        conversationId: item.conversation_id,
        otherUserId: item.other_user_id,
        username: item.username 
      })}
    >
      <View style={styles.iconContainer}>
        <Image 
          source={item.profile_picture ? { uri: item.profile_picture } : require('../../assets/images/default_pfp.jpg')} 
          style={styles.icon} 
        />
        <View style={styles.textContainer}>
          <Text style={styles.name}>{item.username}</Text>
          <Text style={styles.recentMessage} numberOfLines={1}>
            {item.recent_message || 'No messages yet'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <SafeAreaView style={styles.container}>
      {/* New Message Button */}
      <TouchableOpacity
        style={styles.newMessageButton}
        onPress={() => {
          console.log("Navigating to NewConversation");
          navigation.navigate('NewConversation');
        }}
      >
        <Ionicons name="create-outline" size={24} color="#007AFF" />
        <Text style={styles.newMessageText}>New Message</Text>
      </TouchableOpacity>

      {conversations.length === 0 ? (
        <Text style={styles.emptyText}>No conversations yet</Text>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderItem}
          keyExtractor={item => item.conversation_id}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  newMessageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  newMessageText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 8,
    fontWeight: '600',
  },
  conversation: { padding: 16, borderBottomWidth: 1, borderColor: '#ddd' },
  iconContainer: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 40, height: 40, borderRadius: 20, marginRight: 16 },
  textContainer: { flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold' },
  recentMessage: { fontSize: 14, color: '#555', marginTop: 4 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 },
});
