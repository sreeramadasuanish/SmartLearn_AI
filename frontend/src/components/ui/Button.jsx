import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export const Button = ({
    className,
    variant = "primary",
    size = "md",
    children,
    ...props
}) => {
    const variants = {
        primary: "btn-primary",
        secondary: "btn-secondary",
        ghost: "bg-transparent hover:bg-slate-100 text-slate-700",
        outline: "border-2 border-primary text-primary hover:bg-primary/5",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-6 py-3 text-base",
        lg: "px-8 py-4 text-lg",
    };

    return (
        <button
            className={cn(
                "btn",
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
};
