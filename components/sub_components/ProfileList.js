import React, { useEffect, useState } from "react";
import { View, ScrollView, StyleSheet, ActivityIndicator, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";

// Sub Components
import ProfileCard from "./ProfileCard";
import { getCommunityMembers } from "../../services/api";

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    padding: 16,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'flex-start',
  },
});

export default function ProfileList({ community_id = null, profiles: initialProfiles = [] }) {
  const navigation = useNavigation();
  const [profiles, setProfiles] = useState(initialProfiles || []);
  const [loading, setLoading] = useState(initialProfiles.length === 0 && !!community_id);

  // Fetch community members if community_id is provided and no initialProfiles
  useEffect(() => {
    if (!community_id || initialProfiles.length > 0) return;

    const fetchProfiles = async () => {
      try {
        const data = await getCommunityMembers({ community_id });
        setProfiles(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load profiles:", error);
        setProfiles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [community_id]);

  // Update profiles if initialProfiles change
  useEffect(() => {
    if (initialProfiles && initialProfiles.length > 0) {
      setProfiles(initialProfiles);
      setLoading(false);
    }
  }, [initialProfiles]);

  if (loading) {
    return (
      <View style={[styles.pageContainer, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!Array.isArray(profiles) || profiles.length === 0) {
    return (
      <View style={[styles.pageContainer, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: "#777", fontStyle: "italic" }}>
          No users to show.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {profiles.map((profile) => {
          const profileData = {
            id: profile.user_id,
            display_name: profile.username || "Unnamed",
            icon: profile.profile_picture || null,
            username: profile.username || "Anonymous",
            bio: profile.bio || "",
            followers: profile.followers || 0,
            following: profile.following || 0,
            communities: profile.communities || 0,
          };

          return (
            <ProfileCard
              key={profileData.id}
              name={profileData.display_name}
              icon={profileData.icon}
              onPress={() => navigation.navigate("UserProfile", { profileData })}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}
