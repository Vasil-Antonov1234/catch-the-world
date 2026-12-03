import { View, Text, StyleSheet, Image, Pressable, useWindowDimensions, PixelRatio } from "react-native";
import { useContext } from "react";
import AppContext from "../../contexts/AppContext.js";
import colors from "../../theme/colors.js";
import ButtonSecondaty from "../buttons/ButtonSecondary.jsx";
import ButtonIcon from "../buttons/ButtonIcon.jsx";
import Animated from 'react-native-reanimated';
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import AuthContext from "../../contexts/AuthContext.js";

export default function JourneyCard({ place: {
    id,
    name,
    poster,
    location,
    rating,
    description,
    wishlistId,
    user_id
},
    pressHandler = () => { },
    onHiddenButtonPress = () => { },
    style = {},
    icon = "",
    hiddenMenuStyle = {},
    iconLabel = "press",
    resetPosition = () => { }
}) {
    const { theme, addToWishlist, wishList } = useContext(AppContext);
    const { user } = useContext(AuthContext);
    const navigation = useNavigation();
    const { width } = useWindowDimensions();
    const fontScale = PixelRatio.getFontScale();

    const isSmallScreen = width < 360;
    const isLargeText = fontScale > 1.15;
    const posterWidth = isSmallScreen || isLargeText ? "48%" : "58%";

    const isInWishlist = !!(wishList.find((x) => x.id === id));

    const isOwner = user_id === user.sub;

    function hiddenButtonPressHandler() {
        resetPosition();
        onHiddenButtonPress({ id, name, poster, location, rating, description, wishlistId, user_id });
    }

    return (
        <>
            <Animated.View style={style}>
                <Pressable
                    style={({ pressed }) => [{ elevation: pressed ? 0 : 3 }, styles.container, { backgroundColor: theme.colors.surface, shadowColor: colors.shadowColor, height: Math.max(110, 110 * Math.min(fontScale, 1.3)) }]}
                    onPress={() => pressHandler(id, wishlistId, user_id)}
                >
                    <View style={[styles.posterCtr, { width: posterWidth }]}>
                        <Image
                            source={{ uri: poster }}
                            style={styles.poster}
                        />
                    </View>
                    <View style={styles.containerSecondary}>
                        <View style={styles.containerSecondaryHeader}>
                            <Text
                                style={[styles.title, { color: theme.colors.textPrimary }]}
                                numberOfLines={isLargeText ? 2 : 1}
                                ellipsizeMode="tail"
                                maxFontSizeMultiplier={1.25}
                            >
                                {name}
                            </Text>
                            <View style={styles.ratingCtr}>
                                <Ionicons name="star" color={theme.colors.golden} size={14} />
                                <Text
                                    style={[styles.textBold, { color: theme.colors.textSecondary }]}
                                    maxFontSizeMultiplier={1.25}
                                >
                                    {rating}/5
                                </Text>
                            </View>
                        </View>
                        <View style={styles.locationCtr}>
                            <Ionicons name="location" color={theme.colors.backgroundDarck} size={24} />
                            <Text
                                style={[styles.textBold, styles.locationText, { color: theme.colors.textSecondary }]}
                                numberOfLines={2}
                                ellipsizeMode="tail"
                                maxFontSizeMultiplier={1.25}
                            >
                                {location}
                            </Text>
                        </View>
                        <View style={styles.containerSecondaryFavoritre}>
                            {isInWishlist ? <Ionicons name={"heart-circle"} size={26} color={theme.colors.error} /> : ""}
                            {isOwner ? <Text style={[styles.myShare, { color: theme.colors.golden }]}>Shared by me</Text> : ""}
                        </View>
                    </View>
                </Pressable>
            </Animated.View>
            <View style={[styles.hiddenMenu, { top: posterWidth === "48%" ? "10%" : "0%" }, hiddenMenuStyle]}>
                {isOwner ?
                    <View style={[styles.textWrapper, { marginTop: 0, height: "100%" }]}>
                        <Text style={styles.menuText}>You shared</Text>
                        <Text style={styles.menuText}>this trip</Text>
                    </View> :

                    isInWishlist && !wishlistId ?

                        <View style={[styles.textWrapper, { height: "100%" }]}>
                            <Text style={styles.menuText}>Added to</Text>
                            <Text style={styles.menuText}>your wishlist</Text>
                        </View> :

                        <View style={styles.actionContainer}>
                            <ButtonIcon
                                color="white"
                                icon={icon}
                                size={40}
                                onPress={hiddenButtonPressHandler}
                            />
                            <View style={styles.textWrapper}>
                                <Text ellipsizeMode="tail" numberOfLines={1} style={styles.menuText}>{iconLabel}</Text>
                                <Text style={styles.menuText}>wishlist</Text>
                            </View>
                        </View>
                }
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        padding: 5,
        borderRadius: 15,
        marginTop: 20,
        height: 110,
        gap: 10,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        alignSelf: "center"
    },
    posterCtr: {
        width: "60%",
        height: "100%",
    },
    poster: {
        width: "100%",
        height: "100%",
        borderRadius: 14,
        boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)"
    },
    title: {
        fontSize: 14,
        fontWeight: 'bold',
        flexShrink: 1,
        marginRight: 4
    },
    containerSecondary: {
        flex: 1,
        height: "95%",
        alignSelf: "flex-end",
        justifyContent: "flex-start",
        gap: 5
    },
    containerSecondaryHeader: {
        width: "100%",
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between"
    },
    containerSecondaryFavoritre: {
        paddingTop: 3
    },
    right: {
        alignSelf: "flex-end"
    },
    textBold: {
        fontWeight: 700,
        fontSize: 12
    },
    hiddenMenu: {
        height: 109,
        width: "99%",
        borderRadius: 15,
        marginTop: 20,
        position: "absolute",
        left: "0%",
        zIndex: -1,
        alignItems: "flex-end",
        justifyContent: "flex-start",
        padding: 10
    },
    actionContainer: {
        alignItems: "center"
    },
    textWrapper: {
        marginTop: -10,
        alignItems: "center",
        justifyContent: "center",
        width: "17%",
        // height: "100%"
    },
    menuText: {
        color: "white",
        fontSize: 8,
        marginTop: -3
    },
    locationCtr: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 24
    },
    locationText: {
        flex: 1,
        flexShrink: 1
    },
    ratingCtr: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        flexShrink: 0
    },
    myShare: {
        fontSize: 10,
        textAlign: "center"
    }
})