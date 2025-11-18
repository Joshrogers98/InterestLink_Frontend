import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  FlatList,
  View,
  Text,
  Image,
  TouchableOpacity,
  Share,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";
import PostList from "../sub_components/PostList";
import ProfileList from "../sub_components/ProfileList";
import CommunityList from "../sub_components/CommunityList";
import { useAuth } from "../../services/firebase/useAuth";
import { getUser, postFollowUser, fetchWithParams } from "../../services/api";

const Profile = ({ route, navigation }) => {
  const { user: authUser } = useAuth();
  const routeData = route?.params?.profileData;
  const isFocused = useIsFocused();

  // FIX: Check route.params.userId FIRST, before falling back to authUser
  const userId =
    route?.params?.userId ||           // From navigation (other user's profile)
    routeData?.id ||                   // From profileData object
    routeData?.user_id ||              // Alternative profileData field
    authUser?.uid ||                   // Fallback to logged-in user
    null;

  console.log("Profile screen - route.params.userId:", route?.params?.userId);
  console.log("Profile screen - authUser.uid:", authUser?.uid);
  console.log("Profile screen - resolved userId:", userId);

  const isOwnProfile = authUser?.uid === userId;

  const [profileData, setProfileData] = useState({
    user: null,
    followers: [],
    following: [],
    communities: [],
    followerCount: 0,
    followingCount: 0,
    communityCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [selectedView, setSelectedView] = useState("Posts");
  const [listUsers, setListUsers] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [isBioExpanded, setIsBioExpanded] = useState(false);

  // Reset state when userId changes
  useEffect(() => {
    console.log("UserId changed to:", userId);
    setSelectedView("Posts");
    setIsBioExpanded(false);
    setIsFollowing(false);
    setLoading(true);
  }, [userId]);

  // Fetch Profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;
      setLoading(true);
      try {
        console.log("Fetching profile for userId:", userId);

        const userInfo = await getUser({ user_id: userId });
        const followersList = await fetchWithParams("getUserFollowers", {
          user_id: userId,
        });
        const followingList = await fetchWithParams("getUserFollowing", {
          user_id: userId,
        });
        const communityList = await fetchWithParams("getUserCommunities", {
          user_id: userId,
        });

        setProfileData({
          user: userInfo,
          followers: followersList || [],
          following: followingList || [],
          communities: communityList || [],
          followerCount: (followersList || []).length,
          followingCount: (followingList || []).length,
          communityCount: (communityList || []).length,
        });

        if (authUser && userId !== authUser.uid) {
          const followingStatus = followersList.some(
            (f) => f.user_id === authUser.uid
          );
          setIsFollowing(followingStatus);
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) fetchProfile();
  }, [isFocused, userId]);

  const profileUser = profileData.user || {};
  const {
    username = "defaultUsername",
    display_name = "Default Name",
    user_bio: bio = "No bio",
    profile_picture = null,
  } = profileUser;

  const {
    followers,
    following,
    communities,
    followerCount,
    followingCount,
    communityCount,
  } = profileData;

  // -------------------- Toggle Follow --------------------
  const handleToggleFollow = async () => {
    if (!authUser?.uid || !userId || isOwnProfile) return;

    setFollowLoading(true);
    try {
      await postFollowUser({
        follower_id: authUser.uid,
        following_id: userId,
        follow: !isFollowing,
      });

      setIsFollowing((prev) => !prev);

      const updatedFollowers = await fetchWithParams("getUserFollowers", {
        user_id: userId,
      });

      setProfileData((prev) => ({
        ...prev,
        followers: updatedFollowers || [],
        followerCount: (updatedFollowers || []).length,
      }));
    } catch (err) {
      console.error("Follow toggle failed:", err);
    } finally {
      setFollowLoading(false);
    }
  };

  // -------------------- Share Profile --------------------
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${display_name || username}'s profile (@${username})!`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  // -------------------- Update list when view changes --------------------
  useEffect(() => {
    switch (selectedView) {
      case "Followers":
        setListUsers(followers);
        break;
      case "Following":
        setListUsers(following);
        break;
      case "Communities":
        setListUsers(communities);
        break;
      default:
        setListUsers([]);
    }
  }, [selectedView, followers, following, communities]);

  // -------------------- Render Posts / Lists --------------------
  const renderContent = () => {
    if (!userId) {
      return (
        <View style={{ padding: 20 }}>
          <Text style={{ textAlign: "center", color: "#888" }}>
            Waiting for user info...
          </Text>
        </View>
      );
    }

    switch (selectedView) {
      case "Posts":
        return (
          <PostList
            key={`posts-${userId}`}
            route={{ 
              params: { 
                data: { 
                  id: userId,              // profile owner
                  authUserId: authUser?.uid, // logged-in user
                  isUser: true 
                } 
              } 
            }}
          />
        );
      case "Saved":
        return (
          <PostList
            key={`saved-${userId}`}
            route={{
              params: { 
                data: { 
                  id: userId,              // profile owner
                  authUserId: authUser?.uid, // logged-in user
                  userSaved: true 
                } 
              },
            }}
          />
        );
      case "Liked":
        return (
          <PostList
            key={`liked-${userId}`}
            route={{
              params: { 
                data: { 
                  id: userId,              // profile owner
                  authUserId: authUser?.uid, // logged-in user
                  userLiked: true 
                } 
              },
            }}
          />
        );
      case "Followers":
        return <ProfileList profiles={followers} />;
      case "Following":
        return <ProfileList profiles={following} />;
      case "Communities":
        return <CommunityList communities={communities} />;
      default:
        return <Text>Here are the user's posts...</Text>;
    }
  };

  if (loading)
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{ textAlign: "center", marginTop: 20 }}>
          Loading profile...
        </Text>
      </SafeAreaView>
    );

  if (!profileUser)
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ textAlign: "center", marginTop: 20 }}>
          Profile not found.
        </Text>
      </SafeAreaView>
    );

  const handleEdit = () => navigation.navigate("EditProfile", { profileData });
  const handleSettings = () => navigation.navigate("Settings");

  return (
    <SafeAreaView style={styles.container}>
      {isOwnProfile && (
        <TouchableOpacity
          onPress={handleSettings}
          style={styles.settingsIconContainer}
        >
          <Image
            source={require("../../assets/images/settings.png")}
            style={styles.settingsIcon}
          />
        </TouchableOpacity>
      )}
      <View style={styles.contentContainer}>
        <View style={styles.profileInfoContainer}>
          <View style={styles.profileImageAndTextContainer}>
            <Image
              source={
                profile_picture
                  ? { uri: profile_picture }
                  : require("../../assets/images/default_pfp.jpg")
              }
              style={styles.profileImage}
            />
            <View style={styles.textContainer}>
              <View style={styles.nameAndEditContainer}>
                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => setSelectedView("Communities")}
                >
                  <Text style={styles.statText}>Communities</Text>
                  <Text style={styles.statCount}>{communityCount}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => setSelectedView("Followers")}
                >
                  <Text style={styles.statText}>Followers</Text>
                  <Text style={styles.statCount}>{followerCount}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => setSelectedView("Following")}
                >
                  <Text style={styles.statText}>Following</Text>
                  <Text style={styles.statCount}>{followingCount}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.usernameAndShareContainer}>
          <Text style={styles.nameText}>{display_name || username}</Text>
          {isOwnProfile && (
            <TouchableOpacity onPress={handleEdit}>
              <Image
                source={require("../../assets/images/icons8-edit-24.png")}
                style={styles.icon}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.usernameAndShareContainer}>
          <Text style={styles.usernameText}>@{username}</Text>
          <TouchableOpacity onPress={handleShare}>
            <Image
              source={require("../../assets/images/icons8-share-24.png")}
              style={styles.icon}
            />
          </TouchableOpacity>
        </View>

        <Text
          style={styles.bioText}
          numberOfLines={isBioExpanded ? undefined : 1}
        >
          {bio}
        </Text>
        <TouchableOpacity
          onPress={() => setIsBioExpanded(!isBioExpanded)}
          style={styles.expandTextContainer}
        >
          <Text style={styles.expandText}>
            {isBioExpanded ? "Show Less" : "Show More"}
          </Text>
        </TouchableOpacity>

        {!isOwnProfile &&
          (followLoading ? (
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <TouchableOpacity
              style={[styles.toggleButton, isFollowing && styles.activeToggle]}
              onPress={handleToggleFollow}
            >
              <Text
                style={[
                  styles.toggleText,
                  isFollowing && styles.activeToggleText,
                ]}
              >
                {isFollowing ? "Unfollow" : "Follow"}
              </Text>
            </TouchableOpacity>
          ))}

        <View style={styles.statsContainer}>
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => setSelectedView("Posts")}
          >
            <Text style={styles.statText}>Posts</Text>
          </TouchableOpacity>
          {isOwnProfile && (
            <>
              <TouchableOpacity
                style={styles.statItem}
                onPress={() => setSelectedView("Saved")}
              >
                <Text style={styles.statText}>Saved</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.statItem}
                onPress={() => setSelectedView("Liked")}
              >
                <Text style={styles.statText}>Liked</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.separator} />
        <View style={styles.contentArea}>{renderContent()}</View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  contentContainer: { flex: 1, padding: 16 },
  profileInfoContainer: { marginBottom: 16 },
  profileImageAndTextContainer: { flexDirection: "row", alignItems: "center" },
  profileImage: { width: 80, height: 80, borderRadius: 40 },
  textContainer: { marginLeft: 12 },
  nameAndEditContainer: { flexDirection: "row", alignItems: "center" },
  usernameAndShareContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  nameText: { fontSize: 20, fontWeight: "bold", marginRight: 8 },
  usernameText: { fontSize: 16, fontWeight: "bold", marginRight: 8 },
  bioText: { fontSize: 16, color: "#555", marginTop: 8 },
  icon: { width: 24, height: 24, marginHorizontal: 8 },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginVertical: 16,
  },
  statItem: { alignItems: "center", marginHorizontal: 8 },
  statText: { fontSize: 16, fontWeight: "bold" },
  statCount: { fontSize: 14, color: "#888" },
  separator: {
    height: 1,
    backgroundColor: "#ddd",
    width: "80%",
    alignSelf: "center",
    marginVertical: 16,
  },
  contentArea: { flex: 1 },
  expandTextContainer: { marginTop: 8, alignItems: "center" },
  expandText: { color: "#007BFF" },
  settingsIconContainer: { position: "absolute", top: 16, right: 16 },
  settingsIcon: { width: 24, height: 24 },
  toggleButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f8f8f8",
    alignSelf: "center",
    marginVertical: 8,
  },
  activeToggle: { backgroundColor: "tomato", borderColor: "tomato" },
  toggleText: { color: "#333", fontWeight: "500" },
  activeToggleText: { color: "#fff" },
});

export default Profile;
