import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { Landing } from "./pages/Landing";
import { Dashboard } from "./pages/Dashboard";
import { CourseDetails } from "./pages/CourseDetails";
import { LessonView } from "./pages/LessonView";
import { Quiz } from "./pages/Quiz";
import { SkillMatrix } from "./pages/SkillMatrix";
import { Recommendations } from "./pages/Recommendations";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Tutor } from "./pages/Tutor";

import { AdminUserManagement } from "./pages/AdminUserManagement";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Landing />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/course/:courseId" element={<CourseDetails />} />
                        <Route path="/lesson/:lessonId" element={<LessonView />} />
                        <Route path="/quiz" element={<Quiz />} />
                        <Route path="/tutor" element={<Tutor />} />
                        <Route path="/skills" element={<SkillMatrix />} />
                        <Route path="/recommendations" element={<Recommendations />} />
                    </Route>

                    {/* Admin/Teacher Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']} />}>
                        <Route path="/manage" element={<AdminDashboard />} />
                    </Route>

                    {/* Admin Only Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                        <Route path="/manage/users" element={<AdminUserManagement />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
