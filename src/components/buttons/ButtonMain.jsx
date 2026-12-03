import { StyleSheet, Pressable, Text } from "react-native";
import { useContext } from "react";
import AppContext from "../../contexts/AppContext.js";

export default function ButtonMain({text}) {
    const { theme } = useContext(AppContext);

    return (
        <Pressable onPress={() => {}} style={({ pressed }) => [styles.buttonCtr, { backgroundColor: theme.colors.transperant }, pressed ? styles.pressed : "", { backgroundColor: colors.backgroundDarck }]}>
            <Text style={[styles.buttonText, { color: theme.colors.accent }]}>{text}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    buttonCtr: {
        position: "absolute",
        top: 10,
        left: 10,
        width: 45,
        height: 45,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 10
    },
    buttonText: {
        fontSize: 24
    },
    pressed: {
        transform: [{ scale: 1.10 }]
    }
})