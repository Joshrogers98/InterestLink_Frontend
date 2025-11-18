import React, { useState, useEffect } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '@env';
import { useAuth } from "../../services/firebase/useAuth";
import { getUser, postUpdateUser } from "../../services/api";

const EditProfile = ({ navigation }) => {
  const { user } = useAuth();
  const userId = user?.uid;

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [profileData, setProfileData] = useState({});
  const [displayName, setDisplayName] = useState("");
  const [userName, setUserName] = useState("");
  const [userBio, setUserBio] = useState("");
  const [email, setEmail] = useState("");
  const [profilePicture, setProfilePicture] = useState("");

  useEffect(() => {
    if (!userId) return;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const data = await getUser({ user_id: userId });
        if (data) {
          setProfileData(data);
          setDisplayName(data.display_name || "");
          setUserName(data.username || "");
          setUserBio(data.user_bio || "");
          setEmail(data.email || "");
          setProfilePicture(data.profile_picture || "");
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Camera roll permission is needed to select images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      await uploadProfilePicture(result.assets[0].uri);
    }
  };

  const uploadProfilePicture = async (localUri) => {
    const formData = new FormData();
    formData.append('image', {
      uri: localUri,
      type: 'image/jpeg',
      name: 'profile-picture.jpg',
    });

    try {
      setUploading(true);
      const uploadUrl = `${API_URL}uploadImage`;
      
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const data = await response.json();
      if (!data.imageUrl) throw new Error('Upload failed');
      
      setProfilePicture(data.imageUrl);
    } catch (err) {
      console.error('Profile picture upload failed:', err);
      Alert.alert('Error', 'Failed to upload profile picture');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      await postUpdateUser({
        user_id: userId,
        display_name: displayName,
        username: userName,
        bio: userBio,
        email,
        profile_picture: profilePicture,
      });
      navigation.goBack();
    } catch (err) {
      console.error("Failed to update user:", err);
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Edit Profile</Text>

        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Picture */}
      <View style={styles.profilePictureContainer}>
        {uploading ? (
          <ActivityIndicator size="large" />
        ) : (
          <Image
            source={
              profilePicture
                ? { uri: profilePicture }
                : require("../../assets/images/default_pfp.jpg")
            }
            style={styles.profileImage}
          />
        )}
        <TouchableOpacity onPress={pickImage} style={styles.changePhotoButton}>
          <Text style={styles.changePhotoText}>Change Photo</Text>
        </TouchableOpacity>
      </View>

      {/* Email (read-only) */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email</Text>
        <TextInput style={[styles.input, styles.readOnlyInput]} value={email} editable={false} />
      </View>

      {/* Display Name */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Display Name</Text>
        <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} />
      </View>

      {/* Username */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Username</Text>
        <TextInput style={styles.input} value={userName} onChangeText={setUserName} />
      </View>

      {/* Bio */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Bio</Text>
        <TextInput
          style={[styles.input, styles.bioInput]}
          value={userBio}
          onChangeText={setUserBio}
          multiline
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 15, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  cancelButton: { fontSize: 17, color: "#007AFF" },
  saveButton: { fontSize: 17, color: "#007AFF" },
  headerTitle: { fontSize: 17, fontWeight: "bold" },
  profilePictureContainer: { alignItems: "center", padding: 15 },
  profileImage: { width: 100, height: 100, borderRadius: 50 },
  changePhotoButton: { marginTop: 10 },
  changePhotoText: { color: "#007AFF", fontSize: 16 },
  inputContainer: { paddingHorizontal: 15, marginBottom: 15 },
  label: { fontSize: 17, fontWeight: "bold", marginBottom: 5 },
  input: { fontSize: 17, borderBottomWidth: 1, borderBottomColor: "#ccc", paddingVertical: 5 },
  bioInput: { height: 100 },
  readOnlyInput: { backgroundColor: "#f2f2f2", color: "#555" },
});

export default EditProfile;
