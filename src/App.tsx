import React from 'react';
import { ExternalLink } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar, GoatLogoMark } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { RouteExplorer } from './components/RouteExplorer';
import { CommunityView } from './components/CommunityView';
import { KnowledgeBaseView } from './components/KnowledgeBaseView';
import { AdminDashboardView, CustomerJourneyView, GarageView } from './components/GarageAndAdminViews';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/ToastContainer';

const AppShell: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0B] text-white">
      <Navbar />

      <main className="flex-1 pb-20 md:pb-6">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'routes' && <RouteExplorer />}
        {activeTab === 'community' && <CommunityView />}
        {activeTab === 'knowledge' && <KnowledgeBaseView />}
        {activeTab === 'garage' && <GarageView />}
        {activeTab === 'admin' && <AdminDashboardView />}
        {activeTab === 'journey' && <CustomerJourneyView />}
      </main>

      {/* Royal Enfield-inspired Dark Footer */}
      <footer className="bg-black border-t border-[#222222] pb-20 md:pb-8 pt-8 px-4 sm:px-6 text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <GoatLogoMark className="w-7 h-7" />
              <span className="font-display font-black tracking-wider text-sm text-white">
                GOAT<span className="text-[#DA291C]">HERDER</span> • #เด็กเลี้ยงแพะ
              </span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Prototype Web App คอมมูนิตี้คนรักรถ Royal Enfield ประเทศไทย แนะนำเส้นทาง แหล่งพักรถ ที่พักระหว่างทาง
              แผนที่มอเตอร์ไซค์วิ่งตาม Waypoint และคลังความรู้สายทัวร์ริ่ง
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-display font-bold uppercase tracking-wider text-zinc-200">เมนูลัด</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              <button type="button" onClick={() => setActiveTab('routes')} className="hover:text-[#DA291C]">
                แผนที่มอเตอร์ไซค์วิ่งตาม Waypoint
              </button>
              <button type="button" onClick={() => setActiveTab('community')} className="hover:text-[#DA291C]">
                คอมมูนิตี้ #เด็กเลี้ยงแพะ
              </button>
              <button type="button" onClick={() => setActiveTab('knowledge')} className="hover:text-[#DA291C]">
                คลังความรู้ Royal Enfield
              </button>
              <button type="button" onClick={() => setActiveTab('journey')} className="hover:text-[#DA291C]">
                ผลการศึกษา Customer Journey
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-display font-bold uppercase tracking-wider text-zinc-200">ลิงก์อ้างอิง</div>
            <div className="flex flex-col gap-1.5">
              <a
                href="https://www.facebook.com/profile.php?id=61593137486083"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#C9A45C] hover:text-white"
              >
                Facebook Page: #เด็กเลี้ยงแพะ <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://www.royalenfield.com/th/th/motorcycles/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white"
              >
                Royal Enfield Thailand (อ้างอิงธีมสี & ฟอนต์) <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <AuthModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
