import * as React from 'react';
import { View, ScrollView, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from "../../services/firebase/useAuth";
import { fetchWithParams, getImageUrl } from '../../services/api'; // ADD getImageUrl here

// Sub Components
import CommunityList from '../sub_components/CommunityList';
import RecommendedCommunityCard from '../sub_components/RecommendedCommunityCard.js';

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
  },
  recommendedContainer: {
    width: '100%',
    marginBottom: 20,
  },
  recommendedScroll: {
    flexDirection: 'row',
    paddingLeft: 5,
    marginBottom: 10,
  },
  cardWrapper: {
    width: 300,
    height: 120,
    marginRight: 15,
    marginBottom: 15,
  },
  communityListContainer: {
    flex: 1,
    width: '100%'
  },
});

export default function Communities({ navigation }) {
  const { user } = useAuth();
  const isFocused = useIsFocused();
  const [recommendedCommunities, setRecommendedCommunities] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (user?.uid && isFocused) {
      fetchRecommendedCommunities();
    }
  }, [user, isFocused]);

  const fetchRecommendedCommunities = async () => {
    setLoading(true);
    try {
      const data = await fetchWithParams('getRecommendedCommunities', { user_id: user.uid });
      console.log('Recommended communities data:', data); // Debug log
      
      // Log each community's image
      data.forEach(community => {
        console.log('Community:', community.name);
        console.log('Image path from DB:', community.image);
        console.log('Full image URL:', getImageUrl(community.image));
      });
      
      setRecommendedCommunities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch recommended communities:', err);
      setRecommendedCommunities([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.pageContainer}>
      {/* Header with Create Button */}
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Communities</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateCommunity')}
        >
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>

      {/* Recommended Communities */}
      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
      ) : recommendedCommunities.length > 0 ? (
        <View style={styles.recommendedContainer}>
          <Text style={styles.sectionTitle}>Recommended Communities</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recommendedScroll}
            removeClippedSubviews={true}
          >
            {recommendedCommunities.map((community) => (
              <RecommendedCommunityCard 
                key={community.community_id} 
                name={community.name} 
                icon={getImageUrl(community.image) || `https://picsum.photos/100?random=${community.community_id}`} 
                onPress={() => navigation.navigate('Community', { 
                  communityId: community.community_id,
                  authUserId: user?.uid
                })}
                activeOpacity={.7}
                style={styles.cardWrapper}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Communities You're Following */}
      <Text style={styles.sectionTitle}>Communities You're Following</Text>
      <View style={styles.communityListContainer}>
        <CommunityList 
          key={isFocused ? `community-list-${Date.now()}` : 'community-list'}
          userId={user?.uid}
          navigation={navigation} 
        />
      </View>
    </View>
  );
}
