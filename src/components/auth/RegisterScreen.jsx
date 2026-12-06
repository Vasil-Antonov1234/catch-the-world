import { Pressable, View, Text, StyleSheet, KeyboardAvoidingView, TextInput, Platform, Keyboard, ActivityIndicator } from "react-native";
import ButtonPrimary from "../buttons/ButtonPrimary.jsx";
import { useContext, useState } from "react";
import ButtonCustom from "../buttons/ButtonCustom.jsx";
import AuthContext from "../../contexts/AuthContext.js";
import AppContext from "../../contexts/AppContext.js";
import { validate } from "../../utils/validate.js";

const initialValues = {
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
}

export default function RegisterScreen({ navigation }) {
    const { onRegister, isPending } = useContext(AuthContext);
    const { theme } = useContext(AppContext);

    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    function changeHandler(name, value) {
        setValues(state => ({
            ...state,
            [name]: value
        }));
    };

    function validateHandler(name, value) {

        const fieldErrors = validate(values);

        setErrors(fieldErrors);

        setTouched((state) => ({
            ...state,
            [name]: true
        }));
    };

    async function submitHandler() {
        const fieldErrors = validate(values);
        setErrors(fieldErrors);

        if (Object.keys(fieldErrors).length > 0) {
            console.log(fieldErrors);

            setValues((state) => ({
                ...state,
                password: ""
            }));

            return
        }

        await onRegister(values.email, values.password, values.fullName);

        Keyboard.dismiss();
        setValues(initialValues);
        setTouched({});
        setErrors({});
    }

    return (
        <View>
            {isPending ? <ActivityIndicator size="large" /> : ""}
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
                <View style={styles.logoCtr}>
                    <Text style={[styles.logoL, { color: theme.colors.primary }]}>Catch</Text>
                    <Text style={[styles.LogoM, { color: theme.colors.textPrimary }]}>the</Text>
                    <Text style={[styles.logoR, { color: theme.colors.accent }]}>World</Text>
                </View>

                <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Create an account</Text>
                <TextInput
                    placeholder="FullName"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={values.fullName}
                    onChangeText={(text) => changeHandler("fullName", text)}
                    style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: theme.colors.surface, color: theme.colors.textPrimary }, touched.fullName && errors.fullName ? { borderColor: theme.colors.error } : ""]}
                    onEndEditing={() => validateHandler("fullName", values.fullName)}
                />
                {errors.fullName && touched.fullName ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.fullName}</Text> : ""}
                <TextInput
                    placeholder="Email"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={values.email}
                    onChangeText={(text) => changeHandler("email", text)}
                    style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: theme.colors.surface, color: theme.colors.textPrimary }, touched.email && errors.email ? { borderColor: theme.colors.error } : ""]}
                    onEndEditing={() => validateHandler("email", values.email)}
                />
                {errors.email && touched.email ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.email}</Text> : ""}
                <TextInput
                    placeholder="Password"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={values.password}
                    onChangeText={(text) => changeHandler("password", text)}
                    secureTextEntry
                    style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: theme.colors.surface, color: theme.colors.textPrimary }, touched.password && errors.password ? { borderColor: theme.colors.error } : ""]}
                    onEndEditing={() => validateHandler("password", values.password)}
                />
                {errors.password && touched.password ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.password}</Text> : ""}
                <TextInput
                    placeholder="Confirm Password"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={values.confirmPassword}
                    onChangeText={(text) => changeHandler("confirmPassword", text)}
                    secureTextEntry
                    style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: theme.colors.surface, color: theme.colors.textPrimary }, touched.confirmPassword && errors.confirmPassword ? { borderColor: theme.colors.error } : ""]}
                    onEndEditing={() => validateHandler("confirmPassword", values.confirmPassword)}
                />
                {errors.confirmPassword && touched.confirmPassword ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.confirmPassword}</Text> : ""}
                <ButtonCustom
                    text="Register"
                    background={[styles.button, { backgroundColor: theme.colors.accent }]}
                    textColor={[styles.buttonText, { color: theme.colors.textOnPrimary }]}
                    onPress={submitHandler}
                    icon="key"
                    iconColor={theme.colors.textOnPrimary}
                    iconSize={20}
                />
                <Pressable onPress={() => navigation.goBack()}>
                    <Text style={[styles.link, { color: theme.colors.link }]}>Already have an account? Go to login</Text>
                </Pressable>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingBottom: 120,
        height: "100%",
        gap: 20,
        justifyContent: "center"
    },
    input: {
        padding: 10,
        borderRadius: 15,
        borderWidth: 1
    },
    link: {
        textAlign: "center",
        fontSize: 12
    },
    loginText: {
        textAlign: "center",
        fontSize: 10,
        marginBottom: 20,
        marginTop: -20
    },
    logoCtr: {
        flexDirection: "row",
        gap: 5,
        justifyContent: "center",
        alignItems: "baseline"
    },
    logoL: {
        fontSize: 50,
        fontWeight: 900,
    },
    logoR: {
        fontSize: 50,
        fontWeight: 900,
    },
    button: {
        paddingVertical: 14
    },
    buttonText: {
        fontWeight: 700
    },
    error: {
        fontSize: 10,
        marginTop: -10,
        textAlign: "center"
    }
})