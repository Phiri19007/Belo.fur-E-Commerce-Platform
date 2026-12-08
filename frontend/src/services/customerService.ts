import api from "./api";

import type {
    CustomerPagination,
    CustomerRecord,
} from "../types/customer.types";

export const customerService = {
    getCustomers: async (
        page = 1
    ): Promise<CustomerPagination> => {
        const response = await api.get(
            "/v1/admin/customers",
            {
                params: { page },
            }
        );

        return response.data;
    },

    verifyEmail: async (
        id: number
    ): Promise<CustomerRecord> => {
        const response = await api.patch(
            `/v1/admin/customers/${id}/verify-email`
        );

        return response.data.data ?? response.data;
    },
};