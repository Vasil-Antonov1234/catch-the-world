import { createStackNavigator } from "@react-navigation/stack";
import ProfileScreen from "../screens/ProfileScreen.jsx";
import MyTripsScreen from "../screens/MyTripsScreen.jsx";
import ManageTripScreen from "../screens/ManageTripScreen.jsx";
import colors from "../theme/colors.js";
import { View, Text, StyleSheet } from "react-native";
import { useContext } from "react";
import AppContext from "../contexts/AppContext.js";
import MyTripsDelailsScreen from "../screens/MyTripsDelailsScreen.jsx";
import EditProfileScreen from "../screens/EditProfileScreen.jsx";

const Stack = createStackNavigator();

export default function ProfileNavigator() {
    const { theme } = useContext(AppContext);

    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    headerTitle: () =>
                        <View style={[styles.logoCtr, { backgroundColor: theme.colors.primary }]}>
                            <Text style={[styles.logoL, { color: theme.colors.textOnPrimary }]}>Catch <Text style={[styles.logoM, { color: theme.colors.textOnPrimary }]}>the </Text><Text style={[styles.loroR, { color: theme.colors.logo }]}>World</Text></Text>
                        </View>,
                    headerTitleAlign: "center",
                    headerStyle: {
                        backgroundColor: theme.colors.LightBlue,
                        borderBottomLeftRadius: 20,
                        borderBottomRightRadius: 20
                    }
                }}
            />

            <Stack.Screen
                name="MyTrips"
                component={MyTripsScreen}
                options={{
                    headerStyle: {
                        backgroundColor: theme.colors.LightBlue,
                        borderBottomLeftRadius: 20,
                        borderBottomRightRadius: 20
                    }
                }}
            />

            <Stack.Screen
                name="ManageTrip"
                component={ManageTripScreen}
                options={{
                    headerStyle: {
                        backgroundColor: theme.colors.LightBlue,
                        borderBottomLeftRadius: 20,
                        borderBottomRightRadius: 20
                    }
                }}
            />

            <Stack.Screen
                name="MyTripsDetails"
                component={MyTripsDelailsScreen}
                options={{
                    headerShown: false
                }}
            />

            <Stack.Screen 
                name="EditProfile"
                component={EditProfileScreen}
                options={{
                    headerStyle: {
                        backgroundColor: theme.colors.LightBlue,
                        borderBottomLeftRadius: 20,
                        borderBottomRightRadius: 20
                    }
                }}
            />
        </Stack.Navigator>
    );
};

const styles = StyleSheet.create({
    logoCtr: {
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: 40,
        backgroundColor: colors.primary,
        paddingHorizontal: 14,
        borderRadius: 40,
        alignSelf: "center"
    },
    logoL: {
        fontSize: 20,
        fontWeight: '900',
        color: colors.textOnPrimary,
    },
    loroR: {
        fontSize: 20,
        fontWeight: '900',
        color: colors.accent
    },
    logoM: {
        fontSize: 16,
        color: colors.textOnPrimary,
        fontWeight: "300"
    }
})