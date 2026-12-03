import { useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { useContext } from 'react';
import AppContext from '../../contexts/AppContext.js';
import { convertDate } from '../../utils/convertDate.js';

const MIN_DAYS = 1;
const MAX_DAYS = 60;

function formatDate(date) {
    return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function PickDurationModal({ startDate, onConfirm, onCancel }) {
    const [days, setDays] = useState(1);
    const { theme } = useContext(AppContext);

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + days - 1);

    return (
        <Modal transparent animationType="fade" onRequestClose={onCancel}>
            <View style={styles.backdrop}>
                <View style={[styles.box, { backgroundColor: theme.colors.surface }]}>
                    <Text style={[styles.title, { color: theme.colors.textPrimary }]}>How long will you stay?</Text>

                    <View style={styles.stepper}>
                        <Pressable
                            style={[styles.stepButton, { backgroundColor: theme.colors.primary }]}
                            onPress={() => setDays((d) => Math.max(MIN_DAYS, d - 1))}
                        >
                            <Text style={[styles.stepText, { color: theme.colors.textOnPrimary }]}>-</Text>
                        </Pressable>
                        <Text style={[styles.daysText, { color: theme.colors.textPrimary }]}>
                            {days} {days === 1 ? 'day' : 'days'}
                        </Text>
                        <Pressable
                            style={[styles.stepButton, { backgroundColor: theme.colors.primary }]}
                            onPress={() => setDays((d) => Math.min(MAX_DAYS, d + 1))}
                        >
                            <Text style={[styles.stepText, { color: theme.colors.textOnPrimary }]}>+</Text>
                        </Pressable>
                    </View>

                    <Text style={[styles.range, { color: theme.colors.textSecondary }]}>
                        {formatDate(startDate)} - {formatDate(endDate)}
                    </Text>

                    <View style={styles.buttons}>
                        <Pressable style={[styles.cancelButton, { borderColor: theme.colors.primary }]} onPress={onCancel}>
                            <Text style={[styles.cancelText, { color: theme.colors.primary }]}>Cancel</Text>
                        </Pressable>
                        <Pressable style={[styles.confirmButton, { backgroundColor: theme.colors.accent }]} onPress={() => onConfirm({days, startDate: convertDate(startDate), endDate: convertDate(endDate)})}>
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
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    box: {
        width: '100%',
        borderRadius: 16,
        padding: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        marginTop: 20,
    },
    stepButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepText: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    daysText: {
        minWidth: 90,
        textAlign: 'center',
        fontSize: 18
    },
    range: {
        marginTop: 16,
        textAlign: 'center',
        fontSize: 14
    },
    buttons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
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