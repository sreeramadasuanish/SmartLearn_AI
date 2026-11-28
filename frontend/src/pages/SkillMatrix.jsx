import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Card } from "../components/ui/Card";
import { ProgressBar } from "../components/ui/ProgressBar";
import { Badge } from "../components/ui/Badge";
import { Award, Zap, BookOpen, ArrowRight, Star, GraduationCap, CheckCircle2 } from "lucide-react";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

export const SkillMatrix = () => {
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userGoal, setUserGoal] = useState(user?.learningGoal || localStorage.getItem('user_learning_goal') || '');

    useEffect(() => {
        const fetchSkills = async () => {
            try {
                const response = await fetch("http://localhost:8080/recommendations/all", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    setSkills(data);
                }
            } catch (error) {
                console.error("Error fetching skills:", error);
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchSkills();
    }, [token]);

    const handleGoalChange = (newGoal) => {
        setUserGoal(newGoal);
        localStorage.setItem('user_learning_goal', newGoal);
        // Async persist to profile
        fetch("http://localhost:8080/users/profile", {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ learningGoal: newGoal }),
        }).catch(console.error);
    };

    const handleContinueLearning = (lessonId) => {
        if (lessonId) navigate(`/lesson/${lessonId}`);
    };

    // DERIVED FILTERED DATA
    const filteredSkills = userGoal
        ? skills.filter(s => s.category === userGoal)
        : skills;

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-[calc(100vh-100px)]">
                    <LoadingSpinner />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="max-w-6xl mx-auto space-y-8 pb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] ring-1 ring-slate-200">
                                <GraduationCap size={10} />
                                <span>Mastery Tracking</span>
                            </div>

                            {/* INLINE GOAL SELECTOR */}
                            <select
                                value={userGoal}
                                onChange={(e) => handleGoalChange(e.target.value)}
                                className="bg-white border-slate-200 text-slate-900 text-[10px] font-bold uppercase tracking-widest rounded-full py-1 px-3 focus:ring-1 focus:ring-primary cursor-pointer ring-1 ring-slate-200"
                            >
                                <option value="">Global Path</option>
                                <option value="SCHOOL">School Curriculum</option>
                                <option value="ENGINEERING">Engineering</option>
                                <option value="PROFESSIONAL">Professional</option>
                            </select>
                        </div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">Skills Matrix</h1>
                        <p className="text-slate-500 mt-1">
                            {userGoal ? `Tracking progress for ${userGoal} curriculum.` : "Global overview of your competencies across all paths."}
                        </p>
                    </div>
                </div>

                {/* Summary Stats (SCOPED TO FILTERED) */}
                {filteredSkills.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="p-4 border-indigo-100 bg-indigo-50/50">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Skills Started</h3>
                                <Zap className="h-4 w-4 text-indigo-500" />
                            </div>
                            <div className="text-2xl font-black text-slate-900">
                                {filteredSkills.filter(s => s.progressPercentage > 0).length}
                                <span className="text-sm font-medium text-slate-400 ml-1">/ {filteredSkills.length}</span>
                            </div>
                        </Card>
                        <Card className="p-4 border-emerald-100 bg-emerald-50/50">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600">Avg. Mastery</h3>
                                <Star className="h-4 w-4 text-emerald-500" />
                            </div>
                            <div className="text-2xl font-black text-slate-900">
                                {Math.round(filteredSkills.reduce((acc, curr) => acc + curr.progressPercentage, 0) / (filteredSkills.length || 1))}%
                            </div>
                        </Card>
                        <Card className="p-4 border-amber-100 bg-amber-50/50">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600">Expertise Level</h3>
                                <Award className="h-4 w-4 text-amber-500" />
                            </div>
                            <div className="text-2xl font-black text-slate-900">
                                {filteredSkills.filter(s => s.level === 'Expert' || s.progressPercentage >= 80).length}
                                <span className="text-sm font-medium text-slate-400 ml-1">Expert</span>
                            </div>
                        </Card>
                    </div>
                )}

                {filteredSkills.length === 0 ? (
                    <Card className="text-center py-12">
                        <Award className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900">No courses in this path</h3>
                        <p className="text-slate-500 mt-2">Try switching your goal or check back later.</p>
                    </Card>
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
                        {filteredSkills.map((skill) => (
                            <div key={skill.courseId} className="flex flex-wrap md:flex-nowrap items-center p-6 hover:bg-slate-50/50 transition-colors gap-6">
                                {/* Course Info */}
                                <div className="flex-1 min-w-[200px]">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <h3 className="font-bold text-slate-900">{skill.courseTitle}</h3>
                                        <Badge variant="outline" className="text-[9px] h-4 py-0 uppercase border-slate-200 bg-slate-50 text-slate-500">
                                            {skill.category}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-slate-400 font-medium">Last active in: {skill.nextLessonTitle || 'End of course'}</p>
                                </div>

                                {/* Progress Section */}
                                <div className="hidden md:flex flex-col w-48 space-y-1.5">
                                    <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-500">
                                        <span>Progress</span>
                                        <span className="text-indigo-600">{Math.round(skill.progressPercentage)}%</span>
                                    </div>
                                    <ProgressBar value={skill.progressPercentage} className="h-2 bg-slate-100" />
                                    <div className="text-[9px] text-slate-400 font-bold uppercase">{skill.completedLessons} / {skill.totalLessons} Lessons</div>
                                </div>

                                {/* Level Badge */}
                                <div className="hidden lg:block w-28">
                                    <Badge
                                        variant={skill.level === 'Expert' ? 'default' : skill.level === 'Intermediate' ? 'secondary' : 'outline'}
                                        className="w-full justify-center h-8 text-[10px] font-black uppercase tracking-wider shadow-sm"
                                    >
                                        {skill.level}
                                    </Badge>
                                </div>

                                {/* Action Button */}
                                <div className="min-w-[140px] w-full md:w-auto">
                                    {skill.progressPercentage < 100 ? (
                                        <button
                                            onClick={() => handleContinueLearning(skill.nextLessonId)}
                                            className="w-full flex items-center justify-center space-x-2 bg-indigo-600 text-white h-10 px-6 rounded-xl hover:bg-indigo-700 transition-all text-sm font-bold shadow-md shadow-indigo-100"
                                        >
                                            <BookOpen className="h-4 w-4" />
                                            <span>{skill.progressPercentage === 0 ? 'Start' : 'Continue'}</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    ) : (
                                        <div className="w-full flex items-center justify-center space-x-2 bg-emerald-50 text-emerald-700 h-10 px-6 rounded-xl border border-emerald-100 text-sm font-bold">
                                            <CheckCircle2 className="h-4 w-4" />
                                            <span>Mastered</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Secondary View (Explore) - only if filtered */}
                {userGoal && skills.some(s => s.category !== userGoal) && (
                    <div className="pt-10 border-t border-slate-100 opacity-60 hover:opacity-100 transition-opacity">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em]">Explore Other Paths</h2>
                            <Button variant="ghost" size="sm" onClick={() => handleGoalChange('')} className="text-xs h-8">View Global Progress</Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {skills.filter(s => s.category !== userGoal).slice(0, 3).map(skill => (
                                <Card key={skill.courseId} className="p-4 flex items-center justify-between border-dashed bg-slate-50/50">
                                    <div>
                                        <p className="font-bold text-slate-700 text-sm truncate w-40">{skill.courseTitle}</p>
                                        <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest">{skill.category}</p>
                                    </div>
                                    <Button size="sm" variant="outline" className="h-8 text-xs border-slate-200" onClick={() => handleGoalChange(skill.category)}>Switch</Button>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};
