import { Alert, FlatList, StyleSheet, View } from "react-native";
import { useCallback, useContext, useEffect, useState } from "react";
import { tripsApi } from "../api/index.js";
import { getErrorMessage } from "../utils/error.util.js";
import TripCard from "../components/trip-card/TripCard.jsx";
import AppContext from "../contexts/AppContext.js";
import ButtonIcon from "../components/buttons/ButtonIcon.jsx";
import { useFocusEffect } from "@react-navigation/native";
import AuthContext from "../contexts/AuthContext.js";

export default function MyTripsScreen({ navigation }) {
    const { theme } = useContext(AppContext);
    const { user } = useContext(AuthContext);
    const [refreshing, setRefreshing] = useState(false);
    const [trips, setTrips] = useState([]);

    useEffect(() => {
        if (!user || !user.sub) {
            return
        }

        refreshHandler();
    }, [user])

    useFocusEffect(
        useCallback(() => {
            refreshHandler();
        }, [])
    );

    async function refreshHandler() {
        setRefreshing(true);

        try {
            const tripsData = await tripsApi.getAll(user.sub);

            setTrips(tripsData);
        } catch (error) {
            Alert.alert(getErrorMessage(error));
        } finally {
            setRefreshing(false);
        };
    };

    return (
        <>
            <FlatList
                data={trips}
                renderItem={({ item }) => <TripCard destination={item} goTo="MyTripsDetails"/>}
                keyExtractor={(item) => String(item.id)}
                numColumns={2}
                columnWrapperStyle={styles.row}
                style={[styles.list, { backgroundColor: theme.colors.background }]}
                contentContainerStyle={styles.container}
                refreshing={refreshing}
                onRefresh={refreshHandler}
            />
            <View style={styles.buttonWrapper}>
                <ButtonIcon
                    icon="plus"
                    size={70}
                    color={theme.colors.accentTransperant}
                    mode="contained"
                    onPress={() => navigation.navigate("ManageTrip")}
                    style={{ opacity: 0.7 }}
                />
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    list: {
        flex: 1
    },
    container: {
        padding: 24,
        gap: 10
    },
    row: {
        justifyContent: "center",
        gap: 10
    },
    buttonWrapper: {
        position: "absolute",
        right: 24,
        bottom: 24
    }
})