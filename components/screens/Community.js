import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { getCommunity } from '../../services/api';
import CommunityPage from './CommunityPage';

const Community = ({ route, navigation }) => {
  const communityId = route?.params?.communityId;
  const [community, setCommunity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCommunity = async () => {
      if (!communityId) return;
      try {
        console.log('Fetching community:', communityId);
        const data = await getCommunity({ community_id: communityId });
        console.log('Community data:', data);
        setCommunity(data);
      } catch (err) {
        console.error('Failed to fetch community:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunity();
  }, [communityId]);

  if (loading) {
    return <ActivityIndicator size="large" style={styles.loader} />;
  }

  if (!community) {
    return null;
  }

  return <CommunityPage route={{ params: { community } }} navigation={navigation} />;
};

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default Community;