import { api } from "./api.js";

export async function getByUserAndDestination(userId, destinationId) {
    try {
        const result = await api.get("/ratings", {
            params: {
                user_id: `eq.${userId}`,
                destination_id: `eq.${destinationId}`
            }
        });

        return result.data[0];
    } catch (error) {
        throw error;
    };
};

export async function create(userId, destinatinId, rating) {
    try {
        const result = await api.post("/ratings", {
            user_id: userId,
            destination_id: destinatinId,
            rating
        });

        return result.data;
    } catch (error) {
        throw error;
    };
};

export async function update(userId, destinationId, rating) {
    try {
        const result = await api.patch("/ratings", {
            rating
        }, {
            params: {
                user_id: `eq.${userId}`,
                destination_id: `eq.${destinationId}`
            }
        });

        return result.data;
    } catch (error) {
        throw error;
    };
};

// export async function getRatesCount(destinationId) {
//     try {
//         const result = await api.get("/ratings", {
//             params: {
//                 destination_id: `eq.${destinationId}`
//             }
//         });

//         return result.data;
//     } catch (error) {
//         throw error
//     }
// }

export async function getRatesCount(destinationId) {
    try {
        const result = await api.get("/ratings", {
            params: {
                destination_id: `eq.${destinationId}`,
                select: "id"
            },
            headers: {
                Prefer: "count=exact",
                Range: "0-0"
            }
        });

        const count = Number(
            result.headers["content-range"].split("/")[1]
        );

        return count;
    } catch (error) {
        throw error
    };
};