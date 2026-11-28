import { cn } from "./Button";

export const Badge = ({ className, variant = "default", children, ...props }) => {
    const variants = {
        default: "bg-primary/10 text-primary",
        success: "bg-green-100 text-green-700",
        warning: "bg-orange-100 text-orange-700",
        error: "bg-red-100 text-red-700",
    };

    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                variants[variant],
                className
            )}
            {...props}
        >
            {children}
        </span>
    );
};
