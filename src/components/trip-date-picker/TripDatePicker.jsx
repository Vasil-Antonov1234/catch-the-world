import { useContext, useState } from 'react';
import { Modal, View, Text, Pressable, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AppContext from '../../contexts/AppContext.js';

export default function TripDatePicker({ onConfirm, onCancel }) {
    const [date, setDate] = useState(new Date());
    const { theme } = useContext(AppContext);

    function onAndroidChange(event, selectedDate) {
        if (event?.type === 'dismissed') {
            onCancel();
            return;
        }

        if (selectedDate) {
            onConfirm(selectedDate);
        }
    }

    function onIOSChange(_event, selectedDate) {
        if (selectedDate) {
            setDate(selectedDate);
        }
    }

    if (Platform.OS === 'android') {
        return (
            <DateTimePicker
                value={date}
                mode="date"
                minimumDate={new Date()}
                onValueChange={onAndroidChange}
                onDismiss={onCancel}
            />
        );
    }

    return (
        <Modal transparent animationType="slide" onRequestClose={onCancel}>
            <View style={styles.backdrop}>
                <View style={[styles.sheet, { backgroundColor: theme.colors.surface }]}>
                    <DateTimePicker
                        value={date}
                        mode="date"
                        display="spinner"
                        themeVariant="light"
                        minimumDate={new Date()}
                        onValueChange={onIOSChange}
                    />
                    <View style={styles.buttons}>
                        <Pressable style={[styles.cancelButton, { borderColor: theme.colors.primary }]} onPress={onCancel}>
                            <Text style={[styles.cancelText, { color: theme.colors.primary }]}>Cancel</Text>
                        </Pressable>
                        <Pressable style={[styles.confirmButton, { backgroundColor: theme.colors.accent }]} onPress={() => onConfirm(date)}>
                            <Text style={[styles.confirmText, { color: theme.colors.textOnPrimary }]}>Plan trip</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 16,
        paddingBottom: 32,
    },
    buttons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
    },
    cancelText: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    confirmButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    confirmText: {
        fontWeight: 'bold',
        fontSize: 16,
    },
});