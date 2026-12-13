import axios from "axios"

const isDevelopment = import.meta.env.MODE === "development"
export const BACKEND_URL = isDevelopment
    ? "http://localhost:5000"
    : import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "") || ""

export const axiosInstance = axios.create({
    baseURL: BACKEND_URL ? `${BACKEND_URL}/api` : "/api",
    withCredentials: true
})