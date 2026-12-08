
import {
    CheckCircle,
    XCircle,
    AlertTriangle,
    Info,
    X,
} from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

interface ToastProps {
    message: string;
    visible: boolean;
    type?: ToastType;
    onClose?: () => void;
}

const toastConfig = {
    success: {
        icon: CheckCircle,
        color: "text-emerald-400",
    },
    error: {
        icon: XCircle,
        color: "text-red-400",
    },
    warning: {
        icon: AlertTriangle,
        color: "text-amber-400",
    },
    info: {
        icon: Info,
        color: "text-blue-400",
    },
};

function Toast({
    message,
    visible,
    type = "success",
    onClose,
}: ToastProps) {
    const { icon: Icon, color } = toastConfig[type];

    return (
        <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl transition-all duration-300 z-50 flex items-center space-x-3 max-w-sm ${
                visible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-20 opacity-0 pointer-events-none"
            }`}
        >
            <Icon className={`w-4 h-4 ${color} shrink-0`} />

            <span className="text-xs font-medium flex-1">
                {message}
            </span>

            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close notification"
                    className="text-slate-400 hover:text-white"
                >
                    <X className="w-4 h-4" />
                </button>
            )}
        </div>
    );
}

export default Toast;
