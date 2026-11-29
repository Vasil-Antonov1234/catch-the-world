import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import colors from "../../theme/colors.js";

// <TextInput
//     style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue, color: theme.colors.textPrimary }, touched.name && errors.name ? { borderColor: theme.colors.error } : ""]}
//     value={values.name}
//     onChangeText={(text) => changeHandler("name", text)}
//     placeholder="Enter destination name"
//     placeholderTextColor="#9CA3AF"
//     onEndEditing={() => validateHandler("name", values.name)}
// />


export default function SearchInput({ value = "", onChangeText = () => {}, placeholder = "" }) {
    return (
        <View style={styles.container}>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={(text) => onChangeText(text)}
                placeholder={placeholder}
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
            />
            {value.length > 0 && (
                <Pressable onPress={() => onChangeText("")} hitSlop={10}>
                    <Text style={styles.clear}>✕</Text>
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderRadius: 12,
        paddingHorizontal: 14,
        marginHorizontal: 16,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: colors.textSecondary,
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 16,
        color: colors.textPrimary,
    },
    clear: {
        fontSize: 16,
        color: colors.textSecondary,
        paddingLeft: 8,
    },
});