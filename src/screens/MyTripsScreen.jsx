import { Alert, FlatList, StyleSheet, View, Text, useWindowDimensions } from "react-native";
import { useCallback, useContext, useEffect, useState } from "react";
import { Keyboard } from "react-native";
import { tripsApi } from "../api/index.js";
import { getErrorMessage } from "../utils/error.util.js";
import TripCard from "../components/trip-card/TripCard.jsx";
import AppContext from "../contexts/AppContext.js";
import ButtonIcon from "../components/buttons/ButtonIcon.jsx";
import { useFocusEffect } from "@react-navigation/native";
import AuthContext from "../contexts/AuthContext.js";
import SearchInput from "../components/search-input/SearchInput.jsx";

export default function MyTripsScreen({ navigation }) {
    const { width: screenWidth } = useWindowDimensions();
    const { theme } = useContext(AppContext);
    const { user } = useContext(AuthContext);
    const [refreshing, setRefreshing] = useState(false);
    const [trips, setTrips] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearch, setIsSearch] = useState(false);

    const horizontalScreenPadding = 20;
    const listHorizontalPadding = 24;
    const columnGap = 10;
    const cardWidth = Math.floor((screenWidth - horizontalScreenPadding - listHorizontalPadding - columnGap) / 2);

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

    function onChangeSearchHandler(query) {
        setSearchQuery(query);

        if (!query.trim()) {
            setIsSearch(false);
        };
    };

    async function submitSearchHandler(query) {

        if (!query.trim()) {
            return;
        };

        try {
            const result = await tripsApi.getBySearchQueryMyTrips(query, user.sub);
            setTrips(result);
            setIsSearch(true);
        } catch (error) {
            Alert.alert(getErrorMessage(error));
        };
    };

    return (
        <View style={styles.container}>
            <SearchInput
                value={searchQuery}
                onChangeText={onChangeSearchHandler}
                placeholder="Search by Name and Location..."
                onSubmitEditing={submitSearchHandler}
                onSetIsSearch={setIsSearch}
                onRefreshHandler={refreshHandler}
            />

            {searchQuery.trim() && isSearch &&
                <View>
                    <Text style={[styles.searchText, { color: theme.colors.textPrimary }]}>Results for <Text style={[styles.searchTextResult, { color: theme.colors.accent }]}>"{searchQuery}"</Text></Text>
                </View>
            }

            {trips.length === 0 && !isSearch && (
                <View style={styles.tripsEmptyCtr}>
                    <Text style={{ color: theme.colors.primary }}>No trips available</Text>
                </View>
            )}

            <FlatList
                data={trips}
                renderItem={({ item }) => <TripCard destination={item} goTo="MyTripsDetails" cardWidth={cardWidth} />}
                keyExtractor={(item) => String(item.id)}
                numColumns={2}
                columnWrapperStyle={styles.row}
                style={[styles.list, { backgroundColor: theme.colors.background }]}
                contentContainerStyle={styles.containerSecondary}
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
    },
    list: {
        flex: 1
    },
    containerSecondary: {
        padding: 12,
        gap: 10
    },
    row: {
        justifyContent: "space-between",
        gap: 10
    },
    buttonWrapper: {
        position: "absolute",
        right: 24,
        bottom: 24
    },
    tripsEmptyCtr: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 20
    },
    searchText: {
        fontSize: 12
    },
     searchTextResult: {
        fontWeight: "bold"
    }
})