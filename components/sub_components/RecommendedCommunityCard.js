import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';

export default function RecommendedCommunityCard({ name, icon, onPress, style }) {
  console.log(`[${name}] Image URL:`, icon);
  
  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress}>
      <Image 
        source={{ uri: icon }} 
        style={styles.image}
        onLoad={() => console.log(`[${name}] Image loaded successfully`)}
        onError={(e) => console.log(`[${name}] Image load error:`, e.nativeEvent.error)}
        resizeMode="cover"
      />
      <View style={styles.overlay}>
        <Text style={styles.name}>{name}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 12,
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
