import { Alert } from "react-native";
import { api, storage } from "./api.js";
import { getErrorMessage } from "../utils/error.util.js";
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
        Alert.alert(getErrorMessage(error));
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
        Alert.alert(getErrorMessage(error));
    };
};

export async function getAll(userId) {
    try {
        const result = await api.get("/trips", {
            params: {
                user_id: `eq.${userId}`
            }
        });

        return result.data;
    } catch (error) {
        Alert.alert(getErrorMessage(error));
    };
};

export async function getPublic() {
    
    try {
        const result = await api.get("/trips", {
            params: {
                is_public: "eq.true"
            }
        })

        return result.data;
    } catch (error) {
        Alert.alert(getErrorMessage(error));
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
        Alert.alert(getErrorMessage(error));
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
        Alert.alert(getErrorMessage(error));
    };
}

export async function getById(id) {
    try {
        const result = await api.get(`/trips`, {
            params: {id: `eq.${id}`}
        });

        result.data[0].startdate = convertDate(result.data[0].startdate);
        result.data[0].enddate = convertDate(result.data[0].enddate);

        return result.data[0] ?? null;
    } catch (error) {
        Alert.alert(getErrorMessage(error));
    };
};

export async function deleteById(id) {
    try {
        await api.delete('/trips', {
            params: {id: `eq.${id}`}
        });
    } catch (error) {
        Alert.alert(getErrorMessage(error));
    };
};

export async function updateById(id, values) {
    
    try {
        const result = await api.put('/trips', {
            ...values,
            startdate: convertDate(values.startdate, true),
            enddate: convertDate(values.enddate, true)
        }, {
            params: {id: `eq.${id}`}
        });

        return result.data;
    } catch (error) {
        Alert.alert(getErrorMessage(error));
    };
};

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
        Alert.alert(getErrorMessage(error));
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
        Alert.alert(getErrorMessage(error));
    };
};