import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

const CommentCard = ({ username, profile_picture, content, created_at, onPressUser }) => {
  const defaultPfp = require('../../assets/images/default_pfp.jpg');
  const profileImage = profile_picture ? { uri: profile_picture } : defaultPfp;
  
  // Format timestamp
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPressUser} activeOpacity={0.7}>
        <Image source={profileImage} style={styles.profilePic} />
      </TouchableOpacity>
      
      <View style={styles.contentContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onPressUser} activeOpacity={0.7}>
            <Text style={styles.username}>{username}</Text>
          </TouchableOpacity>
          <Text style={styles.timestamp}>{formatDate(created_at)}</Text>
        </View>
        
        <Text style={styles.content}>{content}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  profilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  contentContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  username: {
    fontWeight: 'bold',
    fontSize: 15,
    color: '#000',
  },
  timestamp: {
    fontSize: 12,
    color: '#888',
  },
  content: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default CommentCard;