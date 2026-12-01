import { View, Text, StyleSheet } from "react-native";
import { FlatList, GestureDetector, useNativeGesture } from "react-native-gesture-handler";
import ButtonCustom from "../components/buttons/ButtonCustom.jsx";
import colors from "../theme/colors.js";
import { useContext } from "react";
import AppContext from "../contexts/AppContext.js";
import WishListCard from "../components/wishlist-card/WishListCard.jsx";
import SwipeablePlaceCard from "../components/SwipablePlace/SwipeablePlaceCard.jsx";

export default function WishlistScreen({ navigation }) {
    const { wishList, removeFromWishlist } = useContext(AppContext);

    console.log(wishList)

    function selectDates(id, wishlistId, user_id) {
        
        console.log(id)
        console.log(wishlistId)
        console.log(user_id)
        
        // navigation.navigate("WishListDetails", { placeId: id, wishlistId, user_id });
    }

    function removeHandler(item) {
        removeFromWishlist(item.wishlistId);
    };

    const scrollGesture = useNativeGesture()

    return (

        <View style={styles.container}>
            <Text style={styles.title}>Wishlist</Text>
            {wishList.length === 0 ?
                <Text style={styles.text}>Your wishlist is empty</Text> :
                <GestureDetector gesture={scrollGesture}>
                    <FlatList
                        data={wishList}
                        renderItem={({ item }) => <SwipeablePlaceCard
                            place={item}
                            pressHandler={selectDates}
                            onHiddenButtonPress={removeHandler}
                            icon="delete"
                            hiddenMenuStyle={{ backgroundColor: "#D64545" }}
                            iconLabel="Delete from"
                            scrollGesture={scrollGesture}
                        />}
                        showsVerticalScrollIndicator={false}
                        keyExtractor={(item) => item.wishlistId}
                    />
                </GestureDetector>
            }
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginVertical: 20,
        textAlign: 'center'
    },
    button: {
        backgroundColor: colors.LightBlue,
    },
    buttonText: {
        color: colors.textPrimary,
        fontWeight: 700
    },
    buttonCtr: {
        marginTop: 30,
        paddingHorizontal: 40
    },
    text: {
        textAlign: "center",
        color: colors.primary
    }
})