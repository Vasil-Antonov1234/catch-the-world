import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import { setAccessToken } from '../api/api.js';
import { Alert } from 'react-native';
import { getErrorMessage } from '../utils/error.util.js';

export default function useSecureState(key, initialValues) {
    const [state, setState] = useState(initialValues);

    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {

        (async () => {
            try {
                const storedState = await SecureStore.getItemAsync(key);

                if (storedState !== null) {
                    const parsedState = JSON.parse(storedState);
                    setState(parsedState);

                    if (parsedState?.access_token) {
                        setAccessToken(parsedState.access_token);
                    };

                };

            } catch (error) {
                console.log("Fail to load from SecureStore", error);
                Alert.alert(getErrorMessage(error));
            } finally {
                setIsLoaded(true);
            }
        })()

    }, [key]);

    useEffect(() => {
        if (!isLoaded) return;

        (async () => {
            try {

                if (state === null || state === undefined) {
                    await SecureStore.deleteItemAsync(key);
                } else {
                    await SecureStore.setItemAsync(key, JSON.stringify(state));
                }

                // await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                // await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                // await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Keyboard_Press);
            } catch (error) {
                console.log("Fail to save SecureStore", error);
                Alert.alert(getErrorMessage(error));
            };
        })()

    }, [key, state, isLoaded]);

    return [state, setState, isLoaded];
}