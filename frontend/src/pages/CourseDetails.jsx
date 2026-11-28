import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Breadcrumbs } from "../components/layout/Breadcrumbs";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { BookOpen, ChevronRight, PlayCircle } from "lucide-react";
import api from "../services/api";

export const CourseDetails = () => {
    const { courseId } = useParams();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const response = await api.get(`/admin/courses`);
                // Note: In a real app we'd have /api/courses/{id}, for now find in list
                const found = response.data.find(c => c.id === parseInt(courseId));
                setCourse(found);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [courseId]);

    if (loading) return <Layout>Loading...</Layout>;
    if (!course) return <Layout>Course not found</Layout>;

    return (
        <Layout>
            <div className="max-w-5xl mx-auto space-y-8">
                <Breadcrumbs paths={[{ label: course.title }]} />

                <div className="bg-gradient-to-r from-primary to-indigo-600 rounded-3xl p-10 text-white shadow-xl mb-12">
                    <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
                    <p className="text-primary-foreground/90 max-w-2xl text-lg leading-relaxed">
                        {course.description}
                    </p>
                </div>

                <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                        <BookOpen className="mr-3 text-primary" /> Curiculum
                    </h2>

                    {course.modules?.map((module, mIdx) => (
                        <Card key={module.id} className="p-0 overflow-hidden border-slate-200">
                            <div className="bg-slate-50 border-b border-slate-200 p-4 px-6 flex justify-between items-center">
                                <div>
                                    <span className="text-xs font-bold text-primary uppercase tracking-wider block mb-1">Module {mIdx + 1}</span>
                                    <h3 className="text-lg font-bold text-slate-900">{module.title}</h3>
                                </div>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {module.lessons?.map((lesson, lIdx) => (
                                    <div
                                        key={lesson.id}
                                        className="p-4 px-8 flex items-center justify-between hover:bg-slate-50/50 transition-colors group cursor-pointer"
                                        onClick={() => navigate(`/lesson/${lesson.id}`)}
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500 group-hover:bg-primary group-hover:text-white transition-colors">
                                                {lIdx + 1}
                                            </div>
                                            <span className="font-medium text-slate-700 group-hover:text-slate-900">{lesson.title}</span>
                                        </div>
                                        <div className="flex items-center text-slate-400 group-hover:text-primary">
                                            <span className="text-xs font-semibold mr-2 opacity-0 group-hover:opacity-100 transition-opacity uppercase">Start Lesson</span>
                                            <PlayCircle size={20} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </Layout>
    );
};
