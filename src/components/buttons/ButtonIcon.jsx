import { IconButton, MD3Colors } from 'react-native-paper';

export default function ButtonIcon({placeId, onPress, icon, mode, color, size, style, isPending = false}) {

    if (isPending) {
        return "";
    };

    return (
        <IconButton
            icon={icon}
            iconColor={color}
            size={size}
            onPress={() => onPress(placeId)}
            mode={mode}
            style={style}
        />
    );
};