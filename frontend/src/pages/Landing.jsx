import { useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Brain, Target, Award, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export const Landing = () => {
    const navigate = useNavigate();

    const features = [
        {
            icon: <Brain className="h-8 w-8 text-primary" />,
            title: "AI Personal Tutor",
            description: "Get instant answers and personalized explanations for any topic, 24/7.",
            color: "bg-primary/10",
        },
        {
            icon: <Target className="h-8 w-8 text-accent" />,
            title: "Adaptive Quizzes",
            description: "Test your knowledge with dynamic quizzes that adjust to your skill level.",
            color: "bg-accent/10",
        },
        {
            icon: <Award className="h-8 w-8 text-secondary" />,
            title: "Skill Tracking",
            description: "Visualise your progress and identify areas for improvement in real-time.",
            color: "bg-secondary/10",
        },
        {
            icon: <Sparkles className="h-8 w-8 text-orange-500" />,
            title: "Smart Recommendations",
            description: "Receive curated learning paths tailored specifically to your goals.",
            color: "bg-orange-500/10",
        },
    ];

    return (
        <Layout>
            {/* Hero Section */}
            <section className="relative py-20 text-center space-y-8">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-6 max-w-4xl mx-auto"
                >
                    <div className="inline-flex items-center space-x-2 rounded-full bg-white border border-slate-200 px-3 py-1 text-sm shadow-sm text-slate-600 mb-4">
                        <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                        <span>New: AI-Powered Learning Paths</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-primary to-slate-900 pb-2">
                        Learn Smarter with AI
                    </h1>

                    <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                        Unlock your full potential with personalized tutoring, adaptive quizzes, and skill-based learning powered by SmartLearn AI.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                        <Button size="lg" onClick={() => navigate('/dashboard')}>
                            Get Started <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                        <Button variant="secondary" size="lg" onClick={() => navigate('/tutor')}>
                            Try AI Tutor
                        </Button>
                    </div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section className="py-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, index) => (
                        <Card key={index} animate className="text-center space-y-4 hover:border-primary/20">
                            <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center ${feature.color} mb-4`}>
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold text-slate-800">{feature.title}</h3>
                            <p className="text-slate-500 leading-relaxed">{feature.description}</p>
                        </Card>
                    ))}
                </div>
            </section>

            {/* How it Works */}
            <section className="py-20 text-center bg-white rounded-3xl border border-slate-100 shadow-sm p-12 my-20">
                <h2 className="text-3xl font-bold mb-12">How it Works</h2>
                <div className="flex flex-col md:flex-row items-center justify-center gap-8 text-slate-600">
                    <div className="flex flex-col items-center space-y-2">
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-lg">1</div>
                        <span className="font-semibold">Ask Tutor</span>
                    </div>
                    <div className="h-0.5 w-12 bg-slate-200 hidden md:block" />
                    <div className="flex flex-col items-center space-y-2">
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-lg">2</div>
                        <span className="font-semibold">Take Quiz</span>
                    </div>
                    <div className="h-0.5 w-12 bg-slate-200 hidden md:block" />
                    <div className="flex flex-col items-center space-y-2">
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-lg">3</div>
                        <span className="font-semibold">Track Skills</span>
                    </div>
                    <div className="h-0.5 w-12 bg-slate-200 hidden md:block" />
                    <div className="flex flex-col items-center space-y-2">
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-lg">4</div>
                        <span className="font-semibold">Get Plan</span>
                    </div>
                </div>
            </section>
        </Layout>
    );
};
