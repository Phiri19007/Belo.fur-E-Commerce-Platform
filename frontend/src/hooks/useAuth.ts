
import { useAuthStore } from "../stores/authStore";
import { useUserStore } from "../stores/userStore";

export const useAuth = () => {
    const token = useAuthStore((state) => state.token);
    const isAuthenticated = useAuthStore(
        (state) => state.isAuthenticated
    );

    const login = useAuthStore((state) => state.login);
    const logout = useAuthStore((state) => state.logout);
    const register = useAuthStore((state) => state.register);

    const user = useUserStore((state) => state.user);

    return {
        token,
        user,
        isAuthenticated,

        isAdmin: user?.role === "admin",
        isCustomer: user?.role === "customer",

        login,
        logout,
        register,
    };
};
