import { StyleSheet, View, Text, Keyboard, Alert, RefreshControl } from "react-native";
import { useCallback, useContext, useEffect, useState } from "react";
import { FlatList } from "react-native-gesture-handler";
import SwipeablePlaceCard from "../components/SwipablePlace/SwipeablePlaceCard.jsx";
import AppContext from "../contexts/AppContext.js";
import SearchInput from "../components/search-input/SearchInput.jsx";
import colors from "../theme/colors.js";
import { tripsApi } from "../api/index.js";
import { getErrorMessage } from "../utils/error.util.js";
import { useFocusEffect } from "@react-navigation/native";

export default function PublicTripsScreen({ navigation }) {
    const { addToWishlist } = useContext(AppContext);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearch, setIsSearch] = useState(false);
    const [sharedPlaces, setSharedPlaces] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    function navigateToDetailsHandler(id) {
        navigation.navigate("TopDestinationDetails", { placeId: id, isSharedPlace: true });
    };

    function hiddenPressHandler(item) {
        addToWishlist(item);
    };

    function onChangeSearchHandler(query) {
        setSearchQuery(query);

        if (!query.trim()) {
            setIsSearch(false);
        };
    };

    useEffect(() => {
        refreshHandler();
    }, []);

    useFocusEffect(
        useCallback(() => {
            refreshHandler();
        }, [])
    );

    async function submitSearchHandler(query) {

        if (!query.trim()) {
            return;
        };

        try {
            const result = await tripsApi.getBySearchQuery(query);
            setSharedPlaces(result);
            setIsSearch(true);
        } catch (error) {
            Alert.alert(getErrorMessage(error));
        };
    };

    async function refreshHandler() {
        setRefreshing(true);
        try {
            const sharedPlacesData = await tripsApi.getPublic();
            setSharedPlaces(sharedPlacesData);
        } catch (error) {
            Alert.alert(getErrorMessage(error));
        } finally {
            setRefreshing(false);
        }
    };

    return (
        <>

            <SearchInput
                value={searchQuery}
                onChangeText={onChangeSearchHandler}
                placeholder="Search by Name and Location..."
                onSubmitEditing={submitSearchHandler}
                onSetIsSearch={setIsSearch}
            />

            {searchQuery.trim() && isSearch &&
                <View>
                    <Text>Result for {searchQuery}</Text>
                </View>
            }

            <FlatList
                data={sharedPlaces}
                renderItem={({ item }) => <SwipeablePlaceCard
                    place={item}
                    pressHandler={navigateToDetailsHandler}
                    onHiddenButtonPress={hiddenPressHandler}
                    icon="heart-circle"
                    hiddenMenuStyle={{ backgroundColor: "#0B4F6C" }}
                    iconLabel="Add to"
                />}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.containerSecondary}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler}/>}
            />
        </>
    );
};

const styles = StyleSheet.create({
    containerSecondary: {
        paddingHorizontal: 20,
        alignSelf: "stretch",
        paddingBottom: 10
    },
    searchCtr: {
        width: "90%",
        alignSelf: "center",
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 10,
        marginTop: 10
    },
    search: {
        flex: 8,
        backgroundColor: colors.surface,
        padding: 10,
        borderRadius: 10,
        borderStyle: "solid",
        borderWidth: 0.5,
        borderColor: colors.textSecondary,
        fontSize: 10
    },
    searchBtn: {
        flex: 1,
        backgroundColor: colors.transperant,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 10,
        borderStyle: "solid",
        borderWidth: 0.5,
        borderColor: colors.surface,
        padding: 7
    },
    pressed: {
        backgroundColor: colors.backgroundDarck,
        transform: [{ scale: 1.10 }]
    },
    searchBtnText: {
        fontSize: 10
    },
    addCitie: {
        alignItems: "center",
        marginTop: 10
    }
})