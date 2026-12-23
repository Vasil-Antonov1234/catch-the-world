import { View, Text, Image, ScrollView, StyleSheet, Pressable, Modal, Alert, RefreshControl } from 'react-native';
import colors from "../theme/colors.js";
import { useCallback, useContext, useEffect, useState } from 'react';
import ButtonSecondaty from '../components/buttons/ButtonSecondary.jsx';
import ButtonIcon from '../components/buttons/ButtonIcon.jsx';
import CreatePlace from '../components/create-place/CreatePlace.jsx';
import { destinationsApi, ratingApi, tripsApi } from '../api/index.js';
import ButtonCustom from '../components/buttons/ButtonCustom.jsx';
import AppContext from '../contexts/AppContext.js';
import { getErrorMessage } from '../utils/error.util.js';
import AuthContext from '../contexts/AuthContext.js';
import RatingSlider from '../components/rating-slider/RatingSlider.jsx';
import { useFocusEffect } from '@react-navigation/native';
import { convertDate } from '../utils/convertDate.js';

export default function CityDetailsScreen({ navigation, route }) {
    const [currentPlace, setCurrentPlace] = useState({});
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useContext(AuthContext);
    const [isShowRateModal, setIsShowRateModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [isPending, setIsPending] = useState(false);
    const [isRated, setIsrated] = useState(false);
    const [ratesCount, setRatesCount] = useState(0);

    const placeId = route.params.placeId;
    const isSharedPlace = route.params.isSharedPlace;
    const isOwner = currentPlace.user_id === user.sub;

    const { wishList, addToWishlist, theme } = useContext(AppContext);

    useEffect(() => {

        refreshHandler();

    }, [placeId]);

    useFocusEffect(
        useCallback(() => {
            refreshHandler();
        }, [])
    );

    async function refreshHandler() {
        setRefreshing(true);

        try {
            let currentPlaceData = {};

            if (isSharedPlace) {
                currentPlaceData = await tripsApi.getById(placeId);
            } else {
                currentPlaceData = await destinationsApi.getById(placeId);

                const existingRate = await ratingApi.getByUserAndDestination(user.sub, placeId);

                if (existingRate) {
                    setRating(existingRate.rating);
                    setIsrated(true);
                };

                const usersRatedCount = await ratingApi.getRatesCount(placeId);

                setRatesCount(usersRatedCount);
            }

            if (currentPlaceData === null) {
                navigation.goBack();
                return;
            };

            setCurrentPlace(currentPlaceData);
        } catch (error) {
            Alert.alert(getErrorMessage(error));
        } finally {
            setRefreshing(false);
        }
    };

    async function showRateModalHandler() {
        if (currentPlace.is_public) {
            return;
        };

        setIsShowRateModal(true);
    };

    function closeRateModalHandler() {
        setIsShowRateModal(false);
        refreshHandler();
    };

    async function ratePlaceHandler() {
        setIsPending(true);

        try {

            let result = {};

            if (!isRated) {
                result = await ratingApi.create(user.sub, placeId, rating);
            } else {
                result = await ratingApi.update(user.sub, placeId, rating);
            };

            setIsShowRateModal(false);
            refreshHandler();

        } catch (error) {
            Alert.alert(getErrorMessage(error));
        } finally {
            setIsPending(false);
        };
    };

    console.log(currentPlace?.profiles?.display_name)

    const isInWishList = !!(wishList.find((x) => placeId === x.id));
    const isPublic = !!currentPlace.is_public;

    return (
        <ScrollView
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}>
            <View>
                <Image source={{ uri: currentPlace.poster }} style={styles.poster} resizeMode="cover" alt='Image' />
            </View>


            <View style={styles.titleRow}>
                <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{currentPlace.name}</Text>
                <View style={[styles.ratingBadge, { backgroundColor: theme.colors.accent }]}>
                    <Text style={[styles.ratingText, { color: theme.colors.textOnPrimary }]}>★ {currentPlace.rating}</Text>
                </View>
            </View>
            <View style={styles.ratesCountCtr}>
                <Text style={[styles.rateCountText, { color: theme.colors.textSecondary }]}>from {ratesCount} users</Text>
            </View>

            <Text style={[styles.location, { color: theme.colors.textSecondary }]}>{currentPlace.location}</Text>

            <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>About this place</Text>
            <Text style={[styles.description, { color: theme.colors.textPrimary }]}>
                {currentPlace.description || 'No description yet.'}
            </Text>

            <View style={styles.createdAtCtr}>
                <View style={styles.createtByWrapper}>
                    <Text style={[styles.createdAtText, { color: theme.colors.textSecondary }]}>Created by</Text>
                    {currentPlace?.profiles?.avatar_url ?
                        <Image source={{ uri: currentPlace.profiles.avatar_url }} style={styles.avatar} resizeMode="cover" alt='Avatar' /> :
                        ""
                    }
                    <Text style={styles.createdBy}>{currentPlace?.profiles?.display_name}</Text>
                </View>
                <Text style={[styles.createdAtText, { color: theme.colors.textSecondary }]}>on {convertDate(currentPlace.created_at)}</Text>
            </View>

            {isOwner ?
                <View style={styles.buttonsCtr}>
                    <Text style={[styles.addedText, { color: theme.colors.golden }]}>Shared by me</Text>
                </View> :

                <View style={styles.buttonsCtr}>
                    {isInWishList ?
                        <Text style={[styles.addedText, { color: theme.colors.primary }]}>Added to your wishlist</Text> :
                        <ButtonCustom
                            text="Add to Wishlist"
                            background={[styles.button, { backgroundColor: theme.colors.primary }]}
                            textColor={[styles.buttonText, { color: theme.colors.textOnPrimary }]}
                            onPress={() => addToWishlist(currentPlace)}
                        />
                    }

                    {!currentPlace.is_public ?
                        <ButtonCustom
                            text={isRated ? "Change your rate" : "Rate this destination"}
                            background={[styles.button, { backgroundColor: theme.colors.accent }]}
                            textColor={[styles.buttonText, { color: theme.colors.textOnPrimary }]}
                            onPress={showRateModalHandler}
                        /> : ""
                    }
                </View>
            }
            <Modal
                visible={isShowRateModal}
                onRequestClose={closeRateModalHandler}
                style={styles.modalCardWrapper}
                animationType='slide'
                backdropColor={theme.colors.surface}
            >
                <View style={[styles.modalContainer, { backgroundColor: theme.colors.transperantSecondary }]}>
                    <View style={styles.sliderWrap}>
                        <RatingSlider
                            value={rating}
                            onChange={(text) => setRating(text)}
                            isPending={isPending}
                        />
                    </View>

                    <View style={[styles.buttonsCtr, { width: "100%" }]}>
                        <ButtonCustom
                            background={styles.button}
                            text="Save"
                            textColor={[styles.buttonText, { fontSize: 18, color: theme.colors.accent }]}
                            onPress={ratePlaceHandler}
                        />

                        <ButtonIcon
                            icon="close"
                            mode="contained"
                            onPress={closeRateModalHandler}
                            size={30}
                        />
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    content: {
        paddingBottom: 24,
        paddingHorizontal: 10,
        paddingTop: 10
    },
    poster: {
        width: '100%',
        height: 340,
        borderRadius: 15,
        position: "absolute"
    },
    avatar: {
        width: 25,
        height: 25,
        borderRadius: 25,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 350
    },
    name: {
        fontSize: 26,
        fontWeight: 'bold',
        marginRight: 12,
    },
    ratingBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16
    },
    ratingText: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    location: {
        marginTop: 6,
        fontSize: 14
    },
    sectionTitle: {
        marginTop: 24,
        marginBottom: 8,
        fontSize: 18,
        fontWeight: '600'
    },
    description: {
        fontSize: 12,
        lineHeight: 24
    },
    gallery: {
        height: 100,
        marginTop: 10,
        padding: 10,
        flexDirection: "row",
        gap: 10
    },
    image: {
        width: 80,
        height: 80,
        borderRadius: 15,
        borderStyle: "solid",
        borderWidth: 1,
        boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.29)"
    },
    modal: {
        justifyContent: 'center',
        alignItems: "center"
    },
    modalImage: {
        width: 340,
        height: 540,
        marginTop: 100,
        borderRadius: 15,
        borderWidth: 3
    },
    buttonsCtr: {
        flexDirection: "column",
        justifyContent: "space-between",
        marginTop: 10,
        gap: 10
    },
    button: {
        paddingHorizontal: 20,
        paddingVertical: 14
    },
    buttonText: {
        fontWeight: 700
    },
    addedText: {
        textTransform: "uppercase",
        fontSize: 10
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20
    },
    modalCardWrapper: {
        width: '100%',
        maxWidth: 420,
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 12
    },
    sliderWrap: {
        width: '100%'
    },
    ratesCountCtr: {
        alignSelf: "flex-end"
    },
    rateCountText: {
        fontSize: 12
    },
    createdAtCtr: {
        alignItems: "flex-end"
    },
    createdAtText: {
        fontSize: 10,
        textTransform: "lowercase"
    },
    createdBy: {
        fontWeight: 'bold',
        fontSize: 12,
        textTransform: "none",
    },
    createtByWrapper: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 5
    }
});