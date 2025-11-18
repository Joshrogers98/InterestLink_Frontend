import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import ProfileList from "../sub_components/ProfileList";
import PostList from "../sub_components/PostList";
import { useAuth } from "../../services/firebase/useAuth";
import { postCommunityMemberStatus, getUserCommunities, getImageUrl } from "../../services/api";

const Tab = createMaterialTopTabNavigator();

export default function CommunityPage({ route }) {
  const { community } = route.params;
  const community_id = community.community_id;
  const { user } = useAuth();
  const userId = user?.uid || null;

  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Check if user is already joined
  useEffect(() => {
    const checkMembership = async () => {
      try {
        if (!userId) return;
        const res = await getUserCommunities({ user_id: userId });
        const isJoined = res?.some((c) => c.community_id === community_id);
        setJoined(isJoined);
      } catch (err) {
        console.error("Failed to fetch communities", err);
      } finally {
        setLoading(false);
      }
    };
    checkMembership();
  }, [community_id, userId]);

  const handleToggleJoin = async () => {
    if (!userId || updating) return;
    setUpdating(true);

    try {
      const result = await postCommunityMemberStatus({
        user_id: userId,
        community_id,
        join: !joined,
      });

      if (result?.success) {
        setJoined(!joined);
      } else {
        console.error("Failed to update membership in DB", result);
      }
    } catch (err) {
      console.error("Join/Leave failed", err);
    } finally {
      setUpdating(false);
    }
  };

  // Posts tab
  const PostsScreen = () => (
    <View style={styles.tabContent}>
      <PostList
        route={{
          params: {
            data: { 
              community_id,
              isUser: false,
              id: userId,
              user_id: userId,
            },
          },
        }}
      />
    </View>
  );

  // Members tab
  const MembersScreen = () => <ProfileList community_id={community_id} />;

  const imageUri = getImageUrl(community.icon || community.image) || `https://picsum.photos/400/200?random=${community.name}`;

  return (
    <View style={styles.container}>
      {/* Header Image */}
      <View style={styles.headerContainer}>
        <Image source={{ uri: imageUri }} style={styles.headerImage} resizeMode="cover" />
        <View style={styles.headerOverlay}>
          <Text style={styles.title}>{community.name}</Text>
          {community.description && (
            <Text style={styles.description} numberOfLines={2}>
              {community.description}
            </Text>
          )}
        </View>
      </View>

      {/* Join/Leave Button */}
      <View style={styles.buttonContainer}>
        {loading ? (
          <ActivityIndicator size="small" color="#000" />
        ) : (
          <TouchableOpacity
            style={[styles.toggleButton, joined && styles.activeToggle]}
            onPress={handleToggleJoin}
          >
            {updating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[styles.toggleText, joined && styles.activeToggleText]}>
                {joined ? "Leave" : "Join"}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <Tab.Navigator
          screenOptions={{
            tabBarStyle: { backgroundColor: "#fff" },
            tabBarLabelStyle: { fontSize: 14, fontWeight: "bold" },
            tabBarIndicatorStyle: { backgroundColor: "#000" },
          }}
        >
          <Tab.Screen name="Posts" component={PostsScreen} />
          <Tab.Screen name="Members" component={MembersScreen} />
        </Tab.Navigator>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerContainer: {
    width: "100%",
    height: 200,
    position: "relative",
  },
  headerImage: {
    width: "100%",
    height: "100%",
  },
  headerOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: "#fff",
    opacity: 0.9,
  },
  buttonContainer: {
    alignItems: "center",
    paddingVertical: 16,
    backgroundColor: "#fff",
  },
  toggleButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f8f8f8",
    minWidth: 120,
    alignItems: "center",
  },
  activeToggle: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  toggleText: {
    color: "#333",
    fontWeight: "600",
    fontSize: 16,
  },
  activeToggleText: {
    color: "#fff",
  },
  tabContainer: {
    flex: 1,
    width: "100%",
  },
  tabContent: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
