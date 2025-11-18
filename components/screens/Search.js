import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

import { getSearchUser, getSearchCommunity } from "../../services/api";
import ProfileList from "../sub_components/ProfileList";
import CommunityList from "../sub_components/CommunityList";

export default function Search({ navigation }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchType, setSearchType] = useState("users"); // default to users

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length > 2) {
        handleSearch();
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, searchType]);

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      let data;
      if (searchType === "users") {
        data = await getSearchUser({ query: searchQuery });
      } else if (searchType === "communities") {
        data = await getSearchCommunity({ search: searchQuery });
      }

      setResults(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Search users or communities..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoFocus
      />

      {/* Toggle between users and communities */}
      <View style={styles.toggleContainer}>
        {["users", "communities"].map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.toggleButton, searchType === type && styles.activeToggle]}
            onPress={() => setSearchType(type)}
          >
            <Text style={styles.toggleText}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator style={styles.loader} />
      ) : results.length > 0 ? (
        searchType === "users" ? (
          <ProfileList profiles={results} />
        ) : (
          <CommunityList communities={results} />
        )
      ) : (
        <Text style={styles.noResults}>
          {searchQuery ? "No results found" : "Start typing to search"}
        </Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 25,
    paddingHorizontal: 20,
    marginBottom: 15,
    fontSize: 16,
  },
  toggleContainer: {
    flexDirection: "row",
    marginBottom: 20,
    justifyContent: "space-around",
  },
  toggleButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  activeToggle: {
    backgroundColor: "tomato",
  },
  toggleText: {
    color: "#333",
  },
  loader: {
    marginTop: 30,
  },
  noResults: {
    textAlign: "center",
    marginTop: 50,
    color: "#888",
  },
});
