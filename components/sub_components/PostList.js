import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import PostCard from "./PostCard";
import { getPosts, getHomepageFeed } from "../../services/api"; // add getHomepageFeed

const PostList = ({ route, order = "desc" }) => {
  const navigation = useNavigation();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const routeData = route?.params?.data || {};
  const userId = routeData?.id || null;
  const communityId = routeData?.community_id || null;
  const isUser = routeData?.isUser || false;
  const userLiked = routeData?.userLiked || false;
  const userSaved = routeData?.userSaved || false;
  const feedType = routeData?.feed || null; // new
  const authUserId = routeData?.authUserId || null; // new

  const fetchPosts = async () => {
    try {
      setLoading(true);

      let data;
      if (feedType === "following" && authUserId) {
        data = await getHomepageFeed({ user_id: authUserId, order });
      } else {
        const params = {
          user_id: userId,
          auth_user_id: authUserId,
          isUser: isUser ? "true" : "",
          userLiked: userLiked ? "true" : "",
          userSaved: userSaved ? "true" : "",
          order,
        };

        if (communityId) {
          params.community_id = communityId;
        }

        data = await getPosts(params);
      }

      console.log("PostList.fetchPosts response:", data);

      let postsArray = [];
      if (Array.isArray(data)) postsArray = data;
      else if (Array.isArray(data?.body)) postsArray = data.body;
      else if (Array.isArray(data?.posts)) postsArray = data.posts;
      else if (Array.isArray(data?.body?.posts)) postsArray = data.body.posts;
      else postsArray = [];

      postsArray = postsArray.filter((p) => p && (p.post_id || p.id));

      // ADD THIS LOG TO SEE WHAT COMMUNITY DATA IS AVAILABLE
      console.log(
        "First post community data:",
        postsArray[0]?.community_name,
        postsArray[0]?.community_id
      );

      setPosts(postsArray);
    } catch (error) {
      console.error("fetchPosts error:", error);
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [userId, communityId, order, feedType]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const handleUpdateLike = (postId, newLikeCount, liked) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.post_id === postId
          ? { ...post, totalLikes: newLikeCount, liked_by_user: liked }
          : post
      )
    );
  };

  const handleUpdateSave = (postId, saved) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.post_id === postId ? { ...post, saved_by_user: !!saved } : post
      )
    );
  };

  const renderItem = ({ item }) => {
    console.log("Rendering post with community:", item?.community_name, item?.community_id); // ADD DEBUG LOG
    
    return (
      <PostCard
        id={item?.post_id}
        userId={item?.user_id}
        communityId={item?.community_id}
        content={item?.content}
        image={item?.image}
        likeCount={item?.totalLikes || 0}
        liked_by_user={Boolean(item?.liked_by_user)}
        saved_by_user={Boolean(item?.saved_by_user ?? item?.saved_by)}
        username={item?.username}
        community={item?.community_name || item?.name} // ENSURE THIS LINE EXISTS
        profile_picture={item?.profile_picture}
        tags={item?.tags || []}
        onPressComments={() =>
          navigation.navigate("CommentsScreen", { postId: item?.post_id })
        }
        onLike={(newLikeCount, liked) =>
          handleUpdateLike(item?.post_id, newLikeCount, liked)
        }
        onSave={(saved) => handleUpdateSave(item?.post_id, saved)}
        onPressUser={() => {
          console.log("Navigating to UserProfile for userId:", item?.user_id);
          navigation.navigate("UserProfile", { userId: item?.user_id });
        }}
        onPressCommunity={() => {
          if (item?.community_id) {
            console.log("Navigating to community:", item?.community_id);
            navigation.navigate("Community", { communityId: item?.community_id });
          }
        }}
      />
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#000" style={{ marginTop: 30 }} />;
  }

  if (!posts.length) {
    return <Text style={styles.emptyText}>No posts to show.</Text>;
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item?.post_id?.toString() || Math.random().toString()}
      renderItem={renderItem}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.list}
    />
  );
};

const styles = StyleSheet.create({
  list: { paddingBottom: 20 },
  emptyText: { textAlign: "center", marginTop: 50, fontSize: 16, color: "#555" },
});

export default PostList;
