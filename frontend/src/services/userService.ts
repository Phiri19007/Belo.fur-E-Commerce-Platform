
import api from "./api";

import type {
    User,
    UpdateProfileData,
} from "../types/user.types";

import type { ApiResponse } from "../types/api.types";

const userService = {
    getProfile: async (): Promise<ApiResponse<User>> => {
        const response = await api.get<ApiResponse<User>>(
            "/auth/me"
        );

        return response.data;
    },

    updateProfile: async (
        data: UpdateProfileData
    ): Promise<ApiResponse<User>> => {
        const response = await api.put<ApiResponse<User>>(
            "/auth/profile",
            data
        );

        return response.data;
    },

    changePassword: async (data: {
        current_password: string;
        password: string;
        password_confirmation: string;
    }): Promise<ApiResponse<null>> => {
        const response = await api.put<ApiResponse<null>>(
            "/auth/change-password",
            data
        );

        return response.data;
    },
};

export default userService;
