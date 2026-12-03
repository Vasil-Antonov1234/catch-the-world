import { useContext } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native"
import AppContext from "../../contexts/AppContext.js";

export default function LoadingScreen() {
    const { theme } = useContext(AppContext);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.primary }]}>
            <ActivityIndicator size="large" color={theme.colors.accent} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center"
    }
});