import { useContext, useState } from "react";
import { ScrollView, StyleSheet, View, Text, Alert, TextInput, Keyboard, KeyboardAvoidingView, Platform } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import AppContext from "../contexts/AppContext.js";
import ButtonCustom from "../components/buttons/ButtonCustom.jsx";
import AuthContext from "../contexts/AuthContext.js";
import { api } from "../api/api.js";
import { validate } from "../utils/validate.js";
import ButtonIcon from "../components/buttons/ButtonIcon.jsx";
import * as ImagePicker from "expo-image-picker";
import ImagePreview from "../components/image-preview/ImagePreview.jsx";
import { getInitials } from "../utils/getInitials.js";
import { authApi, profileApi } from "../api/index.js";
import { getErrorMessage } from "../utils/error.util.js";
import { File } from 'expo-file-system';

export default function EditProfileScreen({ navigation }) {
    const headerHeight = useHeaderHeight();

    const { theme, setBannerTextHandler, setBannerStyleHandler, setBannerIconHandler } = useContext(AppContext);
    const { user, onLogout, userProfile, updateUserProfile } = useContext(AuthContext);

    const initialValues = {
        fullName: userProfile.display_name,
        email: user.email,
        oldPassword: "",
        newPassword: "",
        confirmNewPassword: "",
        avatarUrl: userProfile.avatar_url
    }

    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isChangeEmail, setIsChangeEmail] = useState(false);
    const [isChangeFullName, setIsChangeFullName] = useState(false);
    const [isChangePassword, setIsChangePassword] = useState(false);
    const [isChangeAvatarUrl, setIsChangeAvatarUrl] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [showSaveButton, setShowSaveButton] = useState(false);

    function changeHandler(name, value) {
        setValues(state => ({
            ...state,
            [name]: value
        }));

        setShowSaveButton(true);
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
                            await profileApi.deleteAvatar(user.sub);
                            await api.post("/rpc/delete_my_account", {});
                            await onLogout("Delete Account");
                        } catch (error) {
                            Alert.alert(getErrorMessage(error));
                        };
                    }
                }
            ])
    }

    async function pickFromGalleryHandler() {
        Keyboard.dismiss();

        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert("Permission to access gallery is required!");
            return;
        };

        setIsPending(true);

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            quality: 0.7,
        });

        setIsPending(false);

        if (result.canceled) {
            return;
        };

        changeHandler("avatarUrl", result.assets[0].uri);

    };

    async function pickFromCameraHandler() {
        Keyboard.dismiss();

        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission to access the camera is required!');
            return;
        }

        try {
            setIsPending(true);

            let result = await ImagePicker.launchCameraAsync({
                allowsEditing: false,
                quality: 0.7,
            });

            if (result.canceled) {
                setIsPending(false);
                return;
            };

            changeHandler("avatarUrl", result.assets[0].uri);
        } catch (error) {
            Alert.alert("Could not open the camera. You can choose a photo from the gallery instead.");
        } finally {
            setIsPending(false);
        };
    };

    function cancelImageHandler() {

        if (isPending) {
            return;
        };

        Keyboard.dismiss();

        changeHandler("avatarUrl", null);
    };

    function resetAvatarUrlInput() {
        setValues((state) => ({
            ...state,
            avatarUrl: ""
        }))

        setErrors((state) => ({
            ...state,
            avatarUrl: null
        }));
        
        setShowSaveButton(true);
    }

    async function submitHandler() {
        const newValues = {};

        const fieldErrors = validate(values, true);
        setErrors(fieldErrors);
        setTouched((state) => ({
            ...state
        }))

        if (Object.keys(fieldErrors).length > 0 || isPending) {
            Alert.alert(fieldErrors[Object.keys(fieldErrors)[0]]);
            return;
        };

        setIsPending(true);

        if (userProfile.display_name !== values.fullName) {
            newValues.display_name = values.fullName;
        };

        if (user.email !== values.email) {
            newValues.email = values.email;
        };

        if (values.oldPassword) {
            newValues.oldPassword = values.oldPassword;
        };

        if (values.newPassword) {
            newValues.newPassword = values.newPassword;
        };

        if (userProfile.avatar_url !== values.avatarUrl) {

            if (values.avatarUrl === "") {
                newValues.avatar_url = null;
            } else {
                newValues.avatar_url = values.avatarUrl;
            };
        };

        // console.log(newValues);

        if (newValues.avatar_url && newValues.avatar_url.startsWith("file://")) {
            let avatarUrl = newValues.avatar_url;

            try {
                const file = new File(avatarUrl);

                const publicUrl = await profileApi.uploadAvatar(file, user.sub);
                newValues.avatar_url = publicUrl;
            } catch (error) {
                console.log(getErrorMessage(error));
                Alert.alert(getErrorMessage(error));
                return;
            } finally {
                setIsPending(false);
            };
        };

        if (Object.keys(newValues).length > 0) {
            try {
                // Make API call to update profile

                if (newValues.avatar_url || newValues.avatar_url === null || newValues.display_name) {
                    await profileApi.updateProfile(newValues, user.sub);
                    updateUserProfile(newValues.display_name, newValues.avatar_url);
                };

                if (newValues.oldPassword && newValues.newPassword) {
                    const refreshToken = await authApi.verifyPassword(user.email, newValues.oldPassword);
                    await authApi.changePassword(newValues.newPassword, refreshToken);
                    onLogout("Delete Account");
                    Alert.alert("Your password has been changed successfully. Please log in with your new password.");
                    return;
                };

                setBannerTextHandler("Your profile has been updated successfully");
                setBannerStyleHandler({ backgroundColor: theme.colors.success, top: "30%", textTransform: "uppercase" });
                setBannerIconHandler("check-circle-outline");
                
                navigation.goBack();
            } catch (error) {
                console.log(getErrorMessage(error));
                Alert.alert(getErrorMessage(error));
            } finally {
                setIsPending(false);
            };
        };

        navigation.goBack();
        setIsPending(false);
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
            keyboardVerticalOffset={headerHeight}
        >
            <ScrollView
                style={[styles.container, { backgroundColor: theme.colors.background }]}
                contentContainerStyle={styles.mainContainer}
                keyboardShouldPersistTaps="handled"
            >
                <View>
                    <View style={styles.posterCtr}>
                        {values.avatarUrl ?
                            <ImagePreview
                                imageUri={values.avatarUrl}
                                onCancel={cancelImageHandler}
                                style={[styles.avatar, { borderColor: theme.colors.textOnPrimary }]}
                                buttonDisplay="none"
                            /> :
                            <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: theme.colors.accent }, { borderColor: theme.colors.textOnPrimary }]}>
                                <Text style={[styles.avatarInitials, { color: theme.colors.textOnPrimary }]}>{getInitials(user.display_name)}</Text>
                            </View>
                        }
                    </View>

                    {/* Change Full Name */}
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

                {/* Change Email */}
                {/* <View>
                    <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change email</Text>
                    <View style={styles.inputWrapper}>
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
                </View> */}

                {/* Change Password */}
                <View style={styles.passwordCtr}>
                    <Text style={[styles.loginText, { color: theme.colors.textPrimary, marginBottom: -10 }]}>Change password</Text>
                    <View style={styles.inputWrapper}>
                        <View style={styles.inputCtr}>
                            {/* <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change password</Text> */}
                            <TextInput
                                placeholder="Old Password"
                                placeholderTextColor={theme.colors.textSecondary}
                                value={values.oldPassword}
                                onChangeText={(text) => changeHandler("oldPassword", text)}
                                secureTextEntry
                                style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangePassword ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.oldPassword && errors.oldPassword ? { borderColor: theme.colors.error } : ""]}
                                onEndEditing={() => validateHandler("oldPassword", values.oldPassword)}
                                editable={isChangePassword}
                            />
                            {errors.oldPassword && touched.oldPassword ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.oldPassword}</Text> : ""}
                        </View>
                        <ButtonIcon
                            icon={isChangePassword ? "lock-open-variant" : "lock"}
                            style={styles.iconButton}
                            onPress={() => setIsChangePassword((state) => !state)}
                            color={isChangePassword ? theme.colors.closeOpen : theme.colors.textPrimary}
                        />
                    </View>
                    <View style={styles.inputWrapper}>
                        <View style={styles.inputCtr}>
                            {/* <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Change password</Text> */}
                            <TextInput
                                placeholder="New Password"
                                placeholderTextColor={theme.colors.textSecondary}
                                value={values.newPassword}
                                onChangeText={(text) => changeHandler("newPassword", text)}
                                secureTextEntry
                                style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangePassword ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.newPassword && errors.newPassword ? { borderColor: theme.colors.error } : ""]}
                                onEndEditing={() => validateHandler("newPassword", values.newPassword)}
                                editable={isChangePassword}
                            />
                            {errors.newPassword && touched.newPassword ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.newPassword}</Text> : ""}
                        </View>
                        <ButtonIcon
                            icon={isChangePassword ? "lock-open-variant" : "lock"}
                            style={styles.iconButton}
                            onPress={() => setIsChangePassword((state) => !state)}
                            color={isChangePassword ? theme.colors.closeOpen : theme.colors.textPrimary}
                        />
                    </View>
                    <View style={styles.inputWrapper}>
                        <View style={styles.inputCtr}>
                            <TextInput
                                placeholder="Confirm New Password"
                                placeholderTextColor={theme.colors.textSecondary}
                                value={values.confirmNewPassword}
                                onChangeText={(text) => changeHandler("confirmNewPassword", text)}
                                secureTextEntry
                                style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangePassword ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.confirmNewPassword && errors.confirmNewPassword ? { borderColor: theme.colors.error } : ""]}
                                onEndEditing={() => validateHandler("confirmNewPassword", values.confirmNewPassword)}
                                editable={isChangePassword}
                            />
                            {errors.confirmNewPassword && touched.confirmNewPassword ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.confirmNewPassword}</Text> : ""}
                        </View>
                        <ButtonIcon
                            icon={isChangePassword ? "lock-open-variant" : "lock"}
                            style={styles.iconButton}
                            onPress={() => setIsChangePassword((state) => !state)}
                            color={isChangePassword ? theme.colors.closeOpen : theme.colors.textPrimary}
                        />
                    </View>
                </View>

                <View>
                    <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>{values.avatarUrl ? "Change avatar" : "Add avatar"}</Text>
                    <View style={[styles.posterCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue }]}>

                        {/* Change Avatar */}
                        <View style={styles.buttonsCtr}>
                            <ButtonCustom
                                text="Camera"
                                background={[styles.posterButton, { backgroundColor: theme.colors.LightBlue }]}
                                textColor={[styles.posterButtonText, { color: theme.colors.primary }]}
                                icon="camera"
                                iconSize={20}
                                iconColor={theme.colors.primary}
                                onPress={pickFromCameraHandler}
                                isPending={isPending}
                            />
                            <ButtonCustom
                                text="Gallery"
                                background={[styles.posterButton, { backgroundColor: theme.colors.LightBlue }]}
                                textColor={[styles.posterButtonText, { color: theme.colors.primary }]}
                                icon="image"
                                iconSize={20}
                                iconColor={theme.colors.primary}
                                onPress={pickFromGalleryHandler}
                                isPending={isPending}
                            />
                        </View>
                        <View>
                            <Text style={[styles.text, { color: theme.colors.backgroundDarck }]}>or</Text>
                        </View>
                        <View>
                            <View style={[styles.inputWrapper, { marginTop: 4 }]}>
                                <View style={styles.inputCtr}>
                                    <TextInput
                                        placeholder="Avatar URL"
                                        placeholderTextColor={theme.colors.textSecondary}
                                        value={values.avatarUrl}
                                        onChangeText={(text) => changeHandler("avatarUrl", text)}
                                        style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: isChangeAvatarUrl ? theme.colors.surface : "#bfcad3", color: theme.colors.textPrimary }, touched.avatarUrl && errors.avatarUrl ? { borderColor: theme.colors.error } : ""]}
                                        onEndEditing={() => validateHandler("avatarUrl", values.avatarUrl)}
                                        editable={isChangeAvatarUrl}
                                    />
                                    {errors.avatarUrl && touched.avatarUrl ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.avatarUrl}</Text> : ""}
                                </View>
                                {values.avatarUrl && isChangeAvatarUrl ?
                                    <ButtonIcon
                                        icon="delete"
                                        color={theme.colors.error}
                                        style={{ marginRight: -4 }}
                                        onPress={resetAvatarUrlInput}
                                    /> :
                                    ""
                                }
                                <ButtonIcon
                                    icon={isChangeAvatarUrl ? "lock-open-variant" : "lock"}
                                    style={styles.iconButton}
                                    onPress={() => setIsChangeAvatarUrl((state) => !state)}
                                    color={isChangeAvatarUrl ? theme.colors.closeOpen : theme.colors.textPrimary}
                                />
                            </View>
                        </View>
                    </View>
                </View>

                {showSaveButton ?
                    <ButtonCustom
                        text="Save"
                        background={[styles.filledButton, { backgroundColor: theme.colors.success }]}
                        textColor={[styles.filledButtonText, { color: "white" }]}
                        icon="check-circle"
                        iconColor={"white"}
                        iconSize={20}
                        onPress={submitHandler}
                        isPending={isPending}
                    /> : ""
                }



                {/* <View style={styles.actionsCtr}>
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
                    </View> */}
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
            </ScrollView >
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 10,
        paddingBottom: 40
    },
    mainContainer: {
        gap: 40,
        padding: 10,
        paddingBottom: 100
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
    },
    posterCtr: {
        position: "relative",
        width: "100%",
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center"
    },
    label: {
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '600'
    },
    posterCard: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 10
    },
    posterImage: {
        minWidth: '100%',
        minHeight: "100%",
        borderRadius: 10,
        position: "absolute"
    },
    buttonsCtr: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end"
    },
    posterButton: {
        marginTop: 10,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        paddingHorizontal: 20
    },
    posterButtonText: {
        fontWeight: '600',
        fontSize: 12
    },
    text: {
        fontSize: 12,
        textAlign: "center"
    },
    avatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
        borderWidth: 3,
    },
    avatarPlaceholder: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitials: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    passwordCtr: {
        gap: 20
    }
})