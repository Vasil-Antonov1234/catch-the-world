import { View, TextInput, Pressable, Text, StyleSheet, Keyboard } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useContext } from "react";
import AppContext from "../../contexts/AppContext.js";

export default function SearchInput({
    value = "",
    onChangeText = () => { },
    placeholder = "",
    onSubmitEditing = () => { },
    onSetIsSearch = () => { },
    onRefreshHandler = () => { }
}) {

    const { theme } = useContext(AppContext);
    
    function clearHandler() {
        onChangeText("");
        onRefreshHandler();
        onSetIsSearch(false);
        Keyboard.dismiss();
    };

    return (
        <View style={[styles.container, {borderColor: theme.colors.textSecondary, backgroundColor: theme.colors.surface}]}>
            <Ionicons
                name="search"
                size={20}
                color={theme.colors.textSecondary}
                style={{ marginRight: 8 }}
            />
            <TextInput
                style={[styles.input, { color: theme.colors.textPrimary }]}
                value={value}
                onChangeText={(text) => onChangeText(text)}
                placeholder={placeholder}
                placeholderTextColor={theme.colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                onSubmitEditing={({ nativeEvent: { text } }) => onSubmitEditing(text)}
            />
            {value.length > 0 && (
                <Pressable onPress={clearHandler} hitSlop={10}>
                    <Text style={[styles.clear, { color: theme.colors.textSecondary }]}>✕</Text>
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        paddingHorizontal: 14,
        marginHorizontal: 16,
        marginVertical: 10,
        borderWidth: 1
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 12
    },
    clear: {
        fontSize: 16,
        paddingLeft: 8,
    },
});