import { Navbar } from "./Navbar";
import { motion } from "framer-motion";

export const Layout = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {children}
                </motion.div>
            </main>
            <footer className="border-t border-slate-200 bg-white py-8 mt-auto">
                <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
                    <p>© 2024 SmartLearn AI. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};
