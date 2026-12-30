import { api, storage } from "./api.js";
import { convertDate } from "../utils/convertDate.js";

export async function create(values) {
    try {
        const response = await api.post("/trips", {
            ...values,
            startdate: convertDate(values.startdate, true),
            enddate: convertDate(values.enddate, true)
        });
        return response.data;
    } catch (error) {
        throw error;
    };
};

export async function uploadImage(file, fileName) {

    try {
        const bytes = await file.arrayBuffer();

        const result = await storage.post(`/trips/${fileName}`, bytes, {
            headers: {
                "Content-Type": "image/jpeg"
            }
        })

        const publicUrl = `${storage.defaults.baseURL}/public/trips/${fileName}`;

        return publicUrl;
    } catch (error) {
        throw error;
    };
};

export async function getAll(userId) {
    try {
        const result = await api.get("/trips", {
            params: {
                user_id: `eq.${userId}`,
                order: "created_at.desc"
            }
        });

        return result.data;
    } catch (error) {
        throw error;
    };
};

export async function getPublic() {

    try {
        const result = await api.get("/trips", {
            params: {
                is_public: "eq.true",
                order: "created_at.desc"
            }
        })

        return result.data;
    } catch (error) {
        throw error;
    };
}

export async function getMyPublic(userId) {
    try {
        const result = await api.get("/trips", {
            params: {
                user_id: `eq.${userId}`,
                is_public: `eq.${true}`
            }
        });

        return result.data;
    } catch (error) {
        throw error;
    };
};

export async function getVisited(userId) {
    const today = convertDate(new Date(Date.now()));
    const converdedDate = convertDate(today, true);

    try {
        const result = await api.get("/trips", {
            params: {
                user_id: `eq.${userId}`,
                startdate: `lte.${converdedDate}`
            }
        });

        return result.data;
    } catch (error) {
        throw error;
    };
}

export async function getById(placeId) {
    try {
        const result = await api.get(`/trips`, {
            params: {
                id: `eq.${placeId}`,
                select: "*,profiles(display_name,avatar_url)"
            }
        });

        if (!result.data[0]) {
            return null;
        };

        result.data[0].startdate = convertDate(result.data[0].startdate);
        result.data[0].enddate = convertDate(result.data[0].enddate);

        return result.data[0] ?? null;
    } catch (error) {
        throw error;
    };
};

export async function deleteById(id) {
    try {
        await api.delete('/trips', {
            params: { id: `eq.${id}` }
        });
    } catch (error) {
        throw error;
    };
};

export async function updateById(id, values) {

    try {
        const result = await api.patch('/trips', {
            name: values.name,
            location: values.location,
            poster: values.poster,
            description: values.description,
            rating: values.rating,
            startdate: convertDate(values.startdate, true),
            enddate: convertDate(values.enddate, true),
            latitude: values.latitude,
            longitude: values.longitude
        }, {
            params: { id: `eq.${id}` }
        });

        return result.data;
    } catch (error) {
        throw error;
    };
};

export async function changeIsPublic(tripId, state) {

    try {
        await api.patch(
            `/trips?id=eq.${tripId}`,
            { is_public: state },
            { headers: { Prefer: "return=representation" } }
        );
    } catch (error) {
        throw error
    }

}

export async function getBySearchQuery(query) {

    try {
        const result = await api.get("/trips", {
            params: {
                or: `(name.ilike.*${query}*,location.ilike.*${query}*)`,
                is_public: `eq.${true}`
            }
        });

        return result.data;
    } catch (error) {
        throw error;
    };
};

export async function getBySearchQueryMyTrips(query, userId) {

    try {
        const result = await api.get("/trips", {
            params: {
                or: `(name.ilike.*${query}*,location.ilike.*${query}*)`,
                user_id: `eq.${userId}`
            }
        });

        return result.data;
    } catch (error) {
        throw error;
    };
};