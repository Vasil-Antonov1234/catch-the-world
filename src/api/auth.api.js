import { auth } from "./api.js";
import { getErrorMessage } from "../utils/error.util.js";

export async function register(email, password, fullName) {

    try {
        const result = await auth.post("/signup", {
            email,
            password,
            data: {
                display_name: fullName
            }
        });

        return result.data;
    } catch (error) {
        console.log(getErrorMessage(error));
        throw error;
    };
};

export async function login(email, password) {

    try {
        const result = await auth.post("/token?grant_type=password", {
            email,
            password
        });

        return result.data;
    } catch (error) {
        console.log(getErrorMessage(error));
        throw error;
    };
};

export async function logout(token) {

    try {
        await auth.post("/logout", null, { headers: { Authorization: `Bearer ${token}` } });
    } catch (error) {
        console.log(getErrorMessage(error));
        throw error;
    };
};

export async function verifyPassword(email, password) {
    const result = await auth.post("/token?grant_type=password", {
        email,
        password
    });

    return result.data.access_token;
};

export async function changePassword(newPassword, accessToken) {
    const result = await auth.put(
        "/user",
        { password: newPassword },
        {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );
};