import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { getComments, createComment, getUser } from "../../services/api";
import { useAuth } from "../../services/firebase/useAuth";
import CommentCard from "../sub_components/CommentCard";

export default function Comments({ route, navigation }) {
  const { postId } = route.params || {};
  const { user } = useAuth();
  const userId = user?.uid || null;

  // ---------------- Hooks ----------------
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  // ---------------- Fetch User Profile ----------------
  const fetchUserProfile = async () => {
    if (!userId) return;
    try {
      const profile = await getUser({ user_id: userId });
      setUserProfile(profile);
    } catch (err) {
      console.error("Failed to fetch user profile:", err);
    }
  };

  // ---------------- Fetch Comments ----------------
  const fetchComments = async () => {
    if (!postId) return;
    try {
      setLoading(true);
      const data = await getComments({ post_id: postId });
      const commentsArray = Array.isArray(data) ? data : [];
      setComments(commentsArray);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
      setComments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
    fetchComments();
  }, [postId, userId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchComments();
  };

  // ---------------- Add Comment ----------------
  const handleAddComment = async () => {
    if (!newComment.trim() || !userId) return;
    try {
      setPosting(true);
      await createComment({
        post_id: postId,
        user_id: userId,
        content: newComment.trim(),
        username: userProfile?.username || "Anonymous",
        profile_picture: userProfile?.profile_picture || null,
      });
      setNewComment("");
      fetchComments(); // Refresh the comments list
    } catch (error) {
      console.error("Failed to add comment:", error);
    } finally {
      setPosting(false);
    }
  };

  // ---------------- Handle User Press ----------------
  const handlePressUser = (commentUserId) => {
    if (commentUserId && navigation) {
      navigation.navigate("Profile", { userId: commentUserId });
    }
  };

  // ---------------- Render ----------------
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Comments</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Comments</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Comments List */}
        {comments.length > 0 ? (
          <FlatList
            data={comments}
            keyExtractor={(item, index) =>
              item.comment_id?.toString() || index.toString()
            }
            renderItem={({ item }) => (
              <CommentCard
                username={item.username || item.display_name || "Anonymous"}
                profile_picture={item.profile_picture}
                content={item.content}
                created_at={item.created_at}
                onPressUser={() => handlePressUser(item.user_id)}
              />
            )}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.list}
          />
        ) : (
          <View style={styles.center}>
            <Text style={styles.emptyText}>
              No comments yet. Be the first to comment!
            </Text>
          </View>
        )}

        {/* Input for new comment */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Add a comment..."
            value={newComment}
            onChangeText={setNewComment}
            multiline
            maxLength={500}
            editable={!posting}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!newComment.trim() || posting) && styles.sendButtonDisabled,
            ]}
            onPress={handleAddComment}
            disabled={!newComment.trim() || posting}
          >
            {posting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  list: {
    flexGrow: 1,
    paddingBottom: 10,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#888",
    fontStyle: "italic",
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    backgroundColor: "#fff",
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: "#007AFF",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: "#ccc",
  },
});
