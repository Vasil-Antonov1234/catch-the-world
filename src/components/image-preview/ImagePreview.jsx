import { Image, View, StyleSheet } from "react-native";
import { useContext } from "react";
import AppContext from "../../contexts/AppContext.js";
import ButtonIcon from "../buttons/ButtonIcon.jsx";

export default function ImagePreview({ imageUri, onCancel, style = {}, buttonDisplay = "flex" }) {
    const { theme } = useContext(AppContext);
    return (
        <View style={[styles.container, style]}>
            <Image source={{ uri: imageUri }} style={[styles.image, { backgroundColor: theme.colors.background }]} />
            <View style={[styles.buttonsCtr, { display: buttonDisplay }]}>
                <ButtonIcon
                    icon="delete"
                    mode="contained"
                    onPress={onCancel}
                    color="red"
                    size={20}
                />
                {/* <ButtonIcon
                    icon="refresh"
                    mode="contained"
                    onPress={() => {}}
                    color="green"
                    size={20}
                /> */}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "relative",
        width: "100%",
        height: 240,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center"
    },
    image: {
        minWidth: '100%',
        minHeight: "100%",
        borderRadius: 10,
        position: "absolute"
    },
    buttonsCtr: {
        width: "100%",
        height: "100%",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "flex-end",
        gap: 10
    }
});