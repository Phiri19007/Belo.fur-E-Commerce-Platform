import api from "./api";

import type {
    AuthResponse,
    LoginCredentials,
    RegisterData,
} from "../types/auth.types";

import type { ApiResponse } from "../types/api.types";
import type { User } from "../types/user.types";

const authService = {
    register: async (
        data: RegisterData
    ): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>(
            "/auth/register",
            data
        );

        return response.data;
    },


login: async (
    credentials: LoginCredentials
): Promise<AuthResponse> => {

    console.log("🔐 Attempting login:", credentials.email);

    try {
        const response = await api.post<AuthResponse>(
            "/auth/login",
            credentials
        );

        console.log("✅ Login successful:", response.data);

        return response.data;

    } catch (error) {
        console.error("❌ Login service failed:", error);

        throw error;
    }
},


    logout: async (): Promise<ApiResponse<null>> => {
        const response = await api.post<ApiResponse<null>>(
            "/auth/logout"
        );

        return response.data;
    },

    getMe: async (): Promise<ApiResponse<User>> => {
        const response = await api.get<ApiResponse<User>>(
            "/auth/me"
        );

        return response.data;
    },
};

export default authService;
