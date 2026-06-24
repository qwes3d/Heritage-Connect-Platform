import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Compass, 
  DownloadCloud, 
  LayoutDashboard, 
  Plus, 
  FileText, 
  Image as ImageIcon, 
  GitMerge,
  ArrowRight,
  Settings,
  Bell
} from 'lucide-react';

export function Kinship() {
  const [activeNav, setActiveNav] = useState('Dashboard');

  return (
    <div className="flex h-screen w-full font-sans overflow-hidden" style={{ backgroundColor: '#fffef9', fontFamily: "'Nunito', sans-serif" }}>
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Outfit:wght@500;600;700;800&display=swap');
        .font-display { font-family: 'Outfit', sans-serif; }
      `}} />
      
      {/* Sidebar */}
      <div className="w-72 flex flex-col justify-between shadow-2xl relative z-10" style={{ backgroundColor: '#1d4035' }}>
        <div>
          <div className="p-8 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: '#f0a500' }}>
              <Users className="w-6 h-6" />
            </div>
            <span className="text-white text-2xl font-display font-bold tracking-wide">Kinship</span>
          </div>
          
          <nav className="mt-4 flex flex-col gap-2 px-4">
            <NavItem icon={<LayoutDashboard />} label="Dashboard" active={activeNav === 'Dashboard'} onClick={() => setActiveNav('Dashboard')} />
            <NavItem icon={<Users />} label="Families" active={activeNav === 'Families'} onClick={() => setActiveNav('Families')} />
            <NavItem icon={<Search />} label="Search" active={activeNav === 'Search'} onClick={() => setActiveNav('Search')} />
            <NavItem icon={<Compass />} label="Discovery" active={activeNav === 'Discovery'} onClick={() => setActiveNav('Discovery')} />
            <NavItem icon={<DownloadCloud />} label="Import/Export" active={activeNav === 'Import/Export'} onClick={() => setActiveNav('Import/Export')} />
          </nav>
        </div>

        <div className="p-6 mt-auto">
          <div className="rounded-2xl p-4 flex items-center gap-4 transition-colors hover:bg-white/5 cursor-pointer border border-white/10">
            <img 
              src="/__mockup/images/amara-avatar.jpg" 
              alt="Amara Osei" 
              className="w-12 h-12 rounded-full object-cover border-2 border-white/20"
              onError={(e) => {
                e.currentTarget.src = "https://ui-avatars.com/api/?name=Amara+Osei&background=f0a500&color=fff";
              }}
            />
            <div className="flex-1 overflow-hidden">
              <h4 className="text-white font-bold truncate">Amara Osei</h4>
              <p className="text-white/60 text-sm truncate">amara@example.com</p>
            </div>
            <Settings className="w-5 h-5 text-white/40" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <header className="px-10 py-10 flex justify-between items-center">
          <div>
            <h1 className="text-5xl font-display font-bold text-gray-900 tracking-tight">
              Welcome Back, Amara
            </h1>
            <p className="text-gray-500 mt-2 text-lg">Let's continue building your family's legacy today.</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="w-12 h-12 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="px-6 py-3 rounded-full text-white font-bold shadow-lg shadow-[#f0a500]/20 flex items-center gap-2 hover:opacity-90 transition-opacity" style={{ backgroundColor: '#f0a500' }}>
              <Plus className="w-5 h-5" />
              New Family
            </button>
          </div>
        </header>

        <main className="px-10 pb-12">
          {/* Stat Cards */}
          <div className="grid grid-cols-4 gap-6 mb-10">
            <StatCard title="Total Families" value="0" icon={<Users className="w-6 h-6"/>} color="#f0a500" />
            <StatCard title="People Documented" value="0" icon={<FileText className="w-6 h-6"/>} color="#d4622a" />
            <StatCard title="Media Items" value="0" icon={<ImageIcon className="w-6 h-6"/>} color="#1d4035" />
            <StatCard title="Pending Matches" value="0" icon={<GitMerge className="w-6 h-6"/>} color="#4f46e5" />
          </div>

          <div className="grid grid-cols-3 gap-8">
            {/* Your Families */}
            <div className="col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-display font-bold text-gray-900">Your Families</h2>
                <button className="text-sm font-bold text-gray-400 hover:text-gray-900 transition-colors">View All</button>
              </div>
              
              <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-sm bg-white" style={{ color: '#f0a500' }}>
                  <Users className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-display font-bold text-gray-900 mb-2">No families yet</h3>
                <p className="text-gray-500 max-w-sm mx-auto mb-8">
                  Every great legacy starts with a single step. Create your first family tree and start documenting your history.
                </p>
                <button className="px-8 py-4 rounded-full text-white font-bold shadow-lg flex items-center gap-2 hover:opacity-90 transition-all hover:scale-105" style={{ backgroundColor: '#f0a500' }}>
                  Start your journey <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="col-span-1 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-display font-bold text-gray-900">Activity</h2>
              </div>
              
              <div className="flex flex-col items-center justify-center py-12 text-center h-[350px]">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-gray-50 text-gray-400">
                  <Compass className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">It's quiet here</h3>
                <p className="text-gray-400 text-sm">
                  Your recent additions and discoveries will appear here.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group text-left ${
        active 
          ? 'bg-white/10 text-white font-bold shadow-sm' 
          : 'text-white/60 hover:bg-white/5 hover:text-white font-semibold'
      }`}
    >
      <div className={`transition-colors ${active ? 'text-[#f0a500]' : 'text-white/40 group-hover:text-white/80'}`}>
        {icon}
      </div>
      <span className="text-lg">{label}</span>
      {active && (
        <div className="ml-auto w-2 h-2 rounded-full" style={{ backgroundColor: '#f0a500' }} />
      )}
    </button>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border-y border-r border-gray-100 border-l-8 flex items-center justify-between group hover:shadow-md transition-shadow relative overflow-hidden" style={{ borderLeftColor: color }}>
      <div className="absolute -right-6 -top-6 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-500" style={{ color }}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-32 h-32" })}
      </div>
      
      <div>
        <p className="text-gray-500 font-semibold mb-1">{title}</p>
        <h3 className="text-5xl font-display font-bold text-gray-900">{value}</h3>
      </div>
      <div className="w-14 h-14 rounded-full flex items-center justify-center bg-gray-50" style={{ color }}>
        {icon}
      </div>
    </div>
  );
}
