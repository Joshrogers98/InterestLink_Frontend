import React from "react";
import { View } from "react-native";
import { useAuth } from "../../services/firebase/useAuth";
import { useIsFocused } from "@react-navigation/native";
import PostList from "../sub_components/PostList";

const HomeScreen = () => {
  const { user } = useAuth();
  const isFocused = useIsFocused();
  const userId = user?.uid || null;

  return (
    <View style={{ flex: 1, backgroundColor: "#f0f0f0" }}>
      <PostList
        key={isFocused ? `home-${Date.now()}` : 'home'}
        route={{ 
          params: { 
            data: { 
              id: userId, 
              authUserId: userId,
              feed: "following" 
            } 
          } 
        }}
        order="desc"
      />
    </View>
  );
};

export default HomeScreen;
