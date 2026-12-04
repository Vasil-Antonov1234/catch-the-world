import { View, TextInput, Pressable, Text, StyleSheet, Keyboard } from "react-native";
import colors from "../../theme/colors.js";
import { Ionicons } from "@expo/vector-icons";

export default function SearchInput({
    value = "",
    onChangeText = () => { },
    placeholder = "",
    onSubmitEditing = () => { },
    onSetIsSearch = () => { },
    onRefreshHandler = () => { }
}) {
    function clearHandler() {
        onChangeText("");
        onRefreshHandler();
        onSetIsSearch(false);
        Keyboard.dismiss();
    };

    return (
        <View style={styles.container}>
            <Ionicons
                name="search"
                size={20}
                color={colors.textSecondary}
                style={{ marginRight: 8 }}
            />
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={(text) => onChangeText(text)}
                placeholder={placeholder}
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                onSubmitEditing={({ nativeEvent: { text } }) => onSubmitEditing(text)}
            />
            {value.length > 0 && (
                <Pressable onPress={clearHandler} hitSlop={10}>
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
        fontSize: 12,
        color: colors.textPrimary,
    },
    clear: {
        fontSize: 16,
        color: colors.textSecondary,
        paddingLeft: 8,
    },
});