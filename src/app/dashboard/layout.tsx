"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { useAuthStore } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useUIStore } from "@/lib/ui-store";
import { SuggestedChartsFlyout } from "@/components/layout/suggested-charts-flyout";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const { isSidebarCollapsed } = useUIStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        if (!isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, router]);

    if (!mounted || !user) return null;

    return (
        <div className="min-h-screen bg-background flex">
            <Sidebar userRole={user.role} />
            <SuggestedChartsFlyout />
            <div
                className={cn(
                    "flex-1 flex flex-col transition-all duration-300 min-w-0",
                    isSidebarCollapsed ? "ml-16" : "ml-64"
                )}
            >
                <Topbar />
                <main className="flex-1 p-6 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
