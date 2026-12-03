import { Link } from "@react-navigation/native";
import { StyleSheet, Text, Pressable } from "react-native";
import { Button } from "@react-navigation/elements";
import { useContext } from "react";
import AppContext from "../../contexts/AppContext.js";

export default function ButtonSecondary({ text, background, toScreen, params }) {
    const { theme } = useContext(AppContext);

    return (
        <Button
            screen={toScreen}
            style={styles.btn}
            color={background}
            pressColor={theme.colors.accent}
            params={params}
        >
            <Text style={[styles.twxt, { color: theme.colors.textSecondary }]}>{text}</Text>
        </Button>
    );
}

const styles = StyleSheet.create({
    btn: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
        height: 40,
        alignItems: "center",
        justifyContent: "center"
    },
    twxt: {
        fontWeight: 900,
        fontSize: 7
    }
})