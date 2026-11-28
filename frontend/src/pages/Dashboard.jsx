import { useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Book, Target, Award, Sparkles, ArrowRight, Play, Rocket, Brain, Layers, UserCircle } from "lucide-react";
import { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    // SAFE INITIALIZATION
    const [courses, setCourses] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);

    // Selection State
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedModule, setSelectedModule] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);

    // Goal State
    // Goal State
    // ROOT CAUSE: Previous logic might have had a fallback or the Selector component's default behavior was misinterpreted.
    // FIX: Strictly fallback to empty string, NEVER 'SCHOOL'.
    const [userGoal, setUserGoal] = useState(user?.learningGoal || localStorage.getItem('user_learning_goal') || '');

    // NO BLOCKING LOADING STATE
    // We render immediately. data pops in when ready.

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                // SINGLE CRITICAL CALL
                const response = await api.get('/admin/courses');
                const allCourses = Array.isArray(response.data) ? response.data : [];
                setCourses(allCourses);
            } catch (err) {
                console.error("Error fetching courses:", err);
                setCourses([]);
            }
        };
        fetchCourses();
    }, []); // Run once on mount

    // FILTERING LOGIC (Runs whenever courses or goal changes)
    useEffect(() => {
        let matches = courses;

        if (userGoal && courses.length > 0) {
            const filtered = courses.filter(c => c.category === userGoal);
            // FALLBACK: If filtering yields empty, show ALL (Safety)
            if (filtered.length > 0) {
                matches = filtered;
            }
        }
        setFilteredCourses(matches);

        // AUTO-SELECT LOGIC
        // If nothing selected, or selected is not in current view, select first of matches
        if (matches.length > 0) {
            // Only auto-select if we don't have a valid selection from this list? 
            // Simpler: Just always default to first if we have nothing or switching goals.
            const first = matches[0];

            // Only reset if currently null or not in new list
            const currentInList = matches.find(c => c.id === selectedCourse?.id);
            if (!selectedCourse || !currentInList) {
                handleCourseChange(first);
            }
        } else {
            // Handle empty state if absolutely no courses exist
            setSelectedCourse(null);
            setSelectedModule(null);
            setSelectedLesson(null);
        }

    }, [courses, userGoal]);


    const handleCourseChange = (courseOrId) => {
        const course = typeof courseOrId === 'object' ? courseOrId : courses.find(c => c.id === Number(courseOrId));

        setSelectedCourse(course || null);

        if (course?.modules?.length > 0) {
            const firstModule = course.modules[0];
            setSelectedModule(firstModule);
            setSelectedLesson(firstModule.lessons?.[0] || null);
        } else {
            setSelectedModule(null);
            setSelectedLesson(null);
        }
    };

    const handleModuleChange = (moduleId) => {
        const module = selectedCourse?.modules?.find(m => m.id === Number(moduleId));
        setSelectedModule(module);
        setSelectedLesson(module?.lessons?.[0] || null);
    };

    const handleGoalChange = (newGoal) => {
        setUserGoal(newGoal);
        localStorage.setItem('user_learning_goal', newGoal);
        // Async persist, don't block
        api.put('/users/profile', { learningGoal: newGoal }).catch(console.error);
    };


    // RENDER: NEVER RETURN NULL OR SPINNERS
    return (
        <Layout>
            <div className="max-w-7xl mx-auto space-y-8 pb-20">

                {/* ACTION CENTER */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* LEFT: PLAYER */}
                    <Card className="lg:col-span-2 p-10 bg-slate-900 text-white rounded-[2.5rem] border-0 shadow-2xl relative overflow-hidden">
                        {/* Header / Goal Selector */}
                        <div className="relative z-10 space-y-8">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <div className="inline-flex items-center space-x-2 px-3 py-1 bg-primary/20 text-primary-foreground rounded-full text-[10px] font-bold uppercase tracking-[0.2em]">
                                    <Play size={10} fill="currentColor" />
                                    <span>Learning Mode</span>
                                </div>

                                {/* INLINE GOAL SELECTOR */}
                                <select
                                    value={userGoal}
                                    onChange={(e) => handleGoalChange(e.target.value)}
                                    className="bg-white/10 text-white border-0 text-[10px] font-bold uppercase tracking-widest rounded-full py-1 px-3 focus:ring-1 focus:ring-primary cursor-pointer"
                                >
                                    <option value="" className="text-slate-900">Select Goal...</option>
                                    <option value="SCHOOL" className="text-slate-900">School Curriculum</option>
                                    <option value="ENGINEERING" className="text-slate-900">Engineering</option>
                                    <option value="PROFESSIONAL" className="text-slate-900">Professional</option>
                                </select>
                            </div>

                            <h1 className="text-4xl font-black tracking-tight">
                                {selectedCourse ? selectedCourse.title : "Welcome to SmartLearn"}
                            </h1>
                            <p className="text-slate-400 text-lg line-clamp-2">
                                {selectedCourse ? selectedCourse.description : "Select a course to begin learning."}
                            </p>

                            {/* CONTROLS */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white/5 p-6 rounded-3xl backdrop-blur-sm ring-1 ring-white/10">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Course</label>
                                    <select
                                        className="w-full bg-slate-800 border-0 text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary"
                                        value={selectedCourse?.id || ''}
                                        onChange={(e) => handleCourseChange(e.target.value)}
                                    >
                                        <option value="" disabled>Select Course</option>
                                        {filteredCourses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Module</label>
                                    <select
                                        className="w-full bg-slate-800 border-0 text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary"
                                        value={selectedModule?.id || ''}
                                        onChange={(e) => handleModuleChange(e.target.value)}
                                        disabled={!selectedCourse?.modules?.length}
                                    >
                                        <option value="" disabled>Select Module</option>
                                        {selectedCourse?.modules?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Lesson</label>
                                    <select
                                        className="w-full bg-slate-800 border-0 text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary"
                                        value={selectedLesson?.id || ''}
                                        onChange={(e) => setSelectedLesson(selectedModule?.lessons?.find(l => l.id === Number(e.target.value)))}
                                        disabled={!selectedModule?.lessons?.length}
                                    >
                                        <option value="" disabled>Select Lesson</option>
                                        {selectedModule?.lessons?.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button
                                    size="lg"
                                    className="rounded-2xl px-10 h-14 text-lg font-bold shadow-lg shadow-primary/20"
                                    onClick={() => navigate(`/lesson/${selectedLesson?.id}`)}
                                    disabled={!selectedLesson}
                                >
                                    Start Lesson <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                                <Button
                                    variant="outline"
                                    className="rounded-2xl px-10 h-14 text-lg font-bold border-white/10 text-white bg-transparent hover:bg-white hover:text-slate-900"
                                    onClick={() => navigate(`/quiz?lessonId=${selectedLesson?.id}`)}
                                    disabled={!selectedLesson}
                                >
                                    Take Quiz
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* RIGHT: Quick Stats (Visual Only) */}
                    <div className="space-y-6">
                        <Card className="p-8 rounded-[2.5rem] bg-indigo-50 border-0 shadow-sm relative overflow-hidden h-full flex flex-col justify-center">
                            <div className="space-y-6">
                                <div className="flex items-center space-x-4">
                                    <div className="p-4 bg-white rounded-2xl shadow-sm text-2xl">🎒</div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Active Goal</p>
                                        <p className="text-xl font-black text-slate-900">{userGoal || 'All Courses'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <div className="p-4 bg-white rounded-2xl shadow-sm text-2xl">📚</div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Available Courses</p>
                                        <p className="text-xl font-black text-slate-900">{filteredCourses.length}</p>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* COURSE GRID (Secondary View) */}
                <div className="space-y-6 pt-10 border-t border-slate-200">
                    <h2 className="text-xl font-bold text-slate-500">Available in this path</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-90">
                        {filteredCourses.map(c => (
                            <Card key={c.id} className="p-6 rounded-2xl border border-slate-100 hover:border-primary/50 cursor-pointer" onClick={() => handleCourseChange(c)}>
                                <h3 className="font-bold text-slate-900">{c.title}</h3>
                                <p className="text-xs text-slate-500 mt-2 line-clamp-2">{c.description}</p>
                                <div className="mt-4 text-[10px] font-bold uppercase tracking-wider text-primary">
                                    {c.modules?.length || 0} Modules
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

            </div>
        </Layout>
    );
};
