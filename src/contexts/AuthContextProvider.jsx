import { useContext, useEffect, useState, useRef } from "react"
import { getErrorMessage } from "../utils/error.util.js";
import AuthContext from "./AuthContext.js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppContext from "./AppContext.js";
import { authApi, profileApi } from "../api/index.js";
import { Alert } from "react-native";
import useSecureState from "../hooks/useSecureState.js";
import { auth, setAccessToken, setAuthHandlers } from "../api/api.js";
// import { refresh } from "@react-native-community/netinfo";

export default function AuthContextProvider({ children }) {
    const [session, setSession, isSessionLoaded] = useSecureState("auth", null);
    const [isPending, setIsPending] = useState(false);
    const [userProfile, setUserProfile] = useState({});
    const { clearWishlist, resetTheme } = useContext(AppContext);

    const sessionRef = useRef(null);
    sessionRef.current = session;

    useEffect(() => {
        setAuthHandlers({
            refresh: async () => {
                const current = sessionRef.current;

                if (!current?.refresh_token) {
                    throw new Error("No refresh token");
                };

                try {
                    const response = await auth.post("/token?grant_type=refresh_token", {
                        refresh_token: current?.refresh_token,
                    });

                    if (!response.data?.access_token) {
                        throw new Error("No access token in refresh response");
                    };

                    sessionRef.current = response.data;
                    setSession(response.data);
                    setAccessToken(response.data.access_token);

                    return response.data.access_token;
                } catch (error) {
                    console.log("refresh failed:", error.response?.status, error.response?.data, error.message);
                    throw error
                }

            },
            onExpired: onLogout
        });
    }, []);

    useEffect(() => {
        (async() => {
            if (session?.user?.user_metadata?.sub) {
                const userProfileData = await profileApi.getById(session.user.user_metadata.sub)
                setUserProfile(userProfileData);
            }
        })()
    }, [session?.user?.user_metadata?.sub])

    function updateUserProfile(display_name = null, avatar_url = null) {
        
        if (display_name) {
            setUserProfile((state) => ({
                ...state,
                display_name
            }));
        };

        if (avatar_url || avatar_url === null) {
            setUserProfile((state) => ({
                ...state,
                avatar_url
            }));
        };

    };

    async function onLogin(email, password) {
        setIsPending(true);

        try {
            const result = await authApi.login(email, password);

            setSession(result);
            setAccessToken(result.access_token);
        } catch (error) {
            Alert.alert("Login fail", getErrorMessage(error));
        } finally {
            setIsPending(false);
        };
    };

    async function onLogout(deleteAccount) {

        try {
            
            if (deleteAccount !== "Delete Account") {
                await authApi.logout(session.access_token);
            };

            await AsyncStorage.removeItem("wishList");
            await AsyncStorage.removeItem("manualDarkTheme");
        } catch (error) {
            Alert.alert("Logout fail", getErrorMessage(error));
        } finally {
            sessionRef.current = null;
            setSession(null);
            clearWishlist();
            resetTheme();
            setAccessToken(null);
        };
    };

    async function onRegister(email, password, fullName) {
        setIsPending(true);

        try {

            const result = await authApi.register(email, password, fullName);

            setSession(result);
            setAccessToken(result.access_token);
        } catch (error) {
            Alert.alert("Register fail", getErrorMessage(error));
        } finally {
            setIsPending(false);
        };
    }

    const isAuthenticated = !!session?.access_token;

    const AuthContextValues = {
        onLogin,
        onLogout,
        onRegister,
        isAuthenticated,
        auth: session,
        isSessionLoaded,
        isPending,
        user: session?.user?.user_metadata,
        userProfile,
        updateUserProfile
    };

    return (
        <AuthContext.Provider value={AuthContextValues}>
            {children}
        </AuthContext.Provider>
    )
}