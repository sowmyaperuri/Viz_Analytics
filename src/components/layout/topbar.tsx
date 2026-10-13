"use client";

import { useAuthStore } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Bell, Search, User, Sprout, TrendingUp, Zap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ModeToggle } from "@/components/mode-toggle";
import { cn } from "@/lib/utils";
import { useUserStore, UserLevel } from "@/lib/user-store";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React from "react";


export function Topbar() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const { userLevel, setUserLevel } = useUserStore();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <header className="h-16 border-b bg-background/50 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-4 w-1/3">
                {/* Search Bar */}
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search dashboards, metrics..."
                        className="pl-9 bg-secondary/50 border-transparent focus-visible:bg-secondary transition-all"
                    />
                </div>
            </div>

            <div className="flex items-center gap-3">
                {/* Visual Mode Indicator Pill */}
                <div className={cn(
                    "hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all",
                    userLevel === 'expert'
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_12px_-3px_rgba(245,158,11,0.25)]"
                        : userLevel === 'medium'
                        ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                )}>
                    {userLevel === 'expert' ? <Zap className="h-3.5 w-3.5" /> : userLevel === 'medium' ? <TrendingUp className="h-3.5 w-3.5" /> : <Sprout className="h-3.5 w-3.5" />}
                    <span>{userLevel === 'medium' ? 'Intermediate' : userLevel}</span>
                </div>

                <ModeToggle />
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full" />
                </Button>

                <div className="h-8 w-px bg-border/50" />

                <div className="flex items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-auto p-1 pr-3 rounded-full hover:bg-secondary/50 transition-all flex items-center gap-3 group">
                                <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-primary/20 group-hover:border-primary/50 transition-all shrink-0">
                                    {user?.avatar ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={user.avatar} alt="User" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="h-full w-full bg-secondary flex items-center justify-center">
                                            <User className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                    )}
                                </div>
                                <div className="text-sm text-left hidden sm:block">
                                    <div className="font-semibold group-hover:text-primary transition-colors leading-none">{user?.name}</div>
                                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold opacity-60">
                                        {user?.role}
                                    </div>
                                </div>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-72 p-2.5 rounded-2xl glass-card backdrop-blur-xl border-white/10 shadow-2xl z-[100]">
                            <div className="px-2 py-2 border-b border-white/5 mb-2">
                                <p className="text-xs font-semibold text-foreground">{user?.name}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
                            </div>

                            {/* Mode Switcher Block */}
                            <div className="px-2 py-2 border-b border-white/5 mb-2">
                                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">
                                    Experience Mode
                                </span>
                                <div className="grid grid-cols-3 gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/5">
                                    {[
                                        { id: 'beginner' as UserLevel, label: 'Beginner', icon: Sprout, color: 'text-emerald-400' },
                                        { id: 'medium' as UserLevel, label: 'Intermed.', icon: TrendingUp, color: 'text-blue-400' },
                                        { id: 'expert' as UserLevel, label: 'Expert', icon: Zap, color: 'text-amber-400' },
                                    ].map((lvl) => {
                                        const Icon = lvl.icon;
                                        const isSelected = userLevel === lvl.id;
                                        return (
                                            <button
                                                key={lvl.id}
                                                type="button"
                                                onClick={() => setUserLevel(lvl.id)}
                                                className={cn(
                                                    "flex flex-col items-center py-2 px-1 rounded-lg text-[9px] font-semibold transition-all",
                                                    isSelected
                                                        ? "bg-primary/20 text-white border border-primary/40 shadow-sm"
                                                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                                                )}
                                            >
                                                <Icon className={cn("h-3.5 w-3.5 mb-1", isSelected ? lvl.color : "text-zinc-500")} />
                                                <span>{lvl.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <DropdownMenuGroup className="space-y-1">
                                <DropdownMenuItem className="rounded-xl px-3 py-2 hover:bg-white/5 cursor-pointer text-sm">
                                    Profile Settings
                                </DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl px-3 py-2 hover:bg-white/5 cursor-pointer text-sm">
                                    Billing & Plan
                                </DropdownMenuItem>
                            </DropdownMenuGroup>

                            <DropdownMenuSeparator className="bg-white/5 my-2" />

                            <DropdownMenuItem
                                onClick={() => logout()}
                                className="rounded-xl px-3 py-2 text-red-400 hover:bg-red-400/10 hover:text-red-400 cursor-pointer font-medium text-sm flex items-center gap-2"
                            >
                                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                                Sign Out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
