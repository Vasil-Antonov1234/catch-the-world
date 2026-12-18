import { useContext } from "react";
import { ScrollView, StyleSheet, View, Text, Alert } from "react-native";
import AppContext from "../contexts/AppContext.js";
import ButtonCustom from "../components/buttons/ButtonCustom.jsx";

export default function EditProfileScreen() {
    const { theme } = useContext(AppContext);

    async function deleteAccountHandler(userId) {
        Alert.alert("Delete account", "This permanently deletes your account and all your trips. This cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete", style: "destructive", onPress: async () => {
                        try {
                            await api.post("/rpc/delete_my_account", {});
                            await onLogout("Delete Account");
                        } catch (error) {
                            Alert.alert("Could not delete the account. Please try again.")
                        }
                    }
                }
            ])
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={[styles.dangerZone, { borderColor: theme.colors.error }]}>
                <Text style={[styles.dangerZoneText, { color: theme.colors.textPrimary }]}>Danger zone</Text>
                <ButtonCustom
                    text="Delete account"
                    background={[styles.filledButton, { backgroundColor: theme.colors.error }]}
                    textColor={[styles.filledButtonText, { color: "#FFF" }]}
                    icon="alert-octagon"
                    iconColor="#FFF"
                    iconSize={30}
                    onPress={deleteAccountHandler}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 10
    },
    dangerZone: {
        paddingHorizontal: 30,
        paddingVertical: 15,
        marginTop: 20,
        borderWidth: 0.5,
        borderRadius: 10
    },
    dangerZoneText: {
        textAlign: "center",
        marginBottom: 10,
        fontSize: 12
    },
    filledButton: {
        paddingVertical: 14,
        paddingHorizontal: 24
    },
    filledButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
    }
})