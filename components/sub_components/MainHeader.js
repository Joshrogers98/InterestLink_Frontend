import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useFonts } from 'expo-font';
import { useNavigation } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../services/firebase/useAuth';

const Stack = createStackNavigator();

const HeaderStyle = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#fff',
    },
    logo: {
        color: '#000',
        fontSize: 28,
        fontFamily: 'le-murmure',
    },
    logoContainer: {
        padding: 8,
    },
    iconContainer: {
        padding: 10,
        marginTop: 5,
    },
});

export default function MainHeader() {
    const [fontsLoaded] = useFonts({
        'le-murmure': require('../../assets/fonts/le-murmure.ttf'),
    });

    const navigation = useNavigation();
    const { signOut } = useAuth();

    if (!fontsLoaded) {
        return null;
    }

    const handleChatPress = () => {
        navigation.navigate('Messages', { screen: 'DirectMessages' });
    };

    const handleLogoPress = () => {
        Alert.alert(
            "Sign Out",
            "Are you sure you want to sign out?",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Yes, Sign Out",
                    onPress: async () => {
                        try {
                            await signOut();
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'Login' }],
                            });
                        } catch (err) {
                            console.error("Sign out failed:", err);
                        }
                    },
                    style: "destructive"
                }
            ],
            { cancelable: true }
        );
    };

    return (
        <SafeAreaView style={HeaderStyle.container}>
            <View style={HeaderStyle.header}>
                <TouchableOpacity onPress={handleLogoPress} style={HeaderStyle.logoContainer}>
                    <Text style={HeaderStyle.logo}>InterestLink</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={handleChatPress}
                    style={HeaderStyle.iconContainer}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons
                        name="chatbubble-outline"
                        size={28}
                        style={HeaderStyle.icon}
                        color="gray"
                    />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
