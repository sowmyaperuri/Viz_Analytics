"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
    BarChart3,
    LayoutDashboard,
    Database,
    Settings,
    Plus,
    Trash2,
    Move,
    FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboardStore } from "@/lib/dashboard-store";
import { useSearchParams } from "next/navigation";
import { useUIStore } from "@/lib/ui-store";
import { useUserStore } from "@/lib/user-store";

interface SidebarProps {
    userRole: string;
}

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";


function NavItem({ href, icon, label, active, collapsed, onDelete }: any) {
    const content = (
        <Button
            variant={active ? "secondary" : "ghost"}
            className={cn(
                "w-full justify-start gap-3",
                active && "bg-secondary",
                collapsed && "px-0 justify-center h-10 w-10 mx-auto"
            )}
            title={collapsed ? label : undefined}
        >
            {React.cloneElement(icon, { className: "h-4 w-4 shrink-0" })}
            {!collapsed && <span className="truncate">{label}</span>}
        </Button>
    );

    return (
        <div className="relative group w-full">
            {href ? (
                <Link href={href} className={cn("block", active && "pointer-events-none")}>
                    {content}
                </Link>
            ) : (
                content
            )}
            {onDelete && !collapsed && (
                <button
                    onClick={onDelete}
                    className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-red-500 hover:bg-background/80 backdrop-blur-sm rounded-md transition-all z-20 cursor-pointer"
                    title="Delete Dashboard"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            )}
        </div>
    )
}

export function Sidebar({ userRole }: SidebarProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { savedDashboards, deleteDashboard } = useDashboardStore();
    const { isSidebarCollapsed, setSuggestedChartsOpen, isSuggestedChartsOpen, setSidebarCollapsed } = useUIStore();
    const { userLevel } = useUserStore();

    // Delete Confirmation State
    const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);


    const handleDragDropClick = () => {
        setSuggestedChartsOpen(true);
        setSidebarCollapsed(true);
    };

    const confirmDelete = () => {
        if (deleteConfirmationId) {
            deleteDashboard(deleteConfirmationId);
            setDeleteConfirmationId(null);
        }
    };

    return (
        <>
            <aside
                className={cn(
                    "fixed left-0 top-0 z-40 h-screen border-r bg-background/50 backdrop-blur-xl transition-all duration-300 flex flex-col",
                    isSidebarCollapsed ? "w-16" : "w-64"
                )}
            >
                {/* Header */}
                <div className={cn(
                    "flex h-16 items-center border-b shrink-0",
                    isSidebarCollapsed ? "justify-center" : "px-6"
                )}>
                    <div className="flex items-center gap-2 font-bold text-xl text-primary">
                        <BarChart3 className="h-6 w-6" />
                        {!isSidebarCollapsed && <span>Analytica</span>}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-6">
                    {/* Main Navigation - Reordered */}
                    <div className="space-y-1">
                        {!isSidebarCollapsed && (
                            <h3 className="text-[10px] font-bold text-muted-foreground/50 px-2 mb-2 uppercase tracking-[0.2em]">Platform</h3>
                        )}

                        <NavItem
                            href="/dashboard/datasets"
                            icon={<Database />}
                            label="Datasets"
                            active={pathname === "/dashboard/datasets"}
                            collapsed={isSidebarCollapsed}
                        />

                        <NavItem
                            href="/dashboard"
                            icon={<LayoutDashboard />}
                            label="Dashboard"
                            active={pathname === "/dashboard"}
                            collapsed={isSidebarCollapsed}
                        />

                        <NavItem
                            href="/dashboard/reports"
                            icon={<FileText />}
                            label="Reports"
                            active={pathname === "/dashboard/reports"}
                            collapsed={isSidebarCollapsed}
                        />

                        {/* Drag & Drop Trigger - HIDDEN FOR BEGINNERS */}
                        {userLevel !== 'beginner' && (
                            <div onClick={handleDragDropClick} className="cursor-pointer">
                                <NavItem
                                    icon={<Move />}
                                    label="Drag & Drop"
                                    active={isSuggestedChartsOpen}
                                    collapsed={isSidebarCollapsed}
                                />
                            </div>
                        )}


                    </div>

                    {/* Saved Dashboards List */}
                    <div className="space-y-1">
                        {!isSidebarCollapsed && (
                            <div className="flex items-center justify-between px-2 text-[10px] font-bold text-muted-foreground/50 uppercase tracking-[0.2em] mb-1 mt-4">
                                <span>Saved</span>
                                <Link href="/dashboard" className="cursor-pointer hover:text-primary">
                                    <Plus className="h-3 w-3" />
                                </Link>
                            </div>
                        )}
                        {savedDashboards.length === 0 ? (
                            !isSidebarCollapsed && <div className="px-2 text-xs text-muted-foreground italic">None</div>
                        ) : (
                            savedDashboards.map(d => (
                                <NavItem
                                    key={d.id}
                                    href={`/dashboard?id=${d.id}`}
                                    icon={<LayoutDashboard />}
                                    label={d.name}
                                    collapsed={isSidebarCollapsed}
                                    active={searchParams?.get("id") === d.id}
                                    onDelete={(e: React.MouseEvent) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setDeleteConfirmationId(d.id);
                                    }}
                                />
                            ))
                        )}
                    </div>
                </div>

                {/* Bottom Settings */}
                <div className="p-3 border-t mt-auto">
                    <NavItem
                        href="/dashboard/settings"
                        icon={<Settings />}
                        label="Settings"
                        active={pathname === "/dashboard/settings"}
                        collapsed={isSidebarCollapsed}
                    />
                </div>
            </aside>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteConfirmationId} onOpenChange={(open) => !open && setDeleteConfirmationId(null)}>
                <DialogContent className="sm:max-w-[400px] bg-background border-white/10">
                    <DialogHeader>
                        <DialogTitle>Delete Dashboard?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this dashboard? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteConfirmationId(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>


        </>
    );
}
