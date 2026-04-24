import { toast } from "react-toastify";

const baseStyle = {
    style: {
        background: "#ffffff",
        color: "#1e293b",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: "sans-serif",
        wordBreak: "break-word",
        whiteSpace: "pre-wrap",
        lineHeight: "1.5",
        padding: "16px"
    }
};

const successStyle = {
    ...baseStyle,
    style: {
        ...baseStyle.style,
        borderLeft: "4px solid #6366f1"
    }
};

const errorStyle = {
    ...baseStyle,
    style: {
        ...baseStyle.style,
        borderLeft: "4px solid #f87171"
    }
};

export const showToast = (message, type = "success") => {
    if (type === "success") {
        toast.success(message, successStyle);
    } else {
        toast.error(message, errorStyle);
    }
};