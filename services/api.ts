import axios from "axios";
import { toast } from "sonner";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://bento-api.chromatics.ai/api";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor for authentication and offline check
api.interceptors.request.use(
  (config) => {
    // In client components, check for offline status and auth
    if (typeof window !== "undefined") {
      // Check if offline
      if (!navigator.onLine) {
        toast.error("You're offline. Please check your connection.");
        return Promise.reject(new Error("No internet connection"));
      }

      const token = ManageAuthToken.getToken(); // This already includes "Bearer " prefix
      if (token) {
        config.headers.Authorization = token;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Add response interceptor to handle network errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If the server responds with 401, the token is expired or invalid - trigger logout
    if (error.response?.status === 401 && typeof window !== "undefined") {
      // Listener: context/auth/auth-context.tsx
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      return Promise.reject(error);
    }

    // Check if it's a network error (no response from server)
    if (typeof window !== "undefined" && !navigator.onLine) {
      toast.error("You're offline. Please check your connection.");
    } else if (error.message === "Network Error" || !error.response) {
      toast.error("Network error. Please check your connection.");
    }
    return Promise.reject(error);
  },
);
