import { View, Text, StyleSheet, ScrollView, TextInput, Image, Pressable, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Keyboard, UIManager, Dimensions } from 'react-native';
import ButtonCustom from '../components/buttons/ButtonCustom.jsx';
import colors from '../theme/colors.js';
import { useContext, useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Icon } from 'react-native-paper';
import RatingSlider from '../components/rating-slider/RatingSlider.jsx';
import { tripsApi } from '../api/index.js';
import TripDatePicker from '../components/trip-date-picker/TripDatePicker.jsx';
import PickDurationModal from '../components/pick-duration-modal/PickDurationModal.jsx';
import * as ImagePicker from "expo-image-picker";
import ImagePreview from '../components/image-preview/ImagePreview.jsx';
import { File } from 'expo-file-system';
import ButtonIcon from '../components/buttons/ButtonIcon.jsx';
import * as Location from 'expo-location';
import AppContext from '../contexts/AppContext.js';
import { useHeaderHeight } from '@react-navigation/elements';
import { getErrorMessage } from '../utils/error.util.js';
import { convertDate } from '../utils/convertDate.js';
import { validate } from '../utils/validate.js';

const initialValues = {
    name: "",
    poster: null,
    location: "",
    rating: 0,
    description: "",
    startdate: null,
    enddate: null,
    latitude: null,
    longitude: null
};

export default function ManageTripScreen({ navigation, route }) {

    const [values, setValues] = useState(initialValues);
    const [selectedDate, setSelectedDate] = useState(null);
    const [isShowModal, setIsShowModal] = useState(false);
    const [isShowDurationModal, setIsShowDurationModal] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const headerHeight = useHeaderHeight();
    const { theme, setBannerTextHandler, setBannerStyleHandler, setBannerIconHandler } = useContext(AppContext);
    const scrollRef = useRef(null);
    const scrollYRef = useRef(0);

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const tripId = route.params?.tripId;

    const startDate = convertDate(values.startdate);

    useEffect(() => {
        if (tripId) {
            (async () => {
                try {
                    const tripData = await tripsApi.getById(tripId);
                    setValues(tripData);
                } catch (error) {
                    Alert.alert(getErrorMessage(error));
                }
            })();
        }
    }, [tripId]);

    // useLayoutEffect(() => {
    //     navigation.setOptions({
    //         headerLeft: isPending ? () => null : undefined,
    //         gestureEnabled: !isPending,
    //     });
    // }, [navigation, isPending]);

    // function descriptionScrollHandler() {
    //     setTimeout(() => {
    //         scrollRef.current?.scrollToEnd({ animated: true });
    //     }, 80);
    // }

    function inputScrollHandler(y = 0) {
        setTimeout(() => {
            const step = 280;
            let nextY = Math.max(0, scrollYRef.current + step);

            if (y < 450) {
                nextY = scrollYRef.current
            }

            scrollRef.current?.scrollTo({ y: nextY, animated: true });
        }, 80);
    }

    function FocusedFieldPositionHandler(fieldName, event) {
        const node = event?.nativeEvent?.target;

        if (!node) {
            return;
        }

        UIManager.measureInWindow(node, (x, y, width, height) => {
            const screenHeight = Dimensions.get('window').height;
            const positionData = {
                field: fieldName,
                y: Number(y.toFixed(1))
            };

            inputScrollHandler(positionData.y)
        });
    }

    const keyboardVerticalOffset = Platform.OS === 'ios' ? headerHeight : 0;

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

    function setDateHandler(selectedDate) {
        setIsShowModal(false);
        setSelectedDate(selectedDate);

        setIsShowDurationModal(true);
    };

    function cancelPlanning() {
        setSelectedDate(null);
        setIsShowDurationModal(false);
    };

    function confirmDateHandler({ days, startDate, endDate }) {

        changeHandler("startdate", startDate);
        changeHandler("enddate", endDate);

        const errorsField = validate(values);
        setErrors(errorsField);

        setIsShowDurationModal(false);
        setSelectedDate(null);
        setTouched((state) => ({
            ...state,
            date: false
        }))
    };

    async function pickFromGalleryHandler() {
        Keyboard.dismiss();

        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert("Permission to access gallery is required!");
            return;
        };

        setIsPending(true);

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            quality: 0.7,
        });

        setIsPending(false);

        if (result.canceled) {
            return;
        };

        changeHandler("poster", result.assets[0].uri);

    };

    async function pickFromCameraHandler() {
        Keyboard.dismiss();

        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission to access the camera is required!');
            return;
        }

        try {
            setIsPending(true);

            let result = await ImagePicker.launchCameraAsync({
                allowsEditing: false,
                quality: 0.7,
            });

            if (result.canceled) {
                setIsPending(false);
                return;
            };

            changeHandler("poster", result.assets[0].uri);
        } catch (error) {
            Alert.alert("Could not open the camera. You can choose a photo from the gallery instead.");
        } finally {
            setIsPending(false);
        };
    };

    function cancelImageHandler() {

        if (isPending) {
            return;
        };

        Keyboard.dismiss();

        changeHandler("poster", null);
    };

    async function useLocationHandler() {
        Keyboard.dismiss();

        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
            // setErrorMsg('Permission to access location was denied');
            Alert.alert('Permission to access location was denied');
            return;
        };

        setIsPending(true);

        const location = await Location.getCurrentPositionAsync({});

        const latitude = location.coords.latitude;
        const longitude = location.coords.longitude;

        const reversedLocation = await Location.reverseGeocodeAsync({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude
        });

        changeHandler("location", `${reversedLocation[0].country}, ${reversedLocation[0].region}`);
        changeHandler("latitude", latitude);
        changeHandler("longitude", longitude);
        setIsPending(false);
    };

    function setDatesHandler() {
        Keyboard.dismiss();
        setIsShowModal(true);
    };


    async function submitHandler() {
        const fieldErrors = validate(values);
        setErrors(fieldErrors);
        setTouched((state) => ({
            ...state,
            date: true
        }))

        if (Object.keys(fieldErrors).length > 0 || isPending) {
            return;
        };

        setIsPending(true);

        try {
            let imageUrl = values.poster;

            if (imageUrl && imageUrl.startsWith("file://")) {

                const file = new File(imageUrl);
                const fileName = `${values.startdate}-${values.enddate}-${Date.now()}.jpg`;

                imageUrl = await tripsApi.uploadImage(file, fileName);
            };

            if (tripId) {
                await tripsApi.updateById(tripId, {
                    ...values,
                    poster: imageUrl
                });
            } else {
                await tripsApi.create({
                    ...values,
                    poster: imageUrl,
                    sharable: true
                });
            };

            setValues(initialValues);
            setTouched({});
            setErrors({});

            setBannerTextHandler(`${values.name} has been saved successfully`);
            setBannerStyleHandler({ backgroundColor: theme.colors.success, top: "30%", textTransform: "uppercase", fontSize: 12 });
            setBannerIconHandler("check-circle-outline");

            if (navigation.isFocused()) {
                navigation.goBack();
            };

        } catch (error) {
            Alert.alert(getErrorMessage(error));
        } finally {
            setIsPending(false);
        };
    };

    return (
        <KeyboardAvoidingView
            // behavior={Platform.OS === 'ios' ? 'padding' : "height"}
            // keyboardVerticalOffset={keyboardVerticalOffset}
            style={{ flex: 1, paddingBottom: 40 }}
        >
            <ScrollView
                ref={scrollRef}
                onScroll={(e) => {
                    scrollYRef.current = e.nativeEvent.contentOffset.y;
                }}
                scrollEventThrottle={16}
                style={[styles.screen, { backgroundColor: theme.colors.background }]}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustKeyboardInsets
                keyboardDismissMode='interactive'
            >
                <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{tripId ? "Edit Trip" : "Create a Trip"}</Text>
                <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{tripId ? "Edit the details of your trip." : "Add the main details for your next destination."}</Text>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Place name</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue, color: theme.colors.textPrimary }, touched.name && errors.name ? { borderColor: theme.colors.error } : ""]}
                        value={values.name}
                        onChangeText={(text) => changeHandler("name", text)}
                        placeholder="Enter destination name"
                        placeholderTextColor="#9CA3AF"
                        editable={!isPending}
                        onEndEditing={() => validateHandler("name", values.name)}
                    />
                    {errors.name && touched.name ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.name}</Text> : ""}
                </View>
                <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Poster</Text>
                    <View style={[styles.posterCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue }]}>

                        {/* Image */}
                        <View style={styles.posterCtr}>
                            {values.poster ?
                                <ImagePreview imageUri={values.poster} onCancel={cancelImageHandler} /> :
                                <Icon source="image" size={240} color={theme.colors.backgroundDarck} />}
                        </View>
                        <View style={styles.buttonsCtr}>
                            <ButtonCustom
                                text="Camera"
                                background={[styles.posterButton, { backgroundColor: theme.colors.LightBlue }]}
                                textColor={[styles.posterButtonText, { color: theme.colors.primary }]}
                                icon="camera"
                                iconSize={20}
                                iconColor={colors.primary}
                                onPress={pickFromCameraHandler}
                                isPending={isPending}
                            />
                            <ButtonCustom
                                text="Gallery"
                                background={[styles.posterButton, { backgroundColor: theme.colors.LightBlue }]}
                                textColor={[styles.posterButtonText, { color: theme.colors.primary }]}
                                icon="image"
                                iconSize={20}
                                iconColor={colors.primary}
                                onPress={pickFromGalleryHandler}
                                isPending={isPending}
                            />
                        </View>
                        <View>
                            <Text style={[styles.text, { color: theme.colors.backgroundDarck }]}>or</Text>
                        </View>
                        <View>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue, color: theme.colors.textPrimary }]}
                                value={values.poster}
                                onChangeText={(text) => changeHandler("poster", text)}
                                placeholder="Image URL"
                                placeholderTextColor="#9CA3AF"
                                editable={!isPending}
                                onEndEditing={() => validateHandler("poster", values.name)}
                                onFocus={(event) => {
                                    FocusedFieldPositionHandler('poster', event)
                                }}
                            />
                            {errors.poster && touched.poster ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.poster}</Text> : ""}
                        </View>
                    </View>
                </View>

                {/* Location */}
                <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Location</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue, color: theme.colors.textPrimary }, touched.location && errors.location ? { borderColor: theme.colors.error } : ""]}
                        value={values.location}
                        onChangeText={(text) => changeHandler("location", text)}
                        placeholder="Enter location"
                        placeholderTextColor="#9CA3AF"
                        onEndEditing={() => validateHandler("location", values.location)}
                        editable={!isPending}
                        onFocus={(event) => {
                            FocusedFieldPositionHandler('location', event);
                        }}
                    />
                    {errors.location && touched.location ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.location}</Text> : ""}
                    <View style={styles.setLocationCtr}>
                        <Text style={[styles.text, { color: theme.colors.backgroundDarck }]}>or use my current location</Text>
                        <ButtonIcon
                            icon={{ uri: "https://cdn-icons-png.flaticon.com/512/5654/5654592.png" }}
                            color={theme.colors.primary}
                            mode={"contained"}
                            size={30}
                            onPress={useLocationHandler}
                            isPending={isPending}
                        />
                    </View>
                </View>

                {/* Rating */}
                <View style={styles.field}>
                    <RatingSlider value={values.rating} onChange={(text) => changeHandler("rating", text)} isPending={isPending} />
                </View>

                {/* Description */}
                <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Description</Text>
                    <TextInput
                        style={[styles.input, styles.textArea, { backgroundColor: theme.colors.surface, borderColor: theme.colors.LightBlue, color: theme.colors.textPrimary }]}
                        value={values.description}
                        onChangeText={(text) => changeHandler("description", text)}
                        multiline
                        textAlignVertical="top"
                        placeholder="Enter trip description"
                        placeholderTextColor="#9CA3AF"
                        onFocus={(event) => {
                            FocusedFieldPositionHandler('description', event);
                        }}
                        editable={!isPending}
                    />
                </View>

                {/* Date */}
                <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Dates</Text>
                    <View style={styles.dateField}>
                        <View>
                            <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>Start date</Text>
                            <Text style={[styles.dateText, { color: theme.colors.accent }]}>{values.startdate}</Text>
                        </View>
                        <View>
                            <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>End date</Text>
                            <Text style={[styles.dateText, { color: theme.colors.accent }]}>{values.enddate}</Text>
                        </View>
                    </View>
                    <View style={styles.dateButtonsCtr}>
                        <ButtonCustom
                            text={tripId ? "Edit dates" : "Set dates"}
                            background={[styles.posterButton, { backgroundColor: theme.colors.LightBlue }, touched.date && (errors.startdate || errors.enddate) ? { borderColor: theme.colors.error, borderWidth: 1 } : ""]}
                            textColor={[styles.posterButtonText, { color: theme.colors.primary }]}
                            onPress={setDatesHandler}
                            icon="calendar"
                            iconSize={20}
                            iconColor={theme.colors.primary}
                            isPending={isPending}
                        />
                    </View>
                    {touched.date && (errors.startdate || errors.enddate) ? <Text style={[styles.error, { color: theme.colors.error }]}>{errors.startdate}</Text> : ""}
                </View>

                {isShowModal ? <TripDatePicker onCancel={() => setIsShowModal(false)} onConfirm={setDateHandler} /> : ""}

                {isShowDurationModal ? <PickDurationModal startDate={selectedDate} onCancel={cancelPlanning} onConfirm={confirmDateHandler} /> : ""}

                <View style={styles.buttonsCtr}>
                    <ButtonCustom
                        background={[styles.outlineButton, { borderColor: theme.colors.primary }]}
                        text="Cancel"
                        textColor={[styles.outlineButtonText, { color: theme.colors.primary }]}
                        onPress={() => navigation.goBack()}
                        isPending={isPending}
                    />

                    <ButtonCustom
                        background={[styles.createButton, { backgroundColor: theme.colors.primary }]}
                        text={tripId ? "Update trip" : "Create trip"}
                        textColor={[styles.createButtonText, { color: theme.colors.textOnPrimary }]}
                        onPress={submitHandler}
                        isPending={isPending}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1
    },
    content: {
        padding: 20,
        paddingBottom: 32
    },
    title: {
        fontSize: 28,
        fontWeight: '700'
    },
    subtitle: {
        marginTop: 6,
        marginBottom: 18,
        fontSize: 12
    },
    debugBox: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        marginBottom: 12
    },
    debugText: {
        fontSize: 11
    },
    field: {
        marginBottom: 16
    },
    label: {
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '600'
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15
    },
    textArea: {
        minHeight: 120
    },
    posterCard: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 10
    },
    posterCtr: {
        position: "relative",
        width: "100%",
        height: 240,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center"
    },
    posterImage: {
        minWidth: '100%',
        minHeight: "100%",
        borderRadius: 10,
        position: "absolute"
    },
    buttonsCtr: {
        marginTop: 100,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end"
    },
    posterButton: {
        marginTop: 10,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        paddingHorizontal: 20
    },
    posterButtonText: {
        fontWeight: '600',
        fontSize: 12
    },
    createButton: {
        paddingVertical: 14,
        paddingHorizontal: 24
    },
    createButtonText: {
        fontSize: 15,
        fontWeight: '700'
    },
    outlineButton: {
        borderWidth: 2,
        paddingVertical: 12,
        paddingHorizontal: 24
    },
    outlineButtonText: {
        fontSize: 15,
        fontWeight: '700',
    },
    dateButtonsCtr: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center"
    },
    text: {
        fontSize: 12,
        textAlign: "center"
    },
    setLocationCtr: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center"
    },
    dateLabel: {
        fontSize: 8,
        fontWeight: '300',
        textTransform: 'uppercase',
        textAlign: 'center'
    },
    dateText: {
        fontSize: 10,
        fontWeight: '700'
    },
    dateField: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    error: {
        fontSize: 10,
        marginTop: 4,
        textAlign: "center"
    }
});