import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            // In a real app, validate token with backend here
            // For now, we decode basic info or just trust presence
            // api.defaults.headers.common["Authorization"] = `Bearer ${token}`; 
            // The interceptor in api.js handles header injection
            const storedUser = localStorage.getItem("user");
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        }
        setLoading(false);
    }, [token]);

    const login = async (username, password) => {
        try {
            const response = await api.post("/auth/login", { username, password });
            const { token, role, username: userField, id } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify({ username: userField, role, id }));

            const userObj = { username: userField, role, id };
            setToken(token);
            setUser(userObj);
            return { success: true, user: userObj };
        } catch (error) {
            console.error("Login failed (Detailed)", error);
            if (error.response) {
                console.error("Response Data:", error.response.data);
                console.error("Response Status:", error.response.status);
            }
            return { success: false, error: error.response?.data?.message || "Login failed" };
        }
    };

    const register = async (username, email, password) => {
        try {
            const response = await api.post("/auth/register", { username, email, password });
            const { token, role, username: userField, id } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify({ username: userField, role, id }));

            const userObj = { username: userField, role, id };
            setToken(token);
            setUser(userObj);
            return { success: true, user: userObj };
        } catch (error) {
            console.error("Registration failed", error);
            return { success: false, error: error.response?.data?.message || "Registration failed" };
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
