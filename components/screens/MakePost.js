import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '@env'; // Import API_URL from .env
import { postCreatePost } from '../../services/api';
import { useAuth } from "../../services/firebase/useAuth";
import SelectCommunity from '../sub_components/SelectCommunity';

export default function MakePost({ navigation }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const [showCommunityModal, setShowCommunityModal] = useState(false);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Camera roll permission is needed to select images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (localUri) => {
    const formData = new FormData();
    formData.append('image', {
      uri: localUri,
      type: 'image/jpeg',
      name: 'post-image.jpg',
    });

    try {
      const uploadUrl = `${API_URL}uploadImage`; // API_URL already ends with /api/
      
      console.log('Uploading to:', uploadUrl);
      
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);
      
      if (!data.imageUrl) throw new Error('Upload failed - no imageUrl in response');
      return data.imageUrl;
    } catch (err) {
      console.error('Image upload error details:', err);
      throw new Error('Failed to upload image: ' + err.message);
    }
  };

  const handlePost = async () => {
    if (!content.trim()) {
      Alert.alert('Post content is required');
      return;
    }

    if (!user) {
      Alert.alert('You must be logged in to post');
      return;
    }

    try {
      setIsPosting(true);

      let imageUrl = null;
      if (image) {
        imageUrl = await uploadImage(image);
      }

      const payload = {
        user_id: user.uid.toString(),
        community_id: selectedCommunity?.community_id || null,
        content: content.trim(),
        image: imageUrl,
      };

      console.log('Payload:', payload);
      const response = await postCreatePost(payload);

      if (response) {
        navigation.goBack();
        if (navigation.getState().routes.some(r => r.name === 'Home')) {
          navigation.navigate('Home', { refresh: true });
        }
      }
    } catch (err) {
      console.error('Error creating post:', err);
      Alert.alert('Error', err.message || 'Failed to create post');
    } finally {
      setIsPosting(false);
    }
  };

  const renderCommunityIcon = () => {
    return selectedCommunity?.image ? (
      <Image
        source={{ uri: selectedCommunity.image }}
        style={styles.communityImage}
      />
    ) : (
      <View style={styles.communityIconFallback}>
        <Ionicons name="people" size={24} color="white" />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>New Post</Text>
        <TouchableOpacity onPress={handlePost} disabled={isPosting}>
          {isPosting ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <Text style={styles.post}>Post</Text>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.communitySelector}
        onPress={() => setShowCommunityModal(true)}
      >
        {selectedCommunity ? (
          <View style={styles.communityCard}>
            {renderCommunityIcon()}
            <View>
              <Text style={styles.communityName}>{selectedCommunity.name}</Text>
              <Text style={styles.communityDesc} numberOfLines={1}>
                {selectedCommunity.description || 'Community'}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.selectPrompt}>
            Post to your profile or select a community...
          </Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={styles.textInput}
        placeholder="What's on your mind?"
        multiline
        value={content}
        onChangeText={setContent}
      />

      <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
        <Ionicons name="image" size={24} color="#007AFF" />
        <Text style={styles.imagePickerText}>Add Image</Text>
      </TouchableOpacity>

      {image && (
        <View style={styles.imagePreviewContainer}>
          <Image
            source={{ uri: image }}
            style={styles.imagePreview}
            resizeMode="cover"
          />
          <TouchableOpacity
            style={styles.removeImageButton}
            onPress={() => setImage(null)}
          >
            <Ionicons name="close-circle" size={24} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      )}

      <Modal
        visible={showCommunityModal}
        animationType="slide"
        onRequestClose={() => setShowCommunityModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCommunityModal(false)}>
              <Ionicons name="close" size={24} color="#007AFF" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select Community</Text>
            <View style={{ width: 24 }} />
          </View>

          <SelectCommunity
            userId={user?.uid}
            onCommunitySelect={(community) => {
              setSelectedCommunity(community);
              setShowCommunityModal(false);
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  cancel: { fontSize: 17, color: '#007AFF' },
  title: { fontSize: 17, fontWeight: 'bold' },
  post: { fontSize: 17, color: '#007AFF' },
  communitySelector: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  selectPrompt: { color: '#888', fontSize: 16 },
  communityCard: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  communityIconFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  communityImage: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  communityName: { fontWeight: 'bold', fontSize: 16 },
  communityDesc: { color: '#666', fontSize: 13 },
  textInput: { padding: 15, fontSize: 16, textAlignVertical: 'top', minHeight: 150 },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    gap: 10,
  },
  imagePickerText: { fontSize: 16, color: '#007AFF' },
  imagePreviewContainer: { margin: 15, position: 'relative' },
  imagePreview: { height: 200, borderRadius: 10 },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
});
