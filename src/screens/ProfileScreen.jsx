import { View, Text, Image, Pressable, ActivityIndicator, Alert, StyleSheet, Switch, ScrollView, RefreshControl } from "react-native";
import { getErrorMessage } from "../utils/error.util.js";
// import ButtonSecondaty from "../components/buttons/ButtonSecondary.jsx";
// import ButtonPrimary from "../components/buttons/ButtonPrimary.jsx";
import { useCallback, useContext, useEffect, useState } from "react";
import AuthContext from "../contexts/AuthContext.js";
import AppContext from "../contexts/AppContext.js";
import StatCard from "../components/stat-card/StatCard.jsx";
import ButtonCustom from "../components/buttons/ButtonCustom.jsx";
import { Ionicons } from "@expo/vector-icons";
import { tripsApi } from "../api/index.js";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/api.js";

export default function ProfileScreen({ navigation }) {
    const { onLogout, user } = useContext(AuthContext);
    const { isDarkTheme, toggleTheme, theme } = useContext(AppContext);
    const [myTrips, setMyTrips] = useState([]);
    const [myPublicTrips, setMyPublicTrips] = useState([]);
    const [visited, setVisited] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        refreshHandler();
    }, [])

    useFocusEffect(
        useCallback(() => {
            refreshHandler();
        }, [])
    );

    async function refreshHandler() {
        setRefreshing(true);

        try {
            const myTripsData = await tripsApi.getAll(user.sub);
            const myPublicTripsData = await tripsApi.getMyPublic(user.sub);
            const visitedData = await tripsApi.getVisited(user.sub);

            setMyTrips(myTripsData);
            setMyPublicTrips(myPublicTripsData);
            setVisited(visitedData);
        } catch (error) {
            Alert.alert(getErrorMessage(error));
        } finally {
            setRefreshing(false);
        };
    };

    const loading = false;
    const stats = { trips: 0, visitedCountries: 0, visitedContinents: 0 };

    function onEditProfile() {
        navigation.navigate("EditProfile");
    };

    function getInitials(fullName) {
        if (!fullName.trim()) {
            return;
        };

        const fullNameSplited = fullName.split(" ");
        const firstLetter = fullNameSplited[0].split("")[0].toUpperCase();
        const secondLetter = fullNameSplited.length > 1 ? fullNameSplited[1].split("")[0].toUpperCase() : "";
        const result = `${firstLetter}${secondLetter ? secondLetter : ""}`

        return result;
    };

    async function deleteAccountHandler(userId) {
        Alert.alert("Delete account", "This permanently deletes your account and all your trips. This cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete", style: "destructive", onPress: async () => {
                        try {
                            await api.post("/rpc/delete_my_account", {});
                            await onLogout("Delete Account");
                        } catch (error) {
                            Alert.alert("Could not delete the account. Please try again.")
                        }
                    }
                }
            ])
    }

    return (
        <ScrollView
            contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
        >
            <View style={[styles.header, { backgroundColor: theme.colors.backgroundDarck }]}>
                <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: theme.colors.accent }, { borderColor: theme.colors.textOnPrimary }]}>
                    <Text style={[styles.avatarInitials, { color: theme.colors.textOnPrimary }]}>{getInitials(user.display_name)}</Text>
                </View>
                <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{user.display_name}</Text>
                <Text style={[styles.email, { color: theme.colors.textOnSecondary }]}>{user.email}</Text>
            </View>

            <View style={styles.statsRow}>
                {loading ? (
                    <View style={[styles.statsLoading, { backgroundColor: theme.colors.surface }]}>
                        <ActivityIndicator size="small" color={theme.colors.accent} />
                    </View>
                ) : (
                    <>
                        <StatCard value={myTrips.length} label1="Trips" label2="Counter" />
                        <StatCard value={myPublicTrips.length} label1="Shared" label2="Places" />
                        <StatCard value={visited.length} label1="Visited" label2="Countries" />
                    </>
                )}
            </View>

            <View style={styles.actions}>
                <ButtonCustom
                    text="My trips"
                    background={[styles.filledButton, { backgroundColor: theme.colors.primary }]}
                    textColor={[styles.filledButtonText, { color: theme.colors.textOnPrimary }]}
                    onPress={() => navigation.navigate("MyTrips")}
                    icon="airplane"
                    iconColor={theme.colors.textOnPrimary}
                    iconSize={30}
                />
                <View style={styles.manageThemeWrapper}>
                    <View style={[styles.manageThemeCtr, { backgroundColor: theme.colors.surface, shadowColor: theme.colors.shadowColor }]}>
                        <Text style={[styles.themeLabel, { color: theme.colors.backgroundDarck }]}>Change theme</Text>
                        <View style={styles.manageThemeActionsCtr}>
                            <View style={[styles.themeIconCtr, { backgroundColor: theme.colors.textSecondary }]}>
                                <Ionicons name={isDarkTheme ? "sunny" : "moon"} size={34} color={theme.colors.textOnPrimary} />
                            </View>
                            <Switch
                                value={isDarkTheme}
                                onValueChange={toggleTheme}
                            />
                        </View>
                    </View>
                </View>
                <View style={styles.buttonsCtr}>
                    <ButtonCustom
                        text="Edit profile"
                        background={[styles.filledButton, { backgroundColor: theme.colors.accent }]}
                        textColor={[styles.filledButtonText, { color: theme.colors.textOnPrimary }]}
                        onPress={onEditProfile}
                        icon="human-edit"
                        iconColor={theme.colors.textOnPrimary}
                        iconSize={20}
                    />

                    <View>
                        <ButtonCustom
                            text="Log out"
                            background={[styles.outlineButton, { borderColor: theme.colors.primary }]}
                            textColor={[styles.outlineButtonText, { color: theme.colors.primary }]}
                            onPress={onLogout}
                            icon="logout"
                            iconColor={theme.colors.primary}
                            iconSize={20}
                        />
                    </View>
                </View>
                {/* <View style={[styles.dangerZone, { borderColor: theme.colors.error }]}>
                    <Text style={[styles.dangerZoneText, { color: theme.colors.textPrimary }]}>Danger zone</Text>
                    <ButtonCustom
                        text="Delete account"
                        background={[styles.filledButton, { backgroundColor: theme.colors.error }]}
                        textColor={[styles.filledButtonText, { color: "#FFF" }]}
                        icon="alert-octagon"
                        iconColor="#FFF"
                        iconSize={30}
                        onPress={deleteAccountHandler}
                    />
                </View> */}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 10,
        flexGrow: 1,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        paddingTop: 30,
        paddingBottom: 48,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25
    },
    avatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
        borderWidth: 3,
    },
    avatarPlaceholder: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitials: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    name: {
        marginTop: 12,
        fontSize: 22,
        fontWeight: 'bold',
    },
    email: {
        marginTop: 4,
        fontSize: 14,
        opacity: 0.8,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: -28,
        marginHorizontal: 16,
        minHeight: 76,
    },
    statsLoading: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    actions: {
        marginTop: 32,
        marginHorizontal: 16,
        gap: 12,
    },
    filledButton: {
        paddingVertical: 14,
        paddingHorizontal: 24
    },
    filledButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    outlineButton: {
        borderWidth: 2,
        paddingVertical: 14,
        paddingHorizontal: 24
    },
    outlineButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    link: {
        textAlign: "center",
        fontSize: 10
    },
    buttonsCtr: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 20
    },
    themeIconCtr: {
        width: 50,
        height: 50,
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center"
    },
    manageThemeActionsCtr: {
        flexDirection: "row",
        justifyContent: "flex-end",
        padding: 10,
        gap: 20
    },
    themeLabel: {
        fontSize: 8,
        textTransform: "uppercase",
        paddingHorizontal: 10
    },
    manageThemeWrapper: {
        alignItems: "center"
    },
    manageThemeCtr: {
        alignItems: "center",
        marginTop: 10,
        paddingVertical: 5,
        width: "40%",
        paddingHorizontal: 10,
        borderRadius: 12,
        elevation: 4,
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 }
    },
    dangerZone: {
        paddingHorizontal: 30,
        paddingVertical: 15,
        marginTop: 20,
        borderWidth: 0.5,
        borderRadius: 10
    },
    dangerZoneText: {
        textAlign: "center",
        marginBottom: 10,
        fontSize: 12
    }
})