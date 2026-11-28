import { useState, useRef, useEffect } from "react";
import { Layout } from "../components/layout/Layout";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Send, Bot, User, RotateCcw, Loader2, Volume2, Square } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import api from "../services/api";

export const Tutor = () => {
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hello! I am your AI Tutor. Ask me anything about Java, Spring Boot, or programming concepts!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [lessonId, setLessonId] = useState(null);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [speakingMessageIndex, setSpeakingMessageIndex] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const fetchLesson = async () => {
            try {
                const response = await api.get('/admin/courses');
                const courses = Array.isArray(response.data) ? response.data : [];
                // Get first available lesson
                for (const course of courses) {
                    for (const module of (course.modules || [])) {
                        if (module.lessons && module.lessons.length > 0) {
                            setLessonId(module.lessons[0].id);
                            console.log('Tutor using lessonId:', module.lessons[0].id);
                            return;
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to fetch lesson for tutor context:', error);
            }
        };
        fetchLesson();

        // Cleanup speech on unmount
        return () => window.speechSynthesis.cancel();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSpeak = (text, index) => {
        if (!text) return;

        // Simple markdown cleanup for speech
        const cleanText = text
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

        utterance.onend = () => {
            setIsSpeaking(false);
            setSpeakingMessageIndex(null);
        };
        utterance.onerror = () => {
            setIsSpeaking(false);
            setSpeakingMessageIndex(null);
        };

        window.speechSynthesis.cancel(); // Cancel any previous
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
        setSpeakingMessageIndex(index);
    };

    const handleStop = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setSpeakingMessageIndex(null);
    };

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        if (!lessonId) {
            setMessages(prev => [...prev, {
                role: 'bot',
                text: '⚠️ No lesson context available. Please select a lesson from the Dashboard first.'
            }]);
            return;
        }

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            console.log('Sending tutor request with lessonId:', lessonId, 'question:', input);
            const response = await api.post('/tutor/ask', {
                question: input,
                lessonId: lessonId,
                mode: 'DOUBT'
            });
            const botMsg = { role: 'bot', text: response.data };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            console.error('Tutor error:', error);
            const errorText = error.message === 'Network Error'
                ? "⚠️ I couldn't reach the backend. Please check if the server is running."
                : "⚠️ Something went wrong. Please try again.";
            setMessages(prev => [...prev, { role: 'bot', text: errorText }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <Layout>
            <div className="flex flex-col h-[calc(100vh-10rem)] max-w-4xl mx-auto">
                <div className="mb-4">
                    <h1 className="text-2xl font-bold">AI Tutor</h1>
                    <p className="text-slate-500">Your personalized 24/7 study companion.</p>
                </div>

                <Card className="flex-1 flex flex-col overflow-hidden p-0 border-slate-200 shadow-xl">
                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                            >
                                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm
                  ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-emerald-600'}
                `}>
                                    {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                                </div>

                                <div className={`
                  max-w-[80%] rounded-2xl p-4 shadow-sm relative group
                  ${msg.role === 'user'
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white border border-slate-200 text-slate-800'}
                `}>
                                    <div className="prose prose-sm max-w-none dark:prose-invert">
                                        <ReactMarkdown
                                            components={{
                                                code({ node, inline, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || '')
                                                    return !inline && match ? (
                                                        <SyntaxHighlighter
                                                            style={vscDarkPlus}
                                                            language={match[1]}
                                                            PreTag="div"
                                                            {...props}
                                                        >
                                                            {String(children).replace(/\n$/, '')}
                                                        </SyntaxHighlighter>
                                                    ) : (
                                                        <code className={`${className} ${!inline ? 'block bg-black/10 p-2 rounded' : 'bg-black/10 px-1 py-0.5 rounded'}`} {...props}>
                                                            {children}
                                                        </code>
                                                    )
                                                }
                                            }}
                                        >
                                            {msg.text}
                                        </ReactMarkdown>
                                    </div>

                                    {/* TTS Controls for Bot Messages */}
                                    {msg.role === 'bot' && (
                                        <div className="mt-2 flex justify-end transition-opacity">
                                            <button
                                                onClick={() => isSpeaking && speakingMessageIndex === idx ? handleStop() : handleSpeak(msg.text, idx)}
                                                className={`p-1.5 rounded-full transition-colors ${isSpeaking && speakingMessageIndex === idx
                                                    ? 'bg-red-100 text-red-500 hover:bg-red-200'
                                                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                    }`}
                                                title={isSpeaking && speakingMessageIndex === idx ? "Stop Reading" : "Read Aloud"}
                                            >
                                                {isSpeaking && speakingMessageIndex === idx ? <Square size={14} fill="currentColor" /> : <Volume2 size={14} />}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 text-emerald-600 flex items-center justify-center shadow-sm">
                                    <Bot size={20} />
                                </div>
                                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center space-x-2">
                                    <Loader2 className="animate-spin h-5 w-5 text-emerald-600" />
                                    <span className="text-slate-500 text-sm font-medium">Thinking...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white border-t border-slate-100">
                        <div className="flex gap-4">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyPress}
                                placeholder="Ask about Java, Spring Boot, or anything..."
                                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                disabled={loading}
                            />
                            <Button
                                onClick={sendMessage}
                                disabled={loading || !input.trim()}
                                className="rounded-xl px-6"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
        </Layout>
    );
};
