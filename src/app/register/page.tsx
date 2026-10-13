"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth";
import { useUserStore, UserLevel } from "@/lib/user-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { BarChart3, Mail, ArrowRight, Sprout, TrendingUp, Zap, Lock, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function RegisterPage() {
    const router = useRouter();
    const register = useAuthStore((state) => state.register);
    const { userLevel, setUserLevel } = useUserStore();
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [localLevel, setLocalLevel] = useState<UserLevel>(userLevel);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            router.push("/dashboard");
        }
    }, [isAuthenticated, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 800));

        setUserLevel(localLevel);
        register(email, localLevel);
        router.push("/dashboard");
    };

    const levels: { id: UserLevel; label: string; icon: React.ElementType; color: string }[] = [
        { id: 'beginner', label: 'Beginner', icon: Sprout, color: 'text-green-500' },
        { id: 'medium', label: 'Intermediate', icon: TrendingUp, color: 'text-blue-500' },
        { id: 'expert', label: 'Expert', icon: Zap, color: 'text-amber-500' },
    ];

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-black relative overflow-hidden p-4">
            {/* Dynamic Background */}
            <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse delay-1000" />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="z-10 w-full max-w-md"
            >
                <Card className="border-white/10 shadow-[0_0_40px_-10px_rgba(0,0,0,0.5)] backdrop-blur-2xl bg-black/40 overflow-hidden relative group">

                    {/* Top decorative gradient line */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-50" />

                    <CardHeader className="text-center space-y-3 pb-8 pt-10">
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="mx-auto w-16 h-16 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-2xl flex items-center justify-center mb-2 border border-white/5 shadow-inner"
                        >
                            <UserPlus className="w-8 h-8 text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                        </motion.div>
                        <motion.div
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <CardTitle className="text-3xl font-bold tracking-tight text-white mb-2">Create Account</CardTitle>
                            <CardDescription className="text-base text-zinc-400">
                                Join our analytics workspace
                            </CardDescription>
                        </motion.div>
                    </CardHeader>

                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-6">

                            {/* Email Input */}
                            <motion.div
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="space-y-2"
                            >
                                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider ml-1">Email</label>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-zinc-500 group-focus-within/input:text-primary transition-colors">
                                        <Mail className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        placeholder="name@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-zinc-900/50 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all hover:bg-zinc-900/80"
                                    />
                                </div>
                            </motion.div>

                            {/* Password Input */}
                            <motion.div
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="space-y-2"
                            >
                                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider ml-1">Password</label>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-zinc-500 group-focus-within/input:text-primary transition-colors">
                                        <Lock className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-zinc-900/50 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all hover:bg-zinc-900/80"
                                    />
                                </div>
                            </motion.div>

                            {/* Level Selector */}
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="space-y-3 pt-2"
                            >
                                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider ml-1 flex items-center gap-2">
                                    Experience Level
                                    <span className="text-[10px] font-normal text-zinc-500 normal-case tracking-normal">(Adapts the UI to your needs)</span>
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {levels.map((level) => {
                                        const Icon = level.icon;
                                        const isSelected = localLevel === level.id;
                                        return (
                                            <button
                                                key={level.id}
                                                type="button"
                                                onClick={() => setLocalLevel(level.id)}
                                                className={cn(
                                                    "relative py-3 px-2 rounded-xl flex flex-col items-center gap-2 transition-all border duration-200 outline-none",
                                                    isSelected
                                                        ? "bg-primary/10 border-primary/50 shadow-[0_0_15px_-3px_rgba(59,130,246,0.2)]"
                                                        : "bg-zinc-900/30 border-white/5 hover:bg-zinc-900/60 hover:border-white/10"
                                                )}
                                            >
                                                <Icon className={cn("w-5 h-5 transition-colors", isSelected ? level.color : "text-zinc-500")} />
                                                <span className={cn(
                                                    "text-[10px] font-medium tracking-wide transition-colors",
                                                    isSelected ? "text-zinc-200" : "text-zinc-500"
                                                )}>
                                                    {level.label}
                                                </span>
                                                {isSelected && (
                                                    <motion.div
                                                        layoutId="active-level"
                                                        className="absolute inset-0 border-2 border-primary/30 rounded-xl pointer-events-none"
                                                        transition={{ duration: 0.3 }}
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.div>

                        </CardContent>
                        <CardFooter className="flex flex-col gap-4 mt-4 pb-8">
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.7 }}
                                className="w-full space-y-4"
                            >
                                <Button
                                    type="submit"
                                    className="w-full py-6 rounded-xl text-base font-semibold bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_rgba(59,130,246,0.4)] transition-all group overflow-hidden relative"
                                    disabled={isLoading}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                                    {isLoading ? (
                                        <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            Sign Up
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    )}
                                </Button>

                                <div className="text-center text-sm text-zinc-400">
                                    Already have an account?{" "}
                                    <Link href="/login" className="text-primary hover:text-primary/80 transition-colors font-medium">
                                        Log in
                                    </Link>
                                </div>
                            </motion.div>
                        </CardFooter>
                    </form>
                </Card>
            </motion.div>

            {/* Footer credits */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className="absolute bottom-6 left-0 w-full text-center text-[10px] text-zinc-600 uppercase tracking-[0.2em]"
            >
                Secured Enterprise Portal
            </motion.p>
        </div>
    );
}
