import { Pressable, View, Text, StyleSheet, TextInput, Keyboard, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from "react-native";
import colors from "../../theme/colors.js";
import { useContext, useState } from "react";
import ButtonPrimary from "../buttons/ButtonPrimary.jsx";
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
            console.log(fieldErrors);

            setValues((state) => ({
                ...state,
                password: ""
            }));

            return
        }

        await onLogin(values.email, values.password);

        Keyboard.dismiss();
        setValues(initialValues);
        setTouched({});
        setErrors({});
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "position"} style={styles.container} contentContainerStyle={styles.container}>
            {isPending ? <ActivityIndicator size="large" /> : ""}
            <View style={styles.logoCtr}>
                <Text style={styles.logoL}>Catch</Text>
                <Text style={styles.LogoM}>the</Text>
                <Text style={styles.logoR}>World</Text>
            </View>

            <Text style={styles.loginText}>Login to continue</Text>
            <TextInput
                placeholder="Email"
                value={values.email}
                onChangeText={(text) => changeHandler("email", text)}
                onEndEditing={() => validateHandler("email", values.email)}
                style={[styles.input, touched.email && errors.email  ? { borderColor: theme.colors.error } : ""]}
            />
            {errors.email && touched.email ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.email}</Text> : ""}
            <TextInput
                placeholder="Password"
                value={values.password}
                onChangeText={(text) => changeHandler("password", text)}
                secureTextEntry
                style={[styles.input, touched.password && errors.password ? { borderColor: theme.colors.error } : ""]}
                onEndEditing={() => validateHandler("password", values.password)}
            />
            {errors.password && touched.password ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.password}</Text> : ""}
            <ButtonCustom text="Login" background={styles.button} textColor={styles.buttonText} onPress={submitHandler} />
            <Pressable onPress={() => navigation.navigate("Register")}>
                <Text style={styles.link}>Don't have an account? Go to register</Text>
            </Pressable>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        height: "100%",
        backgroundColor: colors.background,
        gap: 20,
        justifyContent: "center"
    },
    input: {
        padding: 10,
        borderRadius: 15,
        borderColor: colors.textSecondary,
        borderWidth: 1,
        backgroundColor: colors.surface
    },
    link: {
        textAlign: "center",
        color: "blue",
        fontSize: 10
    },
    loginText: {
        textAlign: "center",
        color: colors.textPrimary,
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
        color: colors.primary
    },
    LogoM: {
        color: colors.textPrimary
    },
    logoR: {
        fontSize: 50,
        fontWeight: 900,
        color: colors.accent
    },
    button: {
        backgroundColor: colors.accent,
        paddingVertical: 14
    },
    buttonText: {
        color: colors.textOnPrimary,
        fontWeight: 700
    },
    error: {
        fontSize: 10,
        marginTop: -10,
        textAlign: "center"
    }
})