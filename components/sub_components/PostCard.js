import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Share,
} from "react-native";
import { postLikePost, postSavePost } from "../../services/api";
import { useAuth } from "../../services/firebase/useAuth";
import { useNavigation } from "@react-navigation/native";

import likeFilled from "../../assets/images/like-filled.png";
import likeOutline from "../../assets/images/like.png";
import saveFilled from "../../assets/images/saved.png";
import saveOutline from "../../assets/images/save.png";
import commentIcon from "../../assets/images/comment.png";
import shareIcon from "../../assets/images/share.png";
import defaultPfp from "../../assets/images/default_pfp.jpg";

const PostCard = ({
  id,
  userId, // ADD: post author's user_id
  communityId, // ADD: community_id for navigation
  content,
  image,
  likeCount,
  liked_by_user = false,
  saved_by_user = false,
  username,
  community,
  profile_picture,
  tags,
  onLike,
  onSave,
  onPressUser, // ADD: handler for clicking username/profile pic
  onPressCommunity, // ADD: handler for clicking community name
  ...props
}) => {
  const { user } = useAuth();
  const userId_auth = user?.uid || null;
  const navigation = useNavigation();

  const [likes, setLikes] = useState(likeCount);
  const [liked, setLiked] = useState(liked_by_user);
  const [saved, setSaved] = useState(saved_by_user);

  useEffect(() => {
    setLikes(likeCount);
    setLiked(liked_by_user);
    setSaved(saved_by_user);
  }, [likeCount, liked_by_user, saved_by_user]);

  const likeIcon = liked ? likeFilled : likeOutline;

  const handleLike = async () => {
    try {
      const newLiked = !liked;
      setLiked(newLiked);
      setLikes((prev) => (newLiked ? prev + 1 : prev - 1));

      const res = await postLikePost({ user_id: userId_auth, post_id: id, like: newLiked });

      if (res?.totalLikes !== undefined) {
        setLikes(res.totalLikes);
        setLiked(res.liked_by_user);
        if (onLike) onLike(res.totalLikes, res.liked_by_user);
      }
    } catch (error) {
      console.error("Like error:", error);
      setLiked(liked);
      setLikes(likeCount);
    }
  };

  const handleSave = async () => {
    try {
      const newSaved = !saved;
      await postSavePost({ user_id: userId_auth, post_id: id, save: newSaved });
      setSaved(newSaved);
      if (onSave) onSave(newSaved);
    } catch (error) {
      console.log("Save error:", error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this post from ${username} in ${community}: "${content}"`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleComment = () => {
    navigation.navigate("CommentsScreen", { postId: id });
  };

  return (
    <View style={styles.postContainer}>
      {/* Community name - make it tappable if communityId exists */}
      {community && (
        <TouchableOpacity 
          onPress={onPressCommunity} 
          disabled={!communityId}
          activeOpacity={0.7}
        >
          <Text style={[styles.community, communityId && styles.communityClickable]}>
            {community}
          </Text>
        </TouchableOpacity>
      )}

      {/* User info - make it tappable */}
      <TouchableOpacity 
        style={styles.userInfo} 
        onPress={onPressUser}
        activeOpacity={0.7}
      >
        <Image
          source={
            profile_picture ? { uri: profile_picture } : defaultPfp
          }
          style={styles.profilePic}
        />
        <Text style={styles.username}>{username}</Text>
      </TouchableOpacity>

      <View style={styles.contentContainer}>
        {image && (
          <Image
            source={{ uri: image }}
            style={styles.postImage}
            resizeMode="cover"
          />
        )}
        <Text style={[styles.content, image && styles.contentWithImage]}>
          {content}
        </Text>
      </View>

      {tags?.length > 0 && (
        <FlatList
          data={tags}
          horizontal
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => <Text style={styles.tag}>#{item}</Text>}
          contentContainerStyle={styles.tagsContainer}
        />
      )}

      <View style={styles.actions}>
        <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
          <Image source={likeIcon} style={styles.icon} />
          <Text style={styles.likeCount}>{likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleComment} style={styles.actionButton}>
          <Image source={commentIcon} style={styles.icon} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
          <Image source={shareIcon} style={styles.icon} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSave} style={styles.actionButton}>
          <Image source={saved ? saveFilled : saveOutline} style={styles.icon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  postContainer: {
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  community: { 
    fontSize: 14, 
    fontWeight: "bold", 
    color: "#555", 
    marginBottom: 2 
  },
  communityClickable: {
    color: "#007AFF", // Blue to indicate it's tappable
  },
  userInfo: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginTop: 4, 
    marginBottom: 6 
  },
  profilePic: { width: 30, height: 30, borderRadius: 15, marginRight: 8 },
  username: { fontWeight: "bold", fontSize: 16 },
  contentContainer: {
    marginBottom: 10,
  },
  content: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  contentWithImage: {
    fontSize: 16,
    marginTop: 10,
  },
  postImage: {
    width: '100%',
    height: 250,
    borderRadius: 10,
    marginBottom: 10,
  },
  tagsContainer: { flexDirection: "row", marginTop: 8 },
  tag: { 
    backgroundColor: "#eee", 
    color: "#333", 
    paddingVertical: 4, 
    paddingHorizontal: 8, 
    borderRadius: 12, 
    marginRight: 6, 
    fontSize: 12 
  },
  actions: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  actionButton: { flexDirection: "row", alignItems: "center", marginRight: 15 },
  icon: { width: 24, height: 24 },
  likeCount: { marginLeft: 5, fontSize: 14 },
});

export default PostCard;
