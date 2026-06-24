import React from "react";
import { 
  Book, 
  Users, 
  Image as ImageIcon, 
  GitMerge, 
  Home, 
  Search, 
  Compass, 
  Download, 
  Clock, 
  Settings,
  ChevronRight,
  LogOut,
  Library
} from "lucide-react";

export function ObsidianArchive() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: `<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Space+Mono&display=swap" rel="stylesheet">` }} />
      <style>{`
        .font-playfair { font-family: 'Playfair Display', serif; }
        .font-mono-numbers { font-family: 'Space Mono', monospace; }
        .bg-obsidian-bg { background-color: #110f0d; }
        .bg-obsidian-sidebar { background-color: #1a1714; }
        .bg-obsidian-card { background-color: #242019; }
        .text-obsidian-gold { color: #c9a84c; }
        .text-obsidian-sepia { color: #d4c6b3; }
        .text-obsidian-muted { color: #8a7c6a; }
        .border-obsidian-gold { border-color: rgba(201, 168, 76, 0.2); }
        .border-obsidian-gold-focus { border-color: rgba(201, 168, 76, 0.6); }
        .border-obsidian-subtle { border-color: #2c2820; }
        
        /* Custom scrollbar for webkit */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #110f0d;
        }
        ::-webkit-scrollbar-thumb {
          background: #2c2820;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #363026;
        }
      `}</style>

      <div className="flex h-screen w-full bg-obsidian-bg text-obsidian-sepia overflow-hidden selection:bg-[#c9a84c] selection:text-[#110f0d]">
        
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 bg-obsidian-sidebar border-r border-obsidian-subtle flex flex-col justify-between">
          <div>
            <div className="h-20 flex items-center px-6 border-b border-obsidian-subtle">
              <Book className="w-5 h-5 text-obsidian-gold mr-3" />
              <span className="font-playfair text-xl tracking-wide text-obsidian-gold font-semibold">HeritageConnect</span>
            </div>
            
            <nav className="p-4 space-y-1">
              <div className="px-3 mb-2">
                <span className="text-xs uppercase tracking-[0.2em] text-obsidian-muted font-playfair font-semibold">Archive</span>
              </div>
              
              <NavItem icon={<Home size={18} />} label="Dashboard" active />
              <NavItem icon={<Library size={18} />} label="Families" />
              <NavItem icon={<Search size={18} />} label="Search Records" />
              <NavItem icon={<Compass size={18} />} label="Discovery" />
              <NavItem icon={<Download size={18} />} label="Import / Export" />
            </nav>
          </div>

          <div className="p-4 border-t border-obsidian-subtle">
            <button className="w-full flex items-center p-3 rounded hover:bg-[#242019] transition-colors group text-left">
              <div className="w-8 h-8 rounded bg-[#242019] border border-obsidian-gold flex items-center justify-center mr-3 text-obsidian-gold font-playfair italic">
                U
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-obsidian-sepia truncate font-playfair">User</p>
                <p className="text-xs text-obsidian-muted truncate">user@example.com</p>
              </div>
              <Settings size={16} className="text-obsidian-muted group-hover:text-obsidian-gold transition-colors" />
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          <header className="h-20 flex items-center px-10 border-b border-obsidian-subtle flex-shrink-0">
            <h1 className="font-playfair text-2xl text-obsidian-sepia tracking-wide">The Reading Room</h1>
          </header>

          <div className="p-10 max-w-6xl mx-auto w-full space-y-10">
            
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total Families" value="0" icon={<Library className="text-obsidian-gold opacity-80" size={20} />} />
              <StatCard title="People Documented" value="0" icon={<Users className="text-obsidian-gold opacity-80" size={20} />} />
              <StatCard title="Media Items" value="0" icon={<ImageIcon className="text-obsidian-gold opacity-80" size={20} />} />
              <StatCard title="Pending Matches" value="0" icon={<GitMerge className="text-obsidian-gold opacity-80" size={20} />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Families Panel */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between border-b border-obsidian-subtle pb-2">
                  <h2 className="font-playfair text-xl text-obsidian-gold tracking-wider">Your Families</h2>
                  <button className="text-xs uppercase tracking-widest text-obsidian-muted hover:text-obsidian-gold transition-colors flex items-center">
                    View Catalog <ChevronRight size={14} className="ml-1" />
                  </button>
                </div>
                
                <div className="bg-obsidian-card border border-obsidian-gold rounded-sm p-12 flex flex-col items-center justify-center text-center min-h-[320px] shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent pointer-events-none"></div>
                  
                  <Library className="w-12 h-12 text-obsidian-muted mb-4 opacity-50" />
                  <h3 className="font-playfair text-lg text-obsidian-sepia mb-2">No ledgers found</h3>
                  <p className="text-obsidian-muted text-sm max-w-md italic mb-8">
                    The archives are currently empty. Begin documenting your lineage to fill these halls with history.
                  </p>
                  
                  <button className="border border-obsidian-gold text-obsidian-gold hover:bg-[#c9a84c] hover:text-[#110f0d] transition-all px-6 py-2.5 text-sm uppercase tracking-widest font-semibold flex items-center">
                    <Book size={16} className="mr-2" /> Initialize Record
                  </button>
                </div>
              </div>

              {/* Activity Panel */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-obsidian-subtle pb-2">
                  <h2 className="font-playfair text-xl text-obsidian-gold tracking-wider">Recent Inscriptions</h2>
                </div>
                
                <div className="bg-obsidian-card border border-obsidian-subtle rounded-sm p-8 flex flex-col items-center justify-center text-center min-h-[320px]">
                  <Clock className="w-10 h-10 text-obsidian-muted mb-4 opacity-40" />
                  <p className="text-obsidian-muted text-sm italic">
                    Silence in the reading room. No recent modifications have been recorded.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button 
      className={`w-full flex items-center px-4 py-2.5 rounded-sm transition-all group ${
        active 
          ? 'bg-[#242019] text-obsidian-gold border-l-2 border-obsidian-gold' 
          : 'text-obsidian-muted hover:text-obsidian-sepia hover:bg-[#242019] border-l-2 border-transparent'
      }`}
    >
      <span className={`mr-3 ${active ? 'text-obsidian-gold' : 'text-obsidian-muted group-hover:text-obsidian-sepia'}`}>
        {icon}
      </span>
      <span className="text-sm font-medium tracking-wide">{label}</span>
    </button>
  );
}

function StatCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="bg-obsidian-card border border-obsidian-subtle p-6 rounded-sm relative overflow-hidden group hover:border-obsidian-gold transition-colors duration-500 shadow-lg">
      <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
        {icon}
      </div>
      <p className="text-xs uppercase tracking-[0.15em] text-obsidian-muted mb-4 font-semibold">{title}</p>
      <div className="flex items-end">
        <span className="text-4xl font-mono-numbers text-obsidian-sepia tracking-tighter">{value}</span>
      </div>
      <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-obsidian-gold group-hover:w-full transition-all duration-700 ease-in-out"></div>
    </div>
  );
}
