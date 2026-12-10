
import axios from "axios";

const API_ORIGIN = import.meta.env.VITE_API_URL || (
    import.meta.env.DEV ? "http://localhost:5000" : ""
);
const API_URL = `${API_ORIGIN}/api/students`;

const studentApi = axios.create({
    baseURL: API_URL,
    withCredentials: true
});

export const getAllStudents = async () => {
    const response = await studentApi.get("/");
    return response.data;
};

export const createStudent = async (studentData) => {
    const response = await studentApi.post("/", studentData);
    return response.data;
};

export const getStudentById = async (id) => {
    const response = await studentApi.get(`/${id}`);
    return response.data;
};

export const updateStudentById = async (id, studentData) => {
    const response = await studentApi.put(`/${id}`, studentData);
    return response.data;
};

export const deleteStudentById = async (id) => {
    const response = await studentApi.delete(`/${id}`);
    return response.data;
};

export const registerStudent = async (studentData) => {
    const response = await studentApi.post("/register", studentData);
    return response.data;
};

export const loginStudent = async (data) => {
    const response = await studentApi.post("/login", data);
    return response.data;
};

export const getProfile = async () => {
    const response = await studentApi.get("/profile");
    return response.data;
};

export const getSessionStatus = async () => {
    const response = await studentApi.get("/session");
    return response.data;
};

export const logoutStudent = async () => {
    const response = await studentApi.post("/logout");
    return response.data;
};

