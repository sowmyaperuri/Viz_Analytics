"use client";

import { useAuthStore } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Bell, Search, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ModeToggle } from "@/components/mode-toggle";


export function Topbar() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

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

            <div className="flex items-center gap-4">
                <ModeToggle />
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full" />
                </Button>

                <div className="h-8 w-px bg-border/50" />

                <div className="flex items-center gap-3 pl-2">
                    <div className="text-sm text-right hidden sm:block">
                        <div className="font-medium">{user?.name}</div>
                        <div className="text-xs text-muted-foreground capitalize">{user?.role}</div>
                    </div>
                    <Button variant="outline" size="icon" className="rounded-full h-9 w-9 overflow-hidden border-2 border-primary/20" onClick={() => logout()}>
                        {user?.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={user.avatar} alt="User" className="h-full w-full object-cover" />
                        ) : (
                            <User className="h-5 w-5" />
                        )}
                    </Button>
                </div>
            </div>
        </header>
    );
}
