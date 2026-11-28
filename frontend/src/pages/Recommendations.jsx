import { useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Book, Sparkles, ArrowRight, Brain, Layers, GraduationCap } from "lucide-react";
import { useState, useEffect } from "react";
import api from "../services/api";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";

export const Recommendations = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [coursesRes, recsRes] = await Promise.all([
                    api.get('/admin/courses'),
                    api.get('/recommendations')
                ]);

                setCourses(Array.isArray(coursesRes.data) ? coursesRes.data : []);
                setRecommendations(Array.isArray(recsRes.data) ? recsRes.data : []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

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
            <div className="max-w-7xl mx-auto space-y-10 pb-20">

                {/* Header */}
                <div className="space-y-2">
                    <div className="flex items-center space-x-3 mb-2">
                        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] ring-1 ring-slate-200">
                            <GraduationCap size={10} />
                            <span>Student View</span>
                        </div>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Your Learning Path</h1>
                    <p className="text-slate-500 text-lg">AI-curated recommendations based on your progress and goals.</p>
                </div>

                {/* Hybrid Learning Path Section (Compact) */}
                <div className="space-y-4">
                    <div className="flex items-center space-x-2 border-b border-slate-100 pb-4">
                        <span className="p-2 bg-indigo-50 rounded-lg">
                            <Sparkles size={18} className="text-indigo-600" />
                        </span>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 tracking-tight">AI Recommended Path</h2>
                            <p className="text-slate-500 text-xs">Curated next steps based on your current progress.</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                        {recommendations.length > 0 ? (
                            <>
                                {/* Primary Recommendations */}
                                {recommendations.filter(r => {
                                    const goal = localStorage.getItem('user_learning_goal');
                                    return !goal || r.category === goal;
                                }).map((rec, idx) => (
                                    <div key={idx} className="flex flex-col md:flex-row md:items-center p-5 hover:bg-slate-50 transition-colors gap-4">
                                        <div className="flex-1 min-w-[200px]">
                                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{rec.courseTitle}</div>
                                            <h3 className="font-bold text-lg text-slate-900">
                                                {rec.status === 'COMPLETED' ? "Course Mastered" : rec.nextLessonTitle || "Start Course"}
                                            </h3>
                                            {rec.aiReason && (
                                                <p className="text-xs text-indigo-600 mt-1 italic flex items-center">
                                                    <Sparkles size={10} className="mr-1" /> {rec.aiReason}
                                                </p>
                                            )}
                                        </div>

                                        {rec.status !== 'COMPLETED' ? (
                                            <Button
                                                onClick={() => navigate(`/lesson/${rec.nextLessonId}`)}
                                                className="rounded-lg h-9 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                                            >
                                                {rec.status === 'IN_PROGRESS' ? 'Continue' : 'Start'} <ArrowRight size={14} className="ml-2" />
                                            </Button>
                                        ) : (
                                            <div className="bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-lg border border-emerald-100 text-xs font-bold">
                                                Completed 🎓
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Secondary Recommendations (Explore) */}
                                {recommendations.some(r => {
                                    const goal = localStorage.getItem('user_learning_goal');
                                    return goal && r.category !== goal;
                                }) && (
                                        <div className="p-4 bg-slate-50/50">
                                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Broaden Your Learning</h4>
                                            {recommendations.filter(r => {
                                                const goal = localStorage.getItem('user_learning_goal');
                                                return goal && r.category !== goal;
                                            }).map((rec, idx) => (
                                                <div key={`other-${idx}`} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                                                    <div>
                                                        <div className="text-[10px] text-slate-400">{rec.courseTitle}</div>
                                                        <div className="text-sm font-bold text-slate-700">{rec.nextLessonTitle || "Start Course"}</div>
                                                    </div>
                                                    <Button
                                                        onClick={() => navigate(`/lesson/${rec.nextLessonId}`)}
                                                        variant="ghost"
                                                        className="h-7 text-xs text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        View &rarr;
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                            </>
                        ) : (
                            <div className="p-12 text-center text-slate-400 italic">
                                Start learning a course to see AI recommendations here.
                            </div>
                        )}
                    </div>
                </div>

                {/* Full Catalog (Compact) */}
                <div className="space-y-4">
                    <div className="flex items-center border-b border-slate-100 pb-4">
                        <Book className="mr-3 text-indigo-600" />
                        <h2 className="text-xl font-bold text-slate-900">Full Catalog</h2>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                        {courses?.filter(course => {
                            const goal = localStorage.getItem('user_learning_goal');
                            return !goal || course.category === goal;
                        }).map((course) => (
                            <div key={course.id} className="flex items-center p-4 hover:bg-slate-50 transition-colors gap-6">
                                <div className="p-2 bg-slate-50 rounded-lg">
                                    <Brain className="h-5 w-5 text-slate-400" />
                                </div>

                                <div className="flex-1 min-w-[200px]">
                                    <h3 className="font-bold text-slate-900">{course.title}</h3>
                                    <p className="text-xs text-slate-500 line-clamp-1">{course.description}</p>
                                </div>

                                <div className="hidden sm:flex items-center text-slate-400 text-[10px] font-bold uppercase tracking-wider w-24">
                                    <Layers className="w-3.5 h-3.5 mr-1" />
                                    <span>{course.modules?.length || 0} Modules</span>
                                </div>

                                <Button
                                    variant="outline"
                                    className="rounded-lg h-8 px-4 text-xs font-bold border-slate-200 hover:bg-slate-100"
                                    onClick={() => navigate(`/course/${course.id}`)}
                                >
                                    Explore &rarr;
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
};
