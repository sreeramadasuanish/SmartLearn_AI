import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Breadcrumbs } from "../components/layout/Breadcrumbs";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Send, Bot, User, Loader2, BookOpen, MessageSquare, Target, Volume2, Square } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import api from "../services/api";

export const LessonView = () => {
    const { lessonId } = useParams();
    const navigate = useNavigate();
    const [lesson, setLesson] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState('TEACHING'); // TEACHING or DOUBT
    const [isSpeaking, setIsSpeaking] = useState(false);
    const messagesEndRef = useRef(null);

    // ... (fetchData useEffect remains same) ...

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get(`/content/lessons/${lessonId}`);
                if (response.data) {
                    setLesson(response.data);
                    setMessages([{ role: 'bot', text: `Welcome to "${response.data.title}". I am your AI Teacher. Should I begin explaining this lesson, or do you have specific questions?` }]);
                } else {
                    console.error("Lesson not found");
                }
            } catch (err) {
                console.error("Error fetching lesson:", err);
            }
        };
        fetchData();

        // Cleanup speech on unmount
        return () => window.speechSynthesis.cancel();
    }, [lessonId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;
        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await api.post('/tutor/ask', {
                question: input,
                lessonId: parseInt(lessonId),
                mode: mode
            });
            setMessages(prev => [...prev, { role: 'bot', text: response.data }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'bot', text: "⚠️ Something went wrong." }]);
        } finally {
            setLoading(false);
        }
    };

    const speakLesson = () => {
        if (!lesson?.content) return;

        // Simple markdown cleanup
        const cleanText = lesson.content
            .replace(/#/g, '')
            .replace(/\*\*/g, '')
            .replace(/\*/g, '')
            .replace(/```[\s\S]*?```/g, 'Code block omitted.')
            .replace(/`/g, '');

        const utterance = new SpeechSynthesisUtterance(cleanText);

        // Voice Selection: Prefer en-US or en-GB
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.startsWith('en-US')) ||
            voices.find(v => v.lang.startsWith('en-GB'));
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.rate = 0.9; // slower, calmer
        utterance.pitch = 1.0; // neutral teacher tone
        utterance.volume = 1.0;

        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.cancel(); // Cancel any previous
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
    };

    const speakTutorResponse = () => {
        // Find the last message from the bot
        const lastBotMessage = [...messages].reverse().find(m => m.role === 'bot');

        if (!lastBotMessage?.text) return;

        // Simple markdown cleanup
        const cleanText = lastBotMessage.text
            .replace(/#/g, '')
            .replace(/\*\*/g, '')
            .replace(/\*/g, '')
            .replace(/```[\s\S]*?```/g, 'Code block omitted.')
            .replace(/`/g, '');

        const utterance = new SpeechSynthesisUtterance(cleanText);

        // Voice Selection: Prefer en-US or en-GB
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.startsWith('en-US')) ||
            voices.find(v => v.lang.startsWith('en-GB'));
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.rate = 0.9; // slower, calmer
        utterance.pitch = 1.0; // neutral teacher tone
        utterance.volume = 1.0;

        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.cancel(); // Cancel any previous
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
    };

    const stopSpeaking = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    if (!lesson) return <Layout>Loading...</Layout>;

    return (
        <Layout>
            <div className="max-w-[1400px] mx-auto h-[calc(100vh-8rem)] flex flex-col">
                <Breadcrumbs paths={[
                    { label: lesson.courseTitle, link: `/course/${lesson.courseId}` },
                    { label: lesson.title }
                ]} />

                <div className="flex-1 flex gap-6 overflow-hidden">
                    {/* Left: Content Area */}
                    <div className="flex-1 overflow-y-auto pr-2 space-y-6">
                        <Card className="p-8 border-slate-200">
                            <div className="flex justify-between items-start mb-6 border-b pb-4">
                                <h1 className="text-3xl font-bold text-slate-900">{lesson.title}</h1>
                                <div className="flex gap-2">
                                    {!isSpeaking ? (
                                        <Button variant="outline" size="sm" onClick={speakLesson} className="gap-2 text-primary">
                                            <Volume2 size={16} /> Read Lesson
                                        </Button>
                                    ) : (
                                        <Button variant="outline" size="sm" onClick={stopSpeaking} className="gap-2 text-red-500 border-red-200 bg-red-50 hover:bg-red-100">
                                            <Square size={16} fill="currentColor" /> Stop Reading
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <div className="prose prose-indigo max-w-none text-slate-700 leading-loose">
                                <ReactMarkdown>{lesson.content}</ReactMarkdown>
                            </div>

                            <div className="mt-12 pt-8 border-t flex justify-between items-center">
                                <Button variant="outline" onClick={() => navigate(`/course/${lesson.courseId}`)}>
                                    Back to Course
                                </Button>
                                <Button onClick={() => navigate(`/quiz?lessonId=${lessonId}`)}>
                                    Take Lesson Quiz <Target className="ml-2 h-4 w-4" />
                                </Button>
                            </div>
                        </Card>
                    </div>

                    {/* Right: AI Tutor Integration */}
                    <div className="w-[450px] flex flex-col gap-4">
                        <Card className="flex-1 flex flex-col overflow-hidden p-0 border-primary/20 shadow-2xl ring-1 ring-primary/10">
                            {/* Tutor Header */}
                            <div className="bg-slate-900 text-white p-4 px-6 flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                        <Bot size={18} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm">AI Teacher</h3>
                                        <div className="flex items-center text-[10px] text-primary-foreground/60">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1 animate-pulse"></span>
                                            Active in {mode} Mode
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={isSpeaking ? stopSpeaking : speakTutorResponse}
                                        className={`p-2 rounded-lg transition-colors ${isSpeaking ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
                                        title={isSpeaking ? "Stop Reading" : "Read Response"}
                                    >
                                        {isSpeaking ? <Square size={16} fill="currentColor" /> : <Volume2 size={18} />}
                                    </button>
                                    <div className="h-6 w-px bg-white/10 mx-1"></div>
                                    <div className="flex bg-white/10 p-1 rounded-lg">
                                        <button
                                            onClick={() => setMode('TEACHING')}
                                            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${mode === 'TEACHING' ? 'bg-primary text-white shadow-sm' : 'text-white/60 hover:text-white'}`}
                                        >
                                            TEACH
                                        </button>
                                        <button
                                            onClick={() => setMode('DOUBT')}
                                            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${mode === 'DOUBT' ? 'bg-primary text-white shadow-sm' : 'text-white/60 hover:text-white'}`}
                                        >
                                            DOUBT
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Chat History */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`
                                            max-w-[90%] p-3 px-4 rounded-2xl text-sm
                                            ${msg.role === 'user'
                                                ? 'bg-primary text-white rounded-tr-none'
                                                : 'bg-white border text-slate-800 rounded-tl-none shadow-sm'}
                                        `}>
                                            <ReactMarkdown className="prose prose-sm max-w-none">{msg.text}</ReactMarkdown>
                                        </div>
                                    </div>
                                ))}
                                {loading && (
                                    <div className="flex justify-start">
                                        <div className="bg-white border rounded-2xl p-3 px-4 shadow-sm flex items-center space-x-2">
                                            <Loader2 className="animate-spin h-4 w-4 text-primary" />
                                            <span className="text-slate-400 text-xs">AI is thinking...</span>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Chat Input */}
                            <div className="p-4 border-t bg-white">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                        placeholder={mode === 'TEACHING' ? "Say 'Proceed' or ask for more detail..." : "Ask a doubt about this lesson..."}
                                        className="flex-1 bg-slate-50 border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    />
                                    <Button size="sm" onClick={sendMessage} disabled={loading}>
                                        <Send size={16} />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </Layout>
    );
};
