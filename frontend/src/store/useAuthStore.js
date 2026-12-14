import { create } from "zustand";
import { axiosInstance, BACKEND_URL } from "../lib/axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const BASE_URL = BACKEND_URL || "/";

export const useAuthStore = create((set, get) => ({

    authUser: null,
    onlineUsers: [],
    isCheckingAuth: true,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdateProfile: false,
    socket: null,

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get("/auth/check");
            const user = res.data;

            // Do not treat an HTML fallback page (or any malformed response) as
            // an authenticated user when the API URL is configured incorrectly.
            if (!user || typeof user !== "object" || !user.id) {
                throw new Error("Invalid authentication response");
            }

            set({ authUser: user });
            get().connectSocket();
        } catch (error) {
            if (error.response?.status !== 401) {
                console.error("Error in authCheck: ", error);
            }
            set({ authUser: null });
        } finally {
            set({ isCheckingAuth: false });
        }
    },

    signup: async (data) => {
        set({ isSigningUp: true });

        try {
            await axiosInstance.post("/auth/register", data);
            toast.success("Account created sucessfully!")
            return true

        } catch (error) {
            toast.error(error.response?.data?.message || "Unable to create account")
            console.error("Error in signup:", error);
            return false
        } finally {
            set({ isSigningUp: false });
        }
    },

    login: async (data) => {
        set({ isLoggingIn: true });

        try {
            const res = await axiosInstance.post("/auth/login", data);
            set({ authUser: res.data.data })
            toast.success("Login sucessfully!")
            get().connectSocket()

        } catch (error) {
            toast.error(error.response?.data?.message || "Unable to login account")
            console.error("Error in login:", error);
            return false
        } finally {
            set({ isLoggingIn: false });
        }
    },

    logout: async () => {

        try {
            await axiosInstance.post("/auth/logout");
            set({ authUser: null })
            toast.success("Logout sucessfully!")
            get().disconnectSocket()
        } catch (error) {
            toast.error(error.response?.data?.message || "Unable to logout account")
            console.error("Error in logout:", error);
        }
    },

    updateProfile: async (data) => {
        set({ isUpdateProfile: true })

        try {
            const res = await axiosInstance.put("/auth/update-profile", data);
            set({ authUser: res.data.data });
            toast.success("Profile updated successfully");
        } catch (error) {
            console.error("Error in update profile:", error);
            toast.error(error.response?.data?.message || "Unable to update profile");
        } finally {
            set({ isUpdateProfile: false })
        }
    },

    connectSocket: () => {
        const { authUser } = get();
        if (!authUser || get().socket?.connected) {
            return
        }

        const socket = io(BASE_URL, {
            withCredentials: true,
            autoConnect: false
        })

        socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error.message);
        });

        socket.connect()
        set({ socket })

        socket.on("getOnlineUsers", (userIds) => {
            set({ onlineUsers: userIds })
        })
    },

    disconnectSocket: () => {
        get().socket?.disconnect();
        set({ socket: null, onlineUsers: [] });
    }
}));
