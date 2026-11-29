import { useContext, useEffect, useState } from "react";
import colors from "../theme/colors.js";
import { StyleSheet, View, TextInput, Pressable, ScrollView, Text, Keyboard, Alert } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import JourneyCard from "../components/journey-card/JourneyCard.jsx";
import CityDetailsScreen from "./CityDetailsScreen.jsx";
import ButtonIcon from "../components/buttons/ButtonIcon.jsx";
import CreatePlace from "../components/create-place/CreatePlace.jsx";
import { destinationsApi } from "../api/index.js";
import SwipeablePlaceCard from "../components/SwipablePlace/SwipeablePlaceCard.jsx";
import AppContext from "../contexts/AppContext.js";
import SearchInput from "../components/search-input/SearchInput.jsx";

export default function CitiesCatalogScreen({ route, navigation }) {
    const [showModal, setShowModal] = useState(false);
    const [cities, setCities] = useState([]);
    const { addToWishlist } = useContext(AppContext);
    const [searchQuery, setSearchQuery] = useState("");

    const continentId = route.params.continentId;

    useEffect(() => {

        navigation.setOptions({
            title: route.params.continentName
        });

        (async () => {
            try {
                const citiesData = await destinationsApi.getByContinentId(continentId);

                setCities(citiesData);
            } catch (error) {
                Alert.alert(error.message);
            };
        })();

    }, [navigation, route.params.continentName, continentId]);

    function navigateToDetailsHandler(id) {
        navigation.navigate("TopDestinationDetails", { placeId: id });
    };

    function hiddenPressHandler(item) {
        addToWishlist(item);
    };

    async function searchHandler(query) {
        setSearchQuery(query);

        console.log(searchQuery)
    }

    // <TextInput
    //     style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue, color: theme.colors.textPrimary }, touched.name && errors.name ? { borderColor: theme.colors.error } : ""]}
    //     value={values.name}
    //     onChangeText={(text) => changeHandler("name", text)}
    //     placeholder="Enter destination name"
    //     placeholderTextColor="#9CA3AF"
    //     onEndEditing={() => validateHandler("name", values.name)}
    // />

    return (
        <>

            <SearchInput
                value={searchQuery}
                onChangeText={searchHandler}
                placeholder="Search by Name and Location..."
            />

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