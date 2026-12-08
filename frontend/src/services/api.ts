
import axios from "axios";
import { tokenStorage } from "./tokenStorage";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

// REQUEST INTERCEPTOR
api.interceptors.request.use(
    (config) => {
        const token = tokenStorage.get();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }


        return config;
    },
    (error) => {
     
        return Promise.reject(error);
    }
);

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
    (response) => {


        return response;
    },

    (error) => {


        if (error.response?.status === 401) {
            tokenStorage.remove();

            window.dispatchEvent(
                new Event("auth:unauthorized")
            );
        }

        return Promise.reject(error);
    }
);

export default api;
