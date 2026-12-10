
import axios from "axios";

const API_ORIGIN = import.meta.env.VITE_API_URL || (
    import.meta.env.DEV ? "http://localhost:5000" : ""
);
const API_URL = `${API_ORIGIN}/api/ai/ask`;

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
            `Request failed: ${error.response?.status || "Cannot connect to backend"}`,
            { cause: error }
        );
    }
};
