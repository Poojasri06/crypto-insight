import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { LogOut, Moon, Sun, Lock } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { isAuthenticated, user, login, register, logout, isLoading, error } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoginMode, setIsLoginMode] = useState(true);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLoginMode) {
      if (!formData.username || !formData.password) {
        toast({ description: "Please fill in all fields", variant: "destructive" });
        return;
      }
      login({
        username: formData.username,
        password: formData.password,
      });
    } else {
      if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
        toast({ description: "Please fill in all fields", variant: "destructive" });
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        toast({ description: "Passwords do not match", variant: "destructive" });
        return;
      }
      register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
    toast({ description: "You have been logged out" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your preferences and account</p>
        </div>

        <div className="grid gap-6">
          {/* Theme Settings */}
          <Card className="p-6 border border-white/10 bg-card/50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white mb-1">Theme</h2>
                <p className="text-sm text-muted-foreground">
                  Current mode: <span className="text-primary capitalize">{isDark ? "Dark" : "Light"}</span>
                </p>
              </div>
              <button
                onClick={toggleTheme}
                className="p-3 rounded-lg bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground transition-colors"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </Card>

          {/* Authentication Section */}
          {!isAuthenticated ? (
            <Card className="p-6 border border-white/10 bg-card/50">
              <h2 className="text-lg font-semibold text-white mb-6">{isLoginMode ? "Login" : "Create Account"}</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLoginMode && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <Input
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Username</label>
                  <Input
                    name="username"
                    placeholder="Your username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="bg-white/5 border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Password</label>
                  <Input
                    name="password"
                    type="password"
                    placeholder="Your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="bg-white/5 border-white/10"
                  />
                </div>

                {!isLoginMode && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Confirm Password</label>
                    <Input
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    {error instanceof Error ? error.message : "An error occurred"}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {isLoading ? "Processing..." : isLoginMode ? "Login" : "Create Account"}
                </Button>
              </form>

              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="text-sm text-muted-foreground text-center mb-4">
                  {isLoginMode ? "Don't have an account?" : "Already have an account?"}
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsLoginMode(!isLoginMode);
                    setFormData({ username: "", email: "", password: "", confirmPassword: "" });
                  }}
                  className="w-full"
                >
                  {isLoginMode ? "Create Account" : "Login"}
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-6 border border-white/10 bg-card/50">
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-white mb-4">Account</h2>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
                      <span className="text-muted-foreground">Username</span>
                      <span className="text-white font-medium">{user?.username}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
                      <span className="text-muted-foreground">Email</span>
                      <span className="text-white font-medium">{user?.email}</span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleLogout}
                  variant="destructive"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </div>
            </Card>
          )}

          {/* About Section */}
          <Card className="p-6 border border-white/10 bg-card/50">
            <h2 className="text-lg font-semibold text-white mb-2">About CryptoPulse</h2>
            <p className="text-sm text-muted-foreground">
              Real-time cryptocurrency market analytics with live price data, sentiment analysis, and market insights.
            </p>
            <p className="text-xs text-muted-foreground mt-4">Version 1.0.0</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
