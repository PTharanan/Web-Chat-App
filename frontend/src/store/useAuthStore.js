import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useAuthStore = create((set) => ({
    authUser: null,
    onlineUsers: [],
    isCheckingAuth: true,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdateProfile: false,

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get("/auth/check");
            set({ authUser: res.data });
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

        } catch (error) {
            toast.error(error.response?.data?.message || "Unable to login account")
            console.error("Error in login:", error);
            return false
        } finally {
            set({ isLoggingIn: false });
        }
    },

    logout: async (data) => {

        try {
            await axiosInstance.post("/auth/logout");
            set({ authUser: null })
            toast.success("Logout sucessfully!")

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
}));