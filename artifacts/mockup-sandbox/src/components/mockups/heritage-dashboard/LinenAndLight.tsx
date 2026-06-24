import React, { useEffect } from "react";
import { 
  BookHeart, 
  Users, 
  Image as ImageIcon, 
  Sparkles, 
  Home, 
  Search, 
  Compass, 
  Download,
  Plus,
  History,
  Trees,
  Settings,
  LogOut,
  Leaf
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function LinenAndLight() {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <div 
      className="flex h-screen w-full overflow-hidden text-[#3a3532]"
      style={{ 
        backgroundColor: "#faf7f2", 
        fontFamily: "system-ui, -apple-system, sans-serif" 
      }}
    >
      {/* Sidebar */}
      <aside 
        className="w-64 flex flex-col justify-between border-r border-[#e8e2d5]"
        style={{ backgroundColor: "#f5f0e8" }}
      >
        <div>
          <div className="p-8 flex items-center gap-3">
            <Trees className="w-6 h-6 text-[#6b7c5e]" strokeWidth={1.5} />
            <span 
              className="text-xl tracking-wide font-medium"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              HeritageConnect
            </span>
          </div>
          
          <nav className="px-4 space-y-1 mt-2">
            <NavItem icon={<Home />} label="Dashboard" active />
            <NavItem icon={<BookHeart />} label="Families" />
            <NavItem icon={<Search />} label="Search" />
            <NavItem icon={<Compass />} label="Discovery" />
            <NavItem icon={<Download />} label="Import/Export" />
          </nav>
        </div>

        <div className="p-4 mb-4">
          <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#eae3d5] transition-colors cursor-pointer">
            <div className="h-10 w-10 border border-[#e8e2d5] bg-[#e8e2d5] rounded-full flex items-center justify-center text-[#6b7c5e] font-serif font-medium">
              AO
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-[#3a3532]">Amara Osei</span>
              <span className="text-xs text-[#7c756e]">amara@example.com</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-12">
        <div className="max-w-5xl mx-auto space-y-12">
          
          <header>
            <h1 
              className="text-4xl text-[#2a2624] font-medium tracking-tight"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Good morning, Amara
            </h1>
            <p className="text-[#7c756e] mt-2 italic text-lg" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              Every family has a story. Let's start writing yours.
            </p>
          </header>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard icon={<BookHeart />} label="Total Families" value="0" />
            <StatCard icon={<Users />} label="People Documented" value="0" />
            <StatCard icon={<ImageIcon />} label="Media Items" value="0" />
            <StatCard icon={<Sparkles />} label="Pending Matches" value="0" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Your Families Panel */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 
                  className="text-2xl text-[#2a2624]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  Your Families
                </h2>
                <Button 
                  variant="ghost" 
                  className="text-[#c0714f] hover:text-[#a05a3c] hover:bg-transparent px-0 font-medium"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Start a new tree
                </Button>
              </div>

              <div 
                className="bg-white rounded-xl p-12 flex flex-col items-center justify-center text-center shadow-sm"
                style={{ 
                  boxShadow: "0 4px 24px rgba(0,0,0,0.02), 0 1px 4px rgba(0,0,0,0.01)",
                  minHeight: "320px"
                }}
              >
                <div className="w-16 h-16 rounded-full bg-[#faf7f2] flex items-center justify-center mb-6">
                  <Trees className="w-8 h-8 text-[#6b7c5e] opacity-70" strokeWidth={1} />
                </div>
                <h3 
                  className="text-2xl mb-3 text-[#2a2624]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  The roots are waiting
                </h3>
                <p className="text-[#7c756e] max-w-md mb-8 leading-relaxed">
                  Your family history is a blank canvas. Begin by adding yourself, and watch the branches grow as you discover your ancestors.
                </p>
                <Button 
                  className="bg-[#c0714f] hover:bg-[#a05a3c] text-white rounded-full px-8 py-6 text-md font-medium shadow-sm transition-all hover:shadow"
                >
                  Create your first family tree
                </Button>
              </div>
            </div>

            {/* Recent Activity Panel */}
            <div className="space-y-6">
              <h2 
                className="text-2xl text-[#2a2624]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Recent Activity
              </h2>

              <div 
                className="bg-white rounded-xl p-8 flex flex-col items-center justify-center text-center shadow-sm"
                style={{ 
                  boxShadow: "0 4px 24px rgba(0,0,0,0.02), 0 1px 4px rgba(0,0,0,0.01)",
                  minHeight: "320px"
                }}
              >
                <div className="w-12 h-12 rounded-full bg-[#faf7f2] flex items-center justify-center mb-4">
                  <History className="w-5 h-5 text-[#c0714f] opacity-70" strokeWidth={1.5} />
                </div>
                <p className="text-[#7c756e] italic" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.1rem" }}>
                  Quiet around here...
                </p>
                <p className="text-[#968e86] text-sm mt-2 max-w-[200px] leading-relaxed">
                  Updates to your family trees will appear as you work.
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div 
      className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 ${
        active 
          ? "bg-[#6b7c5e]/10 text-[#6b7c5e] font-medium" 
          : "text-[#7c756e] hover:bg-[#eae3d5] hover:text-[#3a3532]"
      }`}
    >
      <div className={`w-5 h-5 ${active ? "opacity-100" : "opacity-70"}`}>
        {React.cloneElement(icon as React.ReactElement, { strokeWidth: active ? 2 : 1.5 })}
      </div>
      <span>{label}</span>
      {active && <Leaf className="w-3 h-3 ml-auto opacity-50" />}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div 
      className="bg-white p-6 rounded-xl flex flex-col justify-between"
      style={{ 
        boxShadow: "0 4px 24px rgba(0,0,0,0.02), 0 1px 4px rgba(0,0,0,0.01)",
      }}
    >
      <div className="flex justify-between items-start mb-6">
        <span className="text-[#7c756e] font-medium text-sm">{label}</span>
        <div className="text-[#6b7c5e] opacity-60">
          {React.cloneElement(icon as React.ReactElement, { className: "w-5 h-5", strokeWidth: 1.5 })}
        </div>
      </div>
      <div 
        className="text-4xl text-[#2a2624]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {value}
      </div>
    </div>
  );
}
