"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, UserRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Shield, BarChart3, Eye, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [loading, setLoading] = useState<UserRole | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);

  const handleLogin = async (role: UserRole) => {
    setLoading(role);
    // Simulate network delay for effect
    await new Promise((resolve) => setTimeout(resolve, 800));
    login(role);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background relative overflow-hidden">
      {/* Background Animated Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div 
          animate={{ x: [0, 100, 0], y: [0, -50, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ x: [0, -100, 0], y: [0, 50, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-1/4 -right-20 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-3xl"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="z-10 w-full max-w-md p-4"
      >
        <Card className="glass-panel border-white/10 shadow-2xl">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-2">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight">Welcome Back</CardTitle>
            <CardDescription className="text-base">
              Select your role to access the analytics workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            <RoleButton 
              role="admin" 
              icon={<Shield className="w-5 h-5" />} 
              label="Administrator" 
              description="Full access to manage users and datasets"
              loading={loading === 'admin'}
              onClick={() => handleLogin('admin')}
            />
            
            <RoleButton 
              role="analyst" 
              icon={<BarChart3 className="w-5 h-5" />} 
              label="Data Analyst" 
              description="Create dashboards and explore insights"
              loading={loading === 'analyst'}
              onClick={() => handleLogin('analyst')}
            />
            
            <RoleButton 
              role="viewer" 
              icon={<Eye className="w-5 h-5" />} 
              label="Viewer" 
              description="View-only access to published dashboards"
              loading={loading === 'viewer'}
              onClick={() => handleLogin('viewer')}
            />

          </CardContent>
          <CardFooter className="justify-center text-xs text-muted-foreground">
            Protected by Enterprise Role-Based Access Control
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}

function RoleButton({ role, icon, label, description, loading, onClick }: any) {
  return (
    <Button 
      variant="outline" 
      className="w-full h-auto p-4 flex items-center justify-start gap-4 hover:border-primary/50 hover:bg-primary/5 transition-all group relative overflow-hidden"
      onClick={onClick}
      disabled={!!loading}
    >
      <div className={`p-2 rounded-lg ${
        role === 'admin' ? 'bg-red-500/10 text-red-500' : 
        role === 'analyst' ? 'bg-blue-500/10 text-blue-500' : 
        'bg-green-500/10 text-green-500'
      }`}>
        {icon}
      </div>
      <div className="flex-1 text-left">
        <div className="font-semibold text-foreground flex items-center gap-2">
          {label}
        </div>
        <div className="text-xs text-muted-foreground font-normal">
          {description}
        </div>
      </div>
      {loading ? (
        <div className="absolute right-4 animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
      ) : (
        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100" />
      )}
    </Button>
  )
}
