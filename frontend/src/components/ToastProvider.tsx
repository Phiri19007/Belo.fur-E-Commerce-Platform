import { useEffect } from "react";

import Toast from "./Toast";
import { useToastStore } from "../stores/toastStore";

function ToastProvider() {
    const message = useToastStore((state) => state.message);
    const type = useToastStore((state) => state.type);
    const visible = useToastStore((state) => state.visible);
    const hideToast = useToastStore((state) => state.hideToast);

    useEffect(() => {
        if (!visible) return;

        const timer = window.setTimeout(() => {
            hideToast();
        }, 3000);

        return () => window.clearTimeout(timer);
    }, [visible, message, type, hideToast]);

    return (
        <Toast
            message={message}
            type={type}
            visible={visible}
            onClose={hideToast}
        />
    );
}

export default ToastProvider;
