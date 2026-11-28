import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Brain, ChevronDown, Shield, UserCircle, Settings, Check } from "lucide-react";
import { cn } from "../ui/Button";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../../context/AuthContext";

export const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isRoleOpen, setIsRoleOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const roleMenuRef = useRef(null);

    const links = [
        { name: "Dashboard", href: "/dashboard" },
        { name: "Skills", href: "/skills" },
        { name: "Path", href: "/recommendations" },
    ];

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (roleMenuRef.current && !roleMenuRef.current.contains(event.target)) {
                setIsRoleOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const getCurrentMode = () => {
        if (location.pathname.startsWith('/manage/users')) return "Admin Panel";
        if (location.pathname.startsWith('/manage')) return "Management Console";
        return "Student View";
    };

    const roles = [
        { name: "Student View", href: "/dashboard", icon: <UserCircle size={14} />, color: "text-slate-600", bg: "bg-slate-50", allowed: ['ADMIN', 'TEACHER', 'STUDENT'] },
        { name: "Management Console", href: "/manage", icon: <Settings size={14} />, color: "text-indigo-600", bg: "bg-indigo-50", allowed: ['ADMIN', 'TEACHER'] },
        { name: "Admin Panel", href: "/manage/users", icon: <Shield size={14} />, color: "text-rose-600", bg: "bg-rose-50", allowed: ['ADMIN'] },
    ];

    const currentModeName = getCurrentMode();

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    <Link to="/" className="flex items-center space-x-2">
                        <div className="bg-primary/10 p-2 rounded-lg">
                            <Brain className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex items-baseline font-bold text-xl tracking-tight">
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-600 mr-1">SmartLearn</span>
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-600">AI</span>
                        </div>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center space-x-6">
                        <div className="flex items-center space-x-4 border-r border-slate-200 pr-6 mr-2">
                            {links.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.href}
                                    className={cn(
                                        "nav-link text-sm font-medium",
                                        location.pathname === link.href && "active text-primary"
                                    )}
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </div>

                        {user && (user.role === 'ADMIN' || user.role === 'TEACHER') && (
                            <div className="relative" ref={roleMenuRef}>
                                <button
                                    onClick={() => setIsRoleOpen(!isRoleOpen)}
                                    className="flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition-all text-xs font-bold text-slate-700 shadow-sm"
                                >
                                    <span className="text-slate-400 font-normal uppercase tracking-wider mr-1 text-[10px]">Mode</span>
                                    <span>{currentModeName}</span>
                                    <ChevronDown size={14} className={cn("transition-transform duration-200", isRoleOpen && "rotate-180")} />
                                </button>

                                <AnimatePresence>
                                    {isRoleOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden py-1"
                                        >
                                            {roles.filter(r => r.allowed.includes(user.role)).map((role) => (
                                                <button
                                                    key={role.name}
                                                    onClick={() => {
                                                        navigate(role.href);
                                                        setIsRoleOpen(false);
                                                    }}
                                                    className={cn(
                                                        "w-full flex items-center justify-between px-4 py-2.5 text-xs font-bold transition-all hover:bg-slate-50",
                                                        currentModeName === role.name ? "bg-slate-50 text-slate-900" : "text-slate-500"
                                                    )}
                                                >
                                                    <div className="flex items-center space-x-3">
                                                        <div className={cn("p-1.5 rounded-lg", role.bg, role.color)}>
                                                            {role.icon}
                                                        </div>
                                                        <span>{role.name}</span>
                                                    </div>
                                                    {currentModeName === role.name && <Check size={14} className="text-primary" />}
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {user ? (
                            <div className="flex items-center space-x-4 pl-4">
                                <div className="flex flex-col items-end">
                                    <span className="text-xs font-bold text-slate-900">{user.username}</span>
                                    <button onClick={logout} className="text-[10px] font-bold text-slate-400 hover:text-rose-500 uppercase tracking-widest transition-colors">
                                        Logout
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">
                                    Log in
                                </Link>
                                <Link to="/register" className="btn-primary px-4 py-2 text-sm rounded-lg shadow-md shadow-primary/20 hover:shadow-primary/30">
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {isOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            {/* Mobile Nav */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden border-t border-slate-200 bg-white"
                    >
                        <div className="container mx-auto px-4 py-4 space-y-4">
                            <div className="flex flex-col space-y-1">
                                {links.map((link) => (
                                    <Link
                                        key={link.name}
                                        to={link.href}
                                        className={cn(
                                            "block px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-primary transition-all font-semibold",
                                            location.pathname === link.href && "bg-primary/5 text-primary"
                                        )}
                                        onClick={() => setIsOpen(false)}
                                    >
                                        {link.name}
                                    </Link>
                                ))}
                            </div>

                            {user && (user.role === 'ADMIN' || user.role === 'TEACHER') && (
                                <div className="pt-2">
                                    <div className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Switch View</div>
                                    <div className="grid grid-cols-1 gap-2">
                                        {roles.filter(r => r.allowed.includes(user.role)).map((role) => (
                                            <button
                                                key={role.name}
                                                onClick={() => {
                                                    navigate(role.href);
                                                    setIsOpen(false);
                                                }}
                                                className={cn(
                                                    "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all border",
                                                    currentModeName === role.name
                                                        ? "bg-slate-50 border-slate-200 text-slate-900 ring-1 ring-slate-100"
                                                        : "border-transparent text-slate-500"
                                                )}
                                            >
                                                <div className={cn("p-1.5 rounded-lg", role.bg, role.color)}>
                                                    {role.icon}
                                                </div>
                                                <span className="text-sm font-bold">{role.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {user && (
                                <div className="mt-4 pt-4 border-t border-slate-100 px-4">
                                    <button
                                        onClick={logout}
                                        className="w-full flex items-center justify-center space-x-2 py-3 bg-rose-50 text-rose-600 rounded-xl font-bold text-sm hover:bg-rose-100 transition-colors"
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};
