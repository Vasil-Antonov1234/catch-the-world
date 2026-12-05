import { useCallback, useContext, useEffect, useState } from "react";
import colors from "../theme/colors.js";
import { StyleSheet, View, TextInput, Pressable, ScrollView, Text, Keyboard, Alert, RefreshControl } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import JourneyCard from "../components/journey-card/JourneyCard.jsx";
import CityDetailsScreen from "./CityDetailsScreen.jsx";
import ButtonIcon from "../components/buttons/ButtonIcon.jsx";
import CreatePlace from "../components/create-place/CreatePlace.jsx";
import { destinationsApi } from "../api/index.js";
import SwipeablePlaceCard from "../components/SwipablePlace/SwipeablePlaceCard.jsx";
import AppContext from "../contexts/AppContext.js";
import SearchInput from "../components/search-input/SearchInput.jsx";
import { getErrorMessage } from "../utils/error.util.js";
import { useFocusEffect } from "@react-navigation/native";

export default function CitiesCatalogScreen({ route, navigation }) {
    const [showModal, setShowModal] = useState(false);
    const [cities, setCities] = useState([]);
    const { addToWishlist } = useContext(AppContext);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearch, setIsSearch] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const continentId = route.params.continentId;

    useEffect(() => {

        navigation.setOptions({
            title: route.params.continentName
        });

        refreshHandler();

    }, [navigation, route.params.continentName, continentId]);

    useFocusEffect(
        useCallback(() => {
            refreshHandler();
        }, [])
    );

    async function refreshHandler() {
        setRefreshing(true);

        try {
            const citiesData = await destinationsApi.getByContinentId(continentId);

            setCities(citiesData);
        } catch (error) {
            Alert.alert(getErrorMessage(error));
        } finally {
            setRefreshing(false);
        };
    };

    function navigateToDetailsHandler(id) {
        navigation.navigate("TopDestinationDetails", { placeId: id });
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

    async function submitSearchHandler(query) {

        if (!query.trim()) {
            return;
        };

        try {
            const result = await destinationsApi.getBySearchQuery(query);
            setCities(result);
            setIsSearch(true);

        } catch (error) {
            Alert.alert(getErrorMessage(error));
        };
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
                data={cities}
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
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
            />
        </>
    );
}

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