import { cn } from "./Button";
import { motion } from "framer-motion";

export const ProgressBar = ({ value, max = 100, className, color = "bg-primary" }) => {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    return (
        <div className={cn("h-2.5 w-full bg-slate-200 rounded-full overflow-hidden", className)}>
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={cn("h-full rounded-full", color)}
            />
        </div>
    );
};
