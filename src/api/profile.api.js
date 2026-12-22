import { api, storage } from "./api.js"

export async function getById(id) {

    try {
        const result = await api.get("/profiles", {
            params: {
                id: `eq.${id}`
            }
        });

        if (!result.data[0]) {
            return null;
        };

        return result.data[0]
    } catch (error) {
        throw (error);
    };
};

export async function uploadAvatar(file, userId) {
    try {
        const bytes = await file.arrayBuffer();
        const path = `${userId}/avatar.jpg`;

        // const formData = new FormData();
        // formData.append("file", {
        //     uri: localUri,
        //     name: "avatar.jpg",
        //     type: "image/jpg"
        // });

        await storage.post(`/avatars/${path}`, bytes, {
            headers: {
                "Content-Type": file.type || "image/jpeg",
                "x-upsert": "true"
            }
        });

        const publicUrl = `${storage.defaults.baseURL}/public/avatars/${path}?t=${Date.now()}`;

        return publicUrl;
    } catch (error) {
        throw error;
    };
};

export async function updateProfile(newValues, userId) {
    try {
        const result = await api.patch("/profiles", newValues, {
            params: {
                id: `eq.${userId}`
            },
            headers: {
                Prefer: "return=representation"
            }
        });

        const updatedProfile = result.data[0];

        if (!updatedProfile) {
            throw new Error("Profile not found");
        };

        return updatedProfile;
    } catch (error) {
        throw error;
    };
};

export async function deleteAvatar(userId) {

    console.log(`/avatars/${userId}/avarat.jpg`)
    try {
        await storage.delete(`/avatars/${userId}/avarat.jpg`);
    } catch (error) {
        console.log(error)
    }
}