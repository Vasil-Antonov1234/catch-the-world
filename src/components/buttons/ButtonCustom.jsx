import { Pressable, Text, StyleSheet, View, ActivityIndicator } from "react-native";
import { Icon } from "react-native-paper";

export default function ButtonCustom({
    text,
    textColor,
    background,
    onPress,
    icon = null,
    iconSize = null,
    iconColor = null,
    iconBack = null,
    isPending = false
}) {
    return (
        <Pressable
            style={({ pressed }) => [styles.container, background, pressed && styles.pressed, isPending && styles.pressed]}
            onPress={onPress}
            disabled={isPending}
        >
            <View style={styles.buttonContentCtr}>
                {icon ? <Icon source={icon} size={iconSize} color={iconColor} /> : ""}
                {isPending ? <ActivityIndicator size="small" color={textColor.color}/> : <Text style={textColor}>{text}</Text>}
                {iconBack ? <Icon source={iconBack} size={iconSize} color={iconColor} /> : ""}
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 12,
        alignItems: 'center',
    },
    pressed: {
        opacity: 0.7,
    },
    buttonContentCtr: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10
    }
})