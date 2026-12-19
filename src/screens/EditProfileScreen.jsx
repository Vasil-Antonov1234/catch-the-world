import { useContext, useState } from "react";
import { ScrollView, StyleSheet, View, Text, Alert, TextInput, Pressable } from "react-native";
import AppContext from "../contexts/AppContext.js";
import ButtonCustom from "../components/buttons/ButtonCustom.jsx";
import AuthContext from "../contexts/AuthContext.js";
import { api } from "../api/api.js";
import { validate } from "../utils/validate.js";
import ButtonIcon from "../components/buttons/ButtonIcon.jsx";


export default function EditProfileScreen() {
    const { theme } = useContext(AppContext);
    const { user, onLogout } = useContext(AuthContext);

    const initialValues = {
        fullName: user.display_name,
        email: user.email,
        password: "",
        confirmPassword: "",
        avatarUrl: ""
    }

    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isChangeEmail, setIsChangeEmail] = useState(false);
    const [isChangeFullName, setIsChangeFullName] = useState(false);
    const [isChangePassword, setIsChangePassword] = useState(false);
    const [isPending, setIsPending] = useState(false);

    function changeHandler(name, value) {
        setValues(state => ({
            ...state,
            [name]: value
        }));
    };

    function validateHandler(name, value) {

        const fieldErrors = validate(values, true);

        setErrors(fieldErrors);

        setTouched((state) => ({
            ...state,
            [name]: true
        }));
    };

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

    async function submitHandler() {
        const newValues = {};

        const fieldErrors = validate(values, true);
        setErrors(fieldErrors);
        setTouched((state) => ({
            ...state
        }))

        if (Object.keys(fieldErrors).length > 0 || isPending) {
            return;
        };

        if (user.display_name !== values.fullName) {
            newValues.fullName = values.fullName;
        };

        if (user.email !== values.email) {
            newValues.email = values.email;
        };

        if (values.password) {
            newValues.password = values.password;
        };

        console.log(newValues);

        // if (Object.keys(newValues).length > 0) {
        //     setIsPending(true);
        //     try {
        //         // Make API call to update profile
        //         await api.post("/rpc/update_profile", newValues);
        //     } catch (error) {
        //         Alert.alert("Could not update profile. Please try again.");
        //     } finally {
        //         setIsPending(false);
        //     }
        // }
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            contentContainerStyle={styles.mainContainer}
        >
            <View>
                <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change full name</Text>
                <View style={styles.inputWrapper}>
                    <View style={styles.inputCtr}>
                        <TextInput
                            placeholder="FullName"
                            placeholderTextColor={theme.colors.textSecondary}
                            value={values.fullName}
                            onChangeText={(text) => changeHandler("fullName", text)}
                            style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangeFullName ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.fullName && errors.fullName ? { borderColor: theme.colors.error } : ""]}
                            onEndEditing={() => validateHandler("fullName", values.fullName)}
                            editable={isChangeFullName}
                        />
                        {errors.fullName && touched.fullName ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.fullName}</Text> : ""}
                    </View>
                    <ButtonIcon
                        icon={isChangeFullName ? "lock-open-variant" : "lock"}
                        style={styles.iconButton}
                        color={isChangeFullName ? theme.colors.closeOpen : theme.colors.textPrimary}
                        onPress={() => setIsChangeFullName((state) => !state)}
                    />
                </View>
            </View>
            <View>
                <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change email</Text>
                <View style={styles.inputWrapper}>
                    {/* <Pressable onPress={() => {}}>
                <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change email</Text>
                    <Text style={[styles.link, { color: theme.colors.link }]}>Change email</Text>
                </Pressable> */}
                    <View style={styles.inputCtr}>
                        <TextInput
                            placeholder="Email"
                            placeholderTextColor={theme.colors.textSecondary}
                            value={values.email}
                            onChangeText={(text) => changeHandler("email", text)}
                            style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangeEmail ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.email && errors.email ? { borderColor: theme.colors.error } : ""]}
                            onEndEditing={() => validateHandler("email", values.email)}
                            editable={isChangeEmail}
                        />
                        {errors.email && touched.email ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.email}</Text> : ""}
                    </View>
                    <ButtonIcon
                        icon={isChangeEmail ? "lock-open-variant" : "lock"}
                        style={styles.iconButton}
                        color={isChangeEmail ? theme.colors.closeOpen : theme.colors.textPrimary}
                        onPress={() => setIsChangeEmail((state) => !state)}
                    />
                </View>
            </View>
            <View>
                <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change password</Text>
                <View style={styles.inputWrapper}>
                    <View style={styles.inputCtr}>
                        {/* <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change password</Text> */}
                        <TextInput
                            placeholder="Password"
                            placeholderTextColor={theme.colors.textSecondary}
                            value={values.password}
                            onChangeText={(text) => changeHandler("password", text)}
                            secureTextEntry
                            style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangePassword ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.password && errors.password ? { borderColor: theme.colors.error } : ""]}
                            onEndEditing={() => validateHandler("password", values.password)}
                            editable={isChangePassword}
                        />
                        {errors.password && touched.password ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.password}</Text> : ""}
                    </View>
                    <ButtonIcon
                        icon={isChangePassword ? "lock-open-variant" : "lock"}
                        style={styles.iconButton}
                        onPress={() => setIsChangePassword((state) => !state)}
                        color={isChangePassword ? theme.colors.closeOpen : theme.colors.textPrimary}
                    />
                </View>
                <View style={[styles.inputWrapper, { marginTop: 20 }]}>
                    <View style={styles.inputCtr}>
                        {/* <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change password</Text> */}
                        <TextInput
                            placeholder="Confirm Password"
                            placeholderTextColor={theme.colors.textSecondary}
                            value={values.confirmPassword}
                            onChangeText={(text) => changeHandler("confirmPassword", text)}
                            secureTextEntry
                            style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangePassword ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.confirmPassword && errors.confirmPassword ? { borderColor: theme.colors.error } : ""]}
                            onEndEditing={() => validateHandler("confirmPassword", values.confirmPassword)}
                            editable={isChangePassword}
                        />
                        {errors.confirmPassword && touched.confirmPassword ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.confirmPassword}</Text> : ""}
                    </View>
                    <ButtonIcon
                        icon={isChangePassword ? "lock-open-variant" : "lock"}
                        style={styles.iconButton}
                        onPress={() => setIsChangePassword((state) => !state)}
                        color={isChangePassword ? theme.colors.closeOpen : theme.colors.textPrimary}
                    />
                </View>
            </View>
            <View style={styles.actionsCtr}>
                <ButtonCustom
                    text="Add avatar"
                    background={[styles.filledButton, { backgroundColor: theme.colors.primary }]}
                    textColor={[styles.filledButtonText, { color: theme.colors.textOnPrimary }]}
                    icon="account-box-plus-outline"
                    iconColor={theme.colors.textOnPrimary}
                    iconSize={20}
                    onPress={() => { }}
                />
                <ButtonCustom
                    text="Save"
                    background={[styles.filledButton, { backgroundColor: theme.colors.success }]}
                    textColor={[styles.filledButtonText, { color: "white" }]}
                    icon="check-circle"
                    iconColor={"white"}
                    iconSize={20}
                    onPress={submitHandler}
                />
            </View>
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
    mainContainer: {
        gap: 40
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
    },
    input: {
        padding: 10,
        borderRadius: 15,
        borderWidth: 1
    },
    loginText: {
        textAlign: "center",
        fontSize: 12,
        marginBottom: 5
    },
    link: {
        textAlign: "center",
        fontSize: 12,
        marginBottom: 5
    },
    inputCtr: {
        flex: 1
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center"
    },
    iconButton: {
        margin: 0,
        marginLeft: 4
    },
    actionsCtr: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 20
    },
    filledButton: {
        paddingVertical: 14,
        paddingHorizontal: 24
    },
    filledButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    error: {
        fontSize: 10,
        marginTop: 5,
        textAlign: "center"
    }
})