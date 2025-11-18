import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../services/firebase/useAuth';
import { fetchWithParams, postWithParams } from '../../services/api';

export default function ChatScreen({ route, navigation }) {
  const { user } = useAuth();
  const { conversationId, otherUserId, username } = route.params;
  
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set header title
    navigation.setOptions({ title: username || 'Chat' });
    
    // Fetch messages if conversation exists
    if (conversationId) {
      fetchMessages();
    } else {
      setLoading(false);
    }
  }, [conversationId]);

  const fetchMessages = async () => {
    try {
      const data = await fetchWithParams('getMessages', { conversation_id: conversationId });
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const messageContent = inputText.trim();
    setInputText(''); // Clear input immediately

    try {
      const response = await postWithParams('postSendMessage', {
        user_id: user.uid,
        recipient_id: otherUserId,
        content: messageContent,
      });

      console.log('Message sent:', response);

      // Add message to local state immediately
      const newMessage = {
        message_id: response.message_id,
        conversation_id: response.conversation_id,
        sender_id: user.uid,
        content: messageContent,
        created_at: new Date().toISOString(),
        username: user.displayName || 'You',
      };

      setMessages(prev => [...prev, newMessage]);

      // Update conversationId if this was the first message
      if (!conversationId && response.conversation_id) {
        navigation.setParams({ conversationId: response.conversation_id });
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      // Re-add message to input on error
      setInputText(messageContent);
    }
  };

  const renderMessage = ({ item }) => {
    const isMyMessage = item.sender_id === user.uid;

    return (
      <View style={[styles.messageContainer, isMyMessage ? styles.myMessage : styles.theirMessage]}>
        <View style={[styles.messageBubble, isMyMessage ? styles.myBubble : styles.theirBubble]}>
          <Text style={[styles.messageText, isMyMessage ? styles.myMessageText : styles.theirMessageText]}>
            {item.content}
          </Text>
          <Text style={styles.timestamp}>
            {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading messages...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
        keyboardVerticalOffset={90}
      >
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.message_id}
          contentContainerStyle={styles.messagesList}
          inverted={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet. Start the conversation!</Text>
            </View>
          }
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity 
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]} 
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={24} color={inputText.trim() ? "#007AFF" : "#ccc"} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  messagesList: { padding: 16, flexGrow: 1 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 50 },
  emptyText: { color: '#999', fontSize: 16, textAlign: 'center' },
  messageContainer: { marginVertical: 4, maxWidth: '75%' },
  myMessage: { alignSelf: 'flex-end' },
  theirMessage: { alignSelf: 'flex-start' },
  messageBubble: { padding: 12, borderRadius: 16, maxWidth: '100%' },
  myBubble: { backgroundColor: '#007AFF' },
  theirBubble: { backgroundColor: '#e5e5ea' },
  messageText: { fontSize: 16 },
  myMessageText: { color: '#fff' },
  theirMessageText: { color: '#000' },
  timestamp: { fontSize: 10, color: '#999', marginTop: 4 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    maxHeight: 100,
  },
  sendButton: { marginLeft: 8, padding: 8 },
  sendButtonDisabled: { opacity: 0.5 },
});
