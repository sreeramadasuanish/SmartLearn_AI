import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { CheckCircle2, Circle, Trophy, ArrowRight, Loader2, Sparkles, ArrowLeft, XCircle } from "lucide-react";
import api from "../services/api";

export const Quiz = () => {
    const [searchParams] = useSearchParams();
    const lessonId = searchParams.get('lessonId');
    const navigate = useNavigate();

    // State Machine
    const [status, setStatus] = useState('loading'); // loading, playing, submitting, completed, error, no-lesson

    // Quiz Data
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    // User Progress
    const [lockedAnswers, setLockedAnswers] = useState({}); // { [index]: selectedOptionIndex }
    const [score, setScore] = useState(0);

    useEffect(() => {
        if (lessonId) {
            generateQuiz();
        } else {
            setStatus('no-lesson');
        }
    }, [lessonId]);

    const generateQuiz = async () => {
        setLoadingState();
        try {
            const response = await api.get(`/quiz/generate?lessonId=${lessonId}`);
            let data = response.data;

            // Parse potential string response from AI
            if (typeof data === 'string') {
                data = data.replace(/```json|```/g, '').trim();
                data = JSON.parse(data);
            }

            const questionsArray = Array.isArray(data) ? data : [];
            if (questionsArray.length > 0) {
                setQuestions(questionsArray);
                resetProgress();
                setStatus('playing');
            } else {
                setStatus('error');
            }
        } catch (err) {
            console.error(err);
            setStatus('error');
        }
    };

    const setLoadingState = () => {
        setStatus('loading');
        setQuestions([]);
        resetProgress();
    };

    const resetProgress = () => {
        setCurrentIndex(0);
        setLockedAnswers({});
        setScore(0);
    };

    const handleAnswerSelect = (optionIndex) => {
        // Prevent changing answer if already locked for this question
        if (lockedAnswers.hasOwnProperty(currentIndex)) return;

        const currentQ = questions[currentIndex];
        const isCorrect = optionIndex === currentQ.correctAnswer;

        // Lock answer
        setLockedAnswers(prev => ({
            ...prev,
            [currentIndex]: optionIndex
        }));

        // Update score if correct
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    const handleFinish = async () => {
        setStatus('submitting');
        try {
            // Calculate final score based on locked answers
            // (Re-calculating specifically to be safe, though state score should be correct)
            let finalScore = 0;
            questions.forEach((q, idx) => {
                if (lockedAnswers[idx] === q.correctAnswer) finalScore++;
            });

            const percentage = Math.round((finalScore / questions.length) * 100);

            await api.post('/quiz/submit', {
                lessonId: parseInt(lessonId),
                score: percentage
            });

            setStatus('completed');
        } catch (err) {
            console.error("Submit failed", err);
            // Even if save fails, show results
            setStatus('completed');
        }
    };

    // Render Logic Helpers
    const isCurrentAnswered = lockedAnswers.hasOwnProperty(currentIndex);
    const currentQ = questions[currentIndex];

    // --- VIEW STATES ---

    if (status === 'loading') {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
                    <Loader2 className="h-12 w-12 text-primary animate-spin" />
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-slate-900">AI is crafting your quiz...</h2>
                        <p className="text-slate-500 mt-2">Generating unique questions based on lesson content.</p>
                    </div>
                </div>
            </Layout>
        );
    }

    if (status === 'error' || status === 'no-lesson') {
        return (
            <Layout>
                <Card className="max-w-xl mx-auto p-12 text-center mt-20">
                    <XCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">
                        {status === 'no-lesson' ? 'No Lesson Selected' : 'Quiz Generation Failed'}
                    </h2>
                    <p className="text-slate-500 mb-8">
                        {status === 'no-lesson'
                            ? 'Please select a lesson to start a quiz.'
                            : 'Something went wrong while generating the quiz. Please try again.'}
                    </p>
                    <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
                </Card>
            </Layout>
        );
    }

    if (status === 'completed') {
        const percentage = Math.round((score / questions.length) * 100);
        return (
            <Layout>
                <div className="max-w-2xl mx-auto mt-10">
                    <Card className="p-12 text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-teal-600"></div>
                        <div className="mb-8 inline-flex p-6 bg-emerald-50 rounded-full">
                            <Trophy className="h-16 w-16 text-emerald-600" />
                        </div>
                        <h2 className="text-4xl font-extrabold text-slate-900 mb-2">Quiz Completed!</h2>
                        <p className="text-slate-500 text-lg mb-8">Excellent effort! You've mastered another step.</p>

                        <div className="grid grid-cols-2 gap-6 mb-10">
                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Your Score</p>
                                <p className="text-4xl font-black text-primary">{percentage}%</p>
                            </div>
                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Correct</p>
                                <p className="text-4xl font-black text-slate-900">{score}/{questions.length}</p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button variant="outline" className="rounded-2xl px-10" onClick={() => navigate('/dashboard')}>
                                Back to Dashboard
                            </Button>
                            <Button className="rounded-2xl px-10 shadow-lg shadow-primary/20" onClick={generateQuiz}>
                                Retake New Quiz
                            </Button>
                        </div>
                    </Card>
                </div>
            </Layout>
        );
    }

    if (status === 'playing' || status === 'submitting') return (
        <Layout>
            <div className="max-w-3xl mx-auto space-y-8 mt-10 pb-20">
                {/* Header Progress */}
                <div className="flex items-center justify-between px-2">
                    <div className="space-y-1">
                        <Badge variant="primary" className="mb-2">Dynamic Quiz</Badge>
                        <h1 className="text-3xl font-black text-slate-900">Test Your Knowledge</h1>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question</p>
                        <p className="text-2xl font-black text-primary">{currentIndex + 1}<span className="text-slate-300">/{questions.length}</span></p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-500 ease-out"
                        style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    />
                </div>

                {/* Question Card */}
                <Card className="p-10 border-0 shadow-2xl rounded-[2.5rem] relative overflow-hidden bg-white">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                        <Sparkles className="h-64 w-64" />
                    </div>

                    <div className="relative z-10 space-y-10">
                        <h3 className="text-2xl font-bold text-slate-800 leading-snug">
                            {currentQ.question}
                        </h3>

                        <div className="grid grid-cols-1 gap-4">
                            {currentQ.options.map((option, idx) => {
                                const isLocked = isCurrentAnswered;
                                const isSelected = lockedAnswers[currentIndex] === idx;
                                const isCorrect = idx === currentQ.correctAnswer;

                                // State styles
                                let stateClasses = "border-slate-100 hover:border-primary/50 hover:bg-slate-50";
                                let indicator = <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center font-bold mr-4 group-hover:bg-primary/10 group-hover:text-primary transition-colors">{String.fromCharCode(65 + idx)}</div>;

                                if (isLocked) {
                                    if (isSelected && isCorrect) {
                                        stateClasses = "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500/20";
                                        indicator = <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold mr-4"><CheckCircle2 size={20} /></div>;
                                    } else if (isSelected && !isCorrect) {
                                        stateClasses = "border-red-500 bg-red-50 ring-1 ring-red-500/20";
                                        indicator = <div className="w-10 h-10 rounded-xl bg-red-500 text-white flex items-center justify-center font-bold mr-4"><XCircle size={20} /></div>;
                                    } else if (isCorrect) {
                                        stateClasses = "border-emerald-500/50 bg-emerald-50/50"; // Show correct answer nicely
                                        indicator = <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold mr-4"><CheckCircle2 size={20} /></div>;
                                    } else {
                                        stateClasses = "opacity-50 border-slate-100 grayscale";
                                    }
                                } else {
                                    if (isSelected) {
                                        stateClasses = "border-primary bg-primary/5 ring-1 ring-primary/20";
                                    }
                                }

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswerSelect(idx)}
                                        disabled={isLocked}
                                        className={`
                                            group relative p-6 rounded-2xl border-2 text-left transition-all duration-200 flex items-center
                                            ${stateClasses}
                                            ${isLocked ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'}
                                        `}
                                    >
                                        {indicator}
                                        <span className={`text-lg font-medium ${isLocked && isSelected ? (isCorrect ? 'text-emerald-900' : 'text-red-900') : 'text-slate-700'}`}>
                                            {option}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Navigation Footer */}
                        <div className="flex justify-between items-center pt-6 border-t border-slate-50">
                            <Button
                                variant="ghost"
                                size="lg"
                                onClick={handlePrevious}
                                disabled={currentIndex === 0}
                                className={`rounded-xl text-slate-400 hover:text-slate-600 ${currentIndex === 0 ? 'invisible' : ''}`}
                            >
                                <ArrowLeft className="mr-2 h-5 w-5" />
                                Previous
                            </Button>

                            {currentIndex === questions.length - 1 ? (
                                <Button
                                    size="lg"
                                    onClick={handleFinish}
                                    disabled={!isCurrentAnswered || status === 'submitting'}
                                    className="rounded-xl px-8 shadow-xl shadow-primary/20 bg-emerald-600 hover:bg-emerald-700 text-white"
                                >
                                    {status === 'submitting' ? <Loader2 className="animate-spin mr-2" /> : <Trophy className="mr-2 h-5 w-5" />}
                                    Finish Quiz
                                </Button>
                            ) : (
                                <Button
                                    size="lg"
                                    onClick={handleNext}
                                    disabled={!isCurrentAnswered}
                                    className="rounded-xl px-8 shadow-xl shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next Question
                                    <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>
            </div>
        </Layout>
    );
};
