
import { create } from "zustand";
import type { ToastType } from "../components/Toast";

interface ToastState {
    message: string;
    type: ToastType;
    visible: boolean;

    showToast: (message: string, type?: ToastType) => void;
    hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
    message: "",
    type: "success",
    visible: false,

    showToast: (message, type = "success") => {
        set({
            message,
            type,
            visible: true,
        });
    },

    hideToast: () => {
        set({
            visible: false,
        });
    },
}));
