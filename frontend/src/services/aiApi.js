
import axios from "axios";

const API_URL = "http://localhost:5000/api/ai/ask";

export const askAI = async (question) => {
    try {
        const response = await axios.post(
            API_URL,
            { question },
            {
                withCredentials: true
            }
        );

        return response.data;

    } catch (error) {
        console.error("AI API Error:", error);

        throw new Error(
            error.response?.data?.message ||
            `Request failed: ${error.response?.status || "Cannot connect to backend"}`
        );
    }
};
