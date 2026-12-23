import { createContext } from "react";

const AuthContext = createContext({
    auth: null,
    onLogin(email, password) {},
    onLogout() {},
    onRegister(email, password) {},
    isAuthenticated: false,
    isPending: false,
    user: {},
    userProfile: {},
    updateUserProfile(display_name, avatar_url) {},
    isSessionLoaded: false
});

export default AuthContext;