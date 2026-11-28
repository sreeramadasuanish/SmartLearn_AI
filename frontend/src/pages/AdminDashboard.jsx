import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Plus, BookOpen, Layers, FileText, ChevronRight, Save, Trash2, User, Settings, Upload } from "lucide-react";
import api from "../services/api";

export const AdminDashboard = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeView, setActiveView] = useState('courses'); // courses, modules, lessons

    // Selection state
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedModule, setSelectedModule] = useState(null);

    // Form visibility
    const [showForm, setShowForm] = useState(false);

    // Edit mode
    const [editMode, setEditMode] = useState(false);
    const [editingLesson, setEditingLesson] = useState(null);
    const [editingCourse, setEditingCourse] = useState(null);
    const [editingModule, setEditingModule] = useState(null);

    // Form data
    const [formData, setFormData] = useState({ title: "", description: "", content: "", category: "SCHOOL" });
    const [isExtracting, setIsExtracting] = useState(false);
    const [uploadFileName, setUploadFileName] = useState("");

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadFileName(file.name); // Set file name for display

        const uploadData = new FormData();
        uploadData.append('file', file);
        uploadData.append('title', formData.title || "Untitled Upload");
        if (selectedModule) uploadData.append('moduleId', selectedModule.id);

        setIsExtracting(true);
        try {
            // Ensure api client handles multipart correctly (axios usually detects FormData)
            const response = await api.post('/admin/lessons/upload', uploadData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data && response.data.content) {
                setFormData(prev => ({
                    ...prev,
                    content: response.data.content
                }));
            }
        } catch (error) {
            console.error("Extraction failed", error);
            alert("Failed to extract content from file. Please ensure it is a valid PDF or PPT.");
        } finally {
            setIsExtracting(false);
            // Reset file input value if possible, or just leave it
            e.target.value = null;
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const response = await api.get("/admin/courses");
            const data = Array.isArray(response.data) ? response.data : [];
            setCourses(data);

            // STATE PRESERVATION LOGIC
            // If we have a selected course, we must update the object reference to the new data
            // to ensure nested modules/lessons are fresh.
            if (selectedCourse) {
                const updatedCourse = data.find(c => c.id === selectedCourse.id);
                if (updatedCourse) {
                    setSelectedCourse(updatedCourse); // Update reference, stay on view

                    // Same for module if selected
                    if (selectedModule) {
                        const updatedModule = updatedCourse.modules?.find(m => m.id === selectedModule.id);
                        if (updatedModule) {
                            setSelectedModule(updatedModule); // Update reference
                        } else {
                            // Module was deleted or lost? Fallback safety.
                            // If currently viewing lessons of a deleted module, go back to modules view.
                            if (activeView === 'lessons') {
                                setActiveView('modules');
                                setSelectedModule(null);
                            }
                        }
                    }
                } else {
                    // Course was deleted? Go back to root.
                    setActiveView('courses');
                    setSelectedCourse(null);
                    setSelectedModule(null);
                }
            }
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/courses", {
                title: formData.title,
                description: formData.description,
                category: formData.category || 'SCHOOL' // Default if empty, but UI allows empty
            });
            resetForm();
            fetchCourses();
        } catch (err) { alert("Error creating course"); }
    };

    const handleAddModule = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/admin/courses/${selectedCourse.id}/modules`, { title: formData.title, description: formData.description });
            resetForm();
            fetchCourses();
        } catch (err) { alert("Error adding module"); }
    };

    const handleAddLesson = async (e) => {
        e.preventDefault();
        console.log("Adding lesson to module:", selectedModule?.id);
        try {
            await api.post(`/admin/modules/${selectedModule.id}/lessons`, { title: formData.title, content: formData.content });
            console.log("Lesson added successfully");
            resetForm();
            fetchCourses();
            // STAY ON LESSON VIEW
        } catch (err) {
            console.error("Error adding lesson:", err);
            alert("Error adding lesson");
        }
    };

    const handleUpdateLesson = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/admin/lessons/${editingLesson.id}`, {
                title: formData.title,
                content: formData.content
            });
            resetForm();
            fetchCourses();
            // STAY ON LESSON VIEW - No Navigate
        } catch (err) {
            console.error(err);
            alert("Error updating lesson");
        }
    };

    const handleEditLesson = (lesson) => {
        setEditMode(true);
        setEditingLesson(lesson);
        setFormData({
            title: lesson.title,
            description: "",
            content: lesson.content
        });
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({ title: "", description: "", content: "", category: "" });
        setShowForm(false);
        setEditMode(false);
        setEditingLesson(null);
        setEditingCourse(null);
        setEditingModule(null);
        setUploadFileName("");
    };

    // Delete handlers
    const handleDeleteCourse = async (courseId) => {
        if (!confirm('Delete this course? This will delete all modules and lessons.')) return;
        try {
            await api.delete(`/admin/courses/${courseId}`);
            fetchCourses();
        } catch (err) { alert("Error deleting course"); }
    };

    const handleDeleteModule = async (moduleId) => {
        if (!confirm('Delete this module? This will delete all lessons.')) return;
        try {
            await api.delete(`/admin/modules/${moduleId}`);
            fetchCourses();
        } catch (err) { alert("Error deleting module"); }
    };

    const handleDeleteLesson = async (lessonId) => {
        if (!confirm('Delete this lesson?')) return;
        try {
            await api.delete(`/admin/lessons/${lessonId}`);
            fetchCourses();
        } catch (err) { alert("Error deleting lesson"); }
    };

    // Edit handlers for Course and Module
    const handleEditCourse = (course, e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        console.log("Edit Course Triggered - courseId:", course.id);
        setEditMode(true);
        setEditingCourse(course);
        setSelectedCourse(course);
        // Ensure form is visible and populated
        setFormData({
            title: course.title,
            description: course.description,
            category: course.category || '',
            content: ""
        });
        setShowForm(true);
        setUploadFileName("");
        window.scrollTo({ top: 0, behavior: "smooth" });
        console.log("Edit form state set:", { editMode: true, showForm: true });
    };

    const handleEditModule = (module) => {
        console.log("Editing module:", module);
        setEditMode(true);
        setEditingModule(module);
        setActiveView('modules');
        setFormData({ title: module.title, description: module.description, content: "" });
        setShowForm(true);
    };

    const handleUpdateCourse = async (e) => {
        e.preventDefault();
        if (!editingCourse || !editingCourse.id) return;
        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                category: formData.category // Send strictly what is in form, even if empty string? Backend handles nulls?
            };

            await api.put(`/admin/courses/${editingCourse.id}`, payload);
            resetForm();
            fetchCourses();
        } catch (err) {
            console.error("Error updating course:", err);
            alert("Error updating course");
        }
    };

    const handleUpdateModule = async (e) => {
        e.preventDefault();
        if (!editingModule || !editingModule.id) return;
        try {
            await api.put(`/admin/modules/${editingModule.id}`, {
                title: formData.title,
                description: formData.description
            });
            resetForm();
            fetchCourses();
        } catch (err) {
            console.error("Error updating module:", err);
            alert("Error updating module");
        }
    };

    return (
        <Layout>
            <div className="max-w-6xl mx-auto space-y-8 pb-20">
                <div className="flex justify-between items-end">
                    <div className="space-y-2">
                        <div className="flex items-center space-x-3 mb-2">
                            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] ring-1 ring-indigo-200">
                                <Settings size={10} />
                                <span>Management Console</span>
                            </div>
                        </div>
                        <h1 className="text-4xl font-black text-slate-900">Content Manager <span className="text-sm font-normal text-slate-400">v1.2</span></h1>
                        <div className="flex items-center space-x-2 text-sm text-slate-500">
                            <span className={`hover:text-primary cursor-pointer ${activeView === 'courses' ? 'font-bold text-primary' : ''}`} onClick={() => { setActiveView('courses'); setSelectedCourse(null); setSelectedModule(null); }}>Courses</span>
                            {selectedCourse && (
                                <>
                                    <ChevronRight size={14} />
                                    <span className={`hover:text-primary cursor-pointer ${activeView === 'modules' ? 'font-bold text-primary' : ''}`} onClick={() => { setActiveView('modules'); setSelectedModule(null); }}>{selectedCourse.title}</span>
                                </>
                            )}
                            {selectedModule && (
                                <>
                                    <ChevronRight size={14} />
                                    <span className="font-bold text-primary">Lessons</span>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => { resetForm(); setShowForm(!showForm); }}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add {activeView === 'courses' ? 'Course' : activeView === 'modules' ? 'Module' : 'Lesson'}
                        </Button>
                    </div>
                </div>

                {showForm && (
                    <Card className="p-8 border-primary/20 ring-1 ring-primary/5 bg-slate-50">
                        <h2 className="text-xl font-bold mb-6">{editMode ? 'Edit' : 'Create New'} {activeView === 'courses' ? 'Course' : activeView === 'modules' ? 'Module' : 'Lesson'}</h2>
                        <form onSubmit={editMode ? (activeView === 'courses' ? handleUpdateCourse : activeView === 'modules' ? handleUpdateModule : handleUpdateLesson) : (activeView === 'courses' ? handleCreateCourse : activeView === 'modules' ? handleAddModule : handleAddLesson)} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Title</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            {activeView === 'courses' && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Category</label>
                                    <select
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        required
                                    >
                                        <option value="">Select a category...</option>
                                        <option value="SCHOOL">School Curriculum</option>
                                        <option value="ENGINEERING">Engineering</option>
                                        <option value="PROFESSIONAL">Professional Skills</option>
                                    </select>
                                </div>
                            )}
                            {activeView !== 'lessons' ? (
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Description</label>
                                    <textarea
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Lesson Content (RAG)</label>

                                    {/* File Upload Section */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Upload Lesson Material (PDF / PPT)</label>
                                        <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors">
                                            <input
                                                type="file"
                                                id="file-upload"
                                                className="hidden"
                                                onChange={handleFileUpload}
                                                accept=".pdf,.ppt,.pptx,.txt"
                                            />
                                            <label htmlFor="file-upload" className="cursor-pointer">
                                                <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                                                <span className="text-sm font-medium text-slate-600 block">
                                                    {isExtracting ? "Extracting..." : "Click to upload content"}
                                                </span>
                                                <span className="text-xs text-slate-400 mt-1 block">
                                                    Supported: PDF, PPT, TXT
                                                </span>
                                            </label>
                                            {uploadFileName && (
                                                <div className="mt-2 text-xs text-primary font-medium">
                                                    Selected: {uploadFileName}
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1">Upload a document to auto-fill the content below.</p>
                                    </div>

                                    <textarea
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none font-mono text-sm"
                                        rows={8}
                                        value={formData.content}
                                        onChange={e => setFormData({ ...formData, content: e.target.value })}
                                        required
                                    />
                                </div>
                            )}
                            <div className="flex justify-end gap-3 pt-4">
                                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                                <Button type="submit" variant="outline">
                                    {editMode ? 'Save Changes' : 'Create'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {activeView === 'courses' && courses?.map(c => (
                        <Card key={c.id} className="group p-6 hover:shadow-xl transition-all border-slate-100 hover:border-primary/20">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><BookOpen /></div>
                                <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 rounded-lg text-slate-500 uppercase tracking-wider">{c.modules?.length || 0} Modules</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2">{c.title}</h3>
                            <p className="text-slate-500 text-sm mb-6 line-clamp-2">{c.description}</p>
                            <div className="flex space-x-2">
                                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setSelectedCourse(c); setActiveView('modules'); }}>Manage Modules</Button>
                                <Button
                                    variant="outline"
                                    className="rounded-xl px-3"
                                    onClick={(e) => handleEditCourse(c, e)}
                                >
                                    Edit
                                </Button>
                                <Button variant="secondary" className="rounded-xl px-3 text-red-500 hover:bg-red-50" onClick={() => handleDeleteCourse(c.id)}><Trash2 size={18} /></Button>
                            </div>
                        </Card>
                    ))}

                    {activeView === 'modules' && selectedCourse?.modules?.map(m => (
                        <Card key={m.id} className="p-6 hover:shadow-xl transition-all border-slate-100 hover:border-primary/20">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Layers /></div>
                                <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 rounded-lg text-slate-500 uppercase tracking-wider">{m.lessons?.length || 0} Lessons</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2">{m.title}</h3>
                            <p className="text-slate-500 text-sm mb-6 line-clamp-2">{m.description}</p>
                            <div className="flex space-x-2">
                                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setSelectedModule(m); setActiveView('lessons'); }}>Manage Lessons</Button>
                                <Button variant="outline" className="rounded-xl px-3" onClick={() => handleEditModule(m)}>Edit</Button>
                                <Button variant="secondary" className="rounded-xl px-3 text-red-500 hover:bg-red-50" onClick={() => handleDeleteModule(m.id)}><Trash2 size={18} /></Button>
                            </div>
                        </Card>
                    ))}

                    {activeView === 'lessons' && selectedModule?.lessons?.map(l => (
                        <Card key={l.id} className="p-6 hover:shadow-xl transition-all border-slate-100 hover:border-primary/20">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl"><FileText /></div>
                            </div>
                            <h3 className="text-xl font-bold mb-2">{l.title}</h3>
                            <p className="text-slate-500 text-xs mb-6 line-clamp-3 italic">Content Preview: {l.content?.substring(0, 100)}...</p>
                            <div className="flex space-x-2">
                                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => handleEditLesson(l)}>Edit</Button>
                                <Button variant="secondary" className="rounded-xl px-3 p-1 text-red-500 hover:bg-red-50" onClick={() => handleDeleteLesson(l.id)}><Trash2 size={18} /></Button>
                            </div>
                        </Card>
                    ))}
                </div>

                {activeView !== 'courses' && (
                    <div className="fixed bottom-10 left-1/2 -translate-x-1/2">
                        <Button variant="secondary" className="shadow-2xl rounded-full px-8 py-4 border-slate-200" onClick={() => {
                            if (activeView === 'lessons') { setActiveView('modules'); setSelectedModule(null); }
                            else if (activeView === 'modules') { setActiveView('courses'); setSelectedCourse(null); }
                        }}>
                            &larr; Back to {activeView === 'lessons' ? 'Modules' : 'Courses'}
                        </Button>
                    </div>
                )}
            </div>
        </Layout >
    );
};
