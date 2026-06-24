import { Link, useLocation } from "wouter";
import { Activity, Trees, Search, Compass, FileInput, Bell, ChevronDown, LogOut } from "lucide-react";
import { useUser, useClerk } from "@clerk/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useRef, useEffect } from "react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Activity },
  { name: "Families", href: "/families", icon: Trees },
  { name: "Search", href: "/search", icon: Search },
  { name: "Discovery", href: "/discovery", icon: Compass },
  { name: "Import / Export", href: "/gedcom", icon: FileInput },
];

function ProfileDropdown() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-full hover:bg-muted transition-colors"
      >
        <Avatar className="h-8 w-8 rounded-full">
          <AvatarImage src={user?.imageUrl} />
          <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
            {user?.firstName?.charAt(0) || "U"}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium text-foreground hidden xl:block max-w-[100px] truncate">
          {user?.firstName || "Account"}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden xl:block" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-card rounded-xl shadow-xl border border-card-border z-50 overflow-hidden">
          <div className="p-3 border-b border-border">
            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
              <Avatar className="h-12 w-12 rounded-full">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                  {user?.firstName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm text-foreground">{user?.fullName || "User"}</p>
                <p className="text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
              </div>
            </div>
          </div>
          <div className="p-2">
            <button
              onClick={() => signOut({ redirectUrl: "/" })}
              className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm text-foreground"
            >
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <LogOut className="h-4 w-4 text-foreground" />
              </div>
              <span>Log out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TopNav() {
  const [location] = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-card shadow-sm z-50 border-b border-border">
      <div className="flex items-center h-full">
        <div className="flex items-center gap-2 px-4 w-72 flex-shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <img src="/logo.svg" alt="HeritageConnect" className="w-6 h-6 brightness-0 invert" />
            </div>
            <span className="font-bold text-primary text-lg hidden sm:block">HeritageConnect</span>
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center gap-1 px-2">
          {navigation.map((item) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <Link key={item.name} href={item.href}>
                <button
                  className={`relative flex items-center justify-center px-6 h-12 rounded-lg transition-colors group ${
                    isActive
                      ? "text-primary border-b-[3px] border-primary rounded-none"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                  title={item.name}
                >
                  <item.icon className="h-6 w-6" />
                  {isActive && (
                    <span className="sr-only">{item.name}</span>
                  )}
                </button>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 px-4 w-72 justify-end flex-shrink-0">
          <button className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/70 transition-colors relative">
            <Bell className="h-5 w-5 text-foreground" />
          </button>
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}

function LeftSidebar() {
  const [location] = useLocation();
  const { user } = useUser();

  return (
    <aside className="fixed top-14 left-0 w-72 h-[calc(100vh-56px)] bg-card overflow-y-auto p-2 hidden lg:block border-r border-border">
      <div className="p-2 mb-2">
        <Link href="/dashboard">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted transition-colors cursor-pointer">
            <Avatar className="h-9 w-9 rounded-full flex-shrink-0">
              <AvatarImage src={user?.imageUrl} />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-bold">
                {user?.firstName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <span className="font-semibold text-sm text-foreground truncate">
              {user?.fullName || "User"}
            </span>
          </div>
        </Link>
      </div>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const isActive = location === item.href || location.startsWith(`${item.href}/`);
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isActive ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <item.icon className={`h-5 w-5 ${isActive ? "text-primary-foreground" : "text-foreground"}`} />
                </div>
                <span className={`text-sm font-medium ${isActive ? "font-semibold" : ""}`}>
                  {item.name}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 mx-3 border-t border-border pt-4">
        <p className="text-xs text-muted-foreground px-1">
          HeritageConnect · Privacy · Terms
        </p>
      </div>
    </aside>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <div className="pt-14 flex min-h-[calc(100vh-56px)]">
        <LeftSidebar />
        <main className="flex-1 lg:ml-72 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
