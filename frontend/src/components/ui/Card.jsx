import { cn } from "./Button";
import { motion } from "framer-motion";

export const Card = ({ className, children, animate = false, ...props }) => {
    const Component = animate ? motion.div : "div";

    return (
        <Component
            className={cn("card p-6", className)}
            whileHover={animate ? { y: -5 } : undefined}
            {...props}
        >
            {children}
        </Component>
    );
};
