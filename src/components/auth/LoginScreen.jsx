import { Pressable, View, Text, StyleSheet, TextInput, Keyboard, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from "react-native";
import { useContext, useState } from "react";
import AuthContext from "../../contexts/AuthContext.js";
import ButtonCustom from "../buttons/ButtonCustom.jsx";
import { validate } from "../../utils/validate.js";
import AppContext from "../../contexts/AppContext.js";

const initialValues = {
    email: "",
    password: "",
}

export default function LoginScreen({ navigation }) {
    const { onLogin, isPending } = useContext(AuthContext);
    const [values, setValues] = useState(initialValues);
    const { theme } = useContext(AppContext);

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

            setValues((state) => ({
                ...state,
                password: ""
            }));

            Alert.alert(fieldErrors[Object.keys(fieldErrors)[0]]);
            return
        }

        await onLogin(values.email, values.password);

        Keyboard.dismiss();
        setValues(initialValues);
        setTouched({});
        setErrors({});
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
            {isPending ? <ActivityIndicator size="large" /> : ""}
            <View style={styles.logoCtr}>
                <Text style={[styles.logoL, { color: theme.colors.primary }]}>Catch</Text>
                <Text style={{ color: theme.colors.textPrimary }}>the</Text>
                <Text style={[styles.logoR, { color: theme.colors.accent }]}>World</Text>
            </View>

            <Text style={[styles.loginText, { color: theme.colors.textPrimary }]}>Login to continue</Text>
            <TextInput
                placeholder="Email"
                placeholderTextColor={theme.colors.textSecondary}
                value={values.email}
                onChangeText={(text) => changeHandler("email", text)}
                onEndEditing={() => validateHandler("email", values.email)}
                style={[styles.input, { borderColor: theme.colors.textSecondary, backgroundColor: theme.colors.surface, color: theme.colors.textPrimary }, touched.email && errors.email ? { borderColor: theme.colors.error } : ""]}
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
            <ButtonCustom
                text="Login"
                background={[styles.button, { backgroundColor: theme.colors.accent }]}
                textColor={[styles.buttonText, { color: theme.colors.textOnPrimary }]}
                onPress={submitHandler}
                icon="login"
                iconColor={theme.colors.textOnPrimary}
                iconSize={20}
            />
            <Pressable onPress={() => navigation.navigate("Register")}>
                <Text style={[styles.link, { color: theme.colors.link }]}>Don't have an account? Go to register</Text>
            </Pressable>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingBottom: 50,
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
        fontWeight: 900
    },
    logoR: {
        fontSize: 50,
        fontWeight: 900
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