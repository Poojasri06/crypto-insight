import { Zap, Search, Settings, Moon, Sun, LogOut, Wifi, WifiOff } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { useLocation } from "wouter";
import { useOfflineStatus } from "@/hooks/use-offline-status";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

const navTabs = ["Top", "Trending", "Most Visited", "Gainers", "Most Active", "Sentiment", "Compare"];

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  currency: string;
  onCurrencyChange: (currency: string) => void;
  search: string;
  onSearchChange: (search: string) => void;
}

export function Header({
  activeTab,
  onTabChange,
  currency,
  onCurrencyChange,
  search,
  onSearchChange,
}: HeaderProps) {
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated, user, logout } = useAuth();
  const { isOnline, lastSyncTime } = useOfflineStatus();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const formatLastSyncTime = () => {
    if (!lastSyncTime) return "Never";
    const diff = Date.now() - lastSyncTime;
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return `${Math.floor(diff / 3600000)}h ago`;
  };

  return (
    <header className="border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
      {/* Offline Banner */}
      {!isOnline && (
        <Alert className="border-0 rounded-none bg-yellow-500/10 border-b border-yellow-500/30 mb-0">
          <WifiOff className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-700 ml-2">
            You are offline. Showing cached data from {formatLastSyncTime()}. Data will sync when connection is restored.
          </AlertDescription>
        </Alert>
      )}
      <div className="max-w-full px-4 sm:px-6 lg:px-8 py-4 space-y-4">
        {/* Top Row: Logo + Search + Toggles */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setLocation("/")}>
            <div className="bg-gradient-to-tr from-primary to-purple-500 p-2 rounded-lg shadow-lg shadow-primary/20">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white">
                Crypto<span className="text-primary">Pulse</span>
              </span>
              <div className="text-xs text-muted-foreground">Real-Time Cryptocurrency Market Analytics</div>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            {/* Search */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-muted-foreground focus-within:border-primary transition-colors">
              <Search className="w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search coins..." 
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="bg-transparent border-0 outline-none text-white w-32 placeholder-muted-foreground"
              />
            </div>

            {/* Currency Toggle */}
            <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10">
              {["USD", "INR"].map((c) => (
                <button
                  key={c}
                  onClick={() => onCurrencyChange(c)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Online Status */}
            <div className={`p-2 rounded-lg border transition-colors ${
              isOnline 
                ? "bg-green-500/10 border-green-500/30" 
                : "bg-yellow-500/10 border-yellow-500/30"
            }`}>
              {isOnline ? (
                <Wifi className="w-4 h-4 text-green-600" />
              ) : (
                <WifiOff className="w-4 h-4 text-yellow-600" />
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground transition-colors"
              title={isDark ? "Light mode" : "Dark mode"}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Settings & User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground transition-colors" title="Settings">
                  <Settings className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {isAuthenticated && user ? (
                  <>
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-semibold text-foreground">{user.username}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setLocation("/settings")}>
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-400 cursor-pointer">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem onClick={() => setLocation("/settings")}>
                    Login / Register
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-2 border-b border-white/5">
          {navTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
