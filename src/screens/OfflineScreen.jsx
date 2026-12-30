import { useContext, useEffect } from "react";
import { Keyboard, Modal, Platform, StyleSheet, Text, View } from "react-native";
import { Icon } from "react-native-paper";
import { FullWindowOverlay } from "react-native-screens";
import AppContext from "../contexts/AppContext.js";
import useNetInfo from "../hooks/useNetInfo.js";

export default function OfflineScreen() {
    const { theme } = useContext(AppContext);
    const { isOffline } = useNetInfo();

    useEffect(() => {
        if (isOffline) {
            Keyboard.dismiss();
        };
    }, [isOffline]);

    if (!isOffline) {
        return null;
    };

    const content = (
        <View
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            accessibilityViewIsModal
            accessibilityLiveRegion="assertive"
        >
            <Icon source="wifi-off" size={120} color={theme.colors.accent} />
            <Text style={[styles.title, { color: theme.colors.textPrimary }]} accessibilityRole="header">
                No internet connection
            </Text>
            <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
                Please check your Wi-Fi or mobile data. The app will continue automatically once you are back online.
            </Text>
        </View>
    );

    // iOS cannot present a Modal while another one is open, so draw directly over the window instead
    if (Platform.OS === "ios") {
        return <FullWindowOverlay>{content}</FullWindowOverlay>;
    };

    return (
        // The empty onRequestClose stops the Android back button from closing the screen
        <Modal animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={() => { }}>
            {content}
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
        gap: 16
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        textAlign: "center"
    },
    message: {
        fontSize: 16,
        lineHeight: 24,
        textAlign: "center"
    }
});
