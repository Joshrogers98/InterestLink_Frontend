import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Text,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import CommunityCard from "./CommunityCard";
import { getUserCommunities, postCommunityMemberStatus } from "../../services/api";

const styles = StyleSheet.create({
  pageContainer: { flex: 1 },
  content: { paddingVertical: 10, flexGrow: 1 },
});

export default function CommunityList({ userId = null, communities: initialCommunities = [] }) {
  const navigation = useNavigation();
  const [communities, setCommunities] = useState(initialCommunities || []);
  const [loading, setLoading] = useState(initialCommunities.length === 0 && !!userId);

  const idToUse = userId || 1;

  // Fetch user's communities
  useFocusEffect(
    useCallback(() => {
      if (!userId || initialCommunities.length > 0) return;

      let isActive = true;

      const fetchCommunities = async () => {
        try {
          const data = await getUserCommunities({ user_id: idToUse });
          const list = Array.isArray(data) ? data : data?.communities || [];
          if (isActive) setCommunities(list);
        } catch (error) {
          console.error("Failed to load communities:", error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      setLoading(true);
      fetchCommunities();

      return () => {
        isActive = false;
      };
    }, [idToUse])
  );

  // Update if initial communities change
  useEffect(() => {
    if (initialCommunities && initialCommunities.length > 0) {
      setCommunities(initialCommunities);
      setLoading(false);
    }
  }, [initialCommunities]);

  // Handle join/leave community
  const handleToggleJoin = async (community_id, joined) => {
    if (!userId) return;

    try {
      const response = await postCommunityMemberStatus({
        user_id: userId,
        community_id,
        join: !joined, // flip join status
      });

      if (response) {
        setCommunities((prev) =>
          prev.map((c) =>
            c.community_id === community_id ? { ...c, joined: !joined } : c
          )
        );
      }
    } catch (error) {
      console.error("Failed to join/leave community:", error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.pageContainer, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!Array.isArray(communities) || communities.length === 0) {
    return (
      <View style={styles.pageContainer}>
        <Text style={{ color: "#777", fontStyle: "italic", textAlign: "center", marginTop: 20 }}>
          No communities to show.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {communities.map((community) => (
          <CommunityCard
            key={community.community_id || community.id}
            name={community.name}
            icon={community.image || community.community_picture}
            onPress={() =>
              navigation.navigate('Community', {
                communityId: community.community_id || community.id,
                authUserId: userId
              })
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}