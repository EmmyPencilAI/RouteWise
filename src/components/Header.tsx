import React from 'react';
import { 
  Bus, 
  ShieldAlert, 
  MapPin, 
  Sparkles, 
  PhoneCall, 
  BarChart3, 
  SlidersHorizontal,
  ChevronDown,
  AlertTriangle,
  Radio,
  Clock,
  Compass
} from 'lucide-react';
import { UserRole, CityConfig } from '../types';
import { CITIES } from '../data/seedData';

interface HeaderProps {
  currentCity: CityConfig;
  onSelectCity: (city: CityConfig) => void;
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenSos: () => void;
  onOpenAi: () => void;
  onOpenUssd: () => void;
  activeSosCount: number;
  activeIncidentsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentCity,
  onSelectCity,
  activeRole,
  onSelectRole,
  activeTab,
  onSelectTab,
  onOpenSos,
  onOpenAi,
  onOpenUssd,
  activeSosCount,
  activeIncidentsCount,
}) => {
  const [cityDropdownOpen, setCityDropdownOpen] = React.useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = React.useState(false);

  const roleLabels: Record<UserRole, { label: string; badge: string; code: string }> = {
    commuter: { label: 'Passenger / Commuter', badge: 'Commuter Mode', code: 'ROLE-01' },
    operator: { label: 'Transport Operator', badge: 'Operator Portal', code: 'ROLE-02' },
    admin: { label: 'Transport Administrator', badge: 'Transit Admin', code: 'ROLE-03' },
    safety_moderator: { label: 'Safety Moderator', badge: 'Safety Officer', code: 'ROLE-04' },
    agency: { label: 'Security Agency / LASEMA', badge: 'Emergency Partner', code: 'ROLE-05' },
    super_admin: { label: 'Super Admin', badge: 'System Control', code: 'ROLE-06' }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b-2 border-black selection:bg-black selection:text-white">
      {/* Top Editorial Architectural Bar */}
      <div className="bg-[#111111] text-white text-[11px] py-1.5 px-4 sm:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50 font-bold">
              [ VOL. 01 / AF-TR-26 ]
            </span>
            <span className="hidden md:inline text-white/80 font-editorial-serif italic text-xs">
              Multimodal Transit Architecture & Urban Navigation
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* USSD Shortcode Link */}
            <button 
              onClick={onOpenUssd}
              className="inline-flex items-center gap-1.5 border border-white/20 hover:border-white px-2 py-0.5 text-white/90 text-[10px] uppercase font-mono font-bold tracking-wider transition cursor-pointer"
              title="Interactive USSD Simulator for Non-Smartphone Users"
            >
              <PhoneCall className="w-2.5 h-2.5 text-orange-400" />
              <span>GSM USSD: *384*768#</span>
            </button>

            {/* AI Assistant Quick Pill */}
            <button
              onClick={onOpenAi}
              className="inline-flex items-center gap-1.5 bg-white text-black hover:bg-orange-400 hover:text-black px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-widest transition cursor-pointer shadow-[2px_2px_0px_#ea580c]"
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>RouteWise AI</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Brand & Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & City Selector */}
          <div className="flex items-center gap-6">
            <div 
              onClick={() => onSelectTab('navigate')}
              className="flex items-center gap-3 cursor-pointer select-none group"
            >
              <div className="w-11 h-11 bg-black text-white flex items-center justify-center font-display font-black text-lg shadow-[3px_3px_0px_#ea580c] group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:shadow-[1px_1px_0px_#ea580c] transition">
                RW
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-2xl font-black tracking-tighter uppercase text-black leading-none">
                    ROUTE<span className="text-outline-black">WISE</span>
                  </span>
                  <span className="text-[9px] font-mono font-black border border-black px-1 leading-none py-0.5">
                    AFRICA
                  </span>
                </div>
                <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-black/50 mt-1">
                  Informal Transit System
                </span>
              </div>
            </div>

            {/* City Switcher in Minimal Brutalist Box */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 border border-black bg-[#f4f4f4] hover:bg-black hover:text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-[2px_2px_0px_#000]"
              >
                <MapPin className="w-3 h-3 text-orange-600" />
                <span>{currentCity.name} [{currentCity.currency}]</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {cityDropdownOpen && (
                <div className="absolute left-0 mt-2 w-60 bg-white shadow-[4px_4px_0px_#000] border-2 border-black py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[9px] uppercase tracking-[0.2em] font-black text-black/40 border-b border-black/10 mb-1">
                    Operating Metropolises
                  </div>
                  {CITIES.map(c => (
                    <button
                      key={c.id}
                      onClick={() => {
                        onSelectCity(c);
                        setCityDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-black hover:text-white transition ${
                        currentCity.id === c.id ? 'bg-black text-white font-bold' : 'text-black font-semibold'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="uppercase tracking-wider">{c.name}</span>
                        <span className="text-[10px] opacity-60">({c.country})</span>
                      </div>
                      <span className="text-[9px] font-mono px-1 py-0.5 border border-current font-bold uppercase">
                        {c.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Desktop Editorial Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-widest font-extrabold text-black/80">
            <button
              onClick={() => onSelectTab('navigate')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'navigate' ? 'border-black text-black' : 'border-transparent text-black/50 hover:text-black'
              }`}
            >
              <span>01 / Navigation</span>
            </button>

            <button
              onClick={() => onSelectTab('map')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'map' ? 'border-black text-black' : 'border-transparent text-black/50 hover:text-black'
              }`}
            >
              <span>02 / Atlas Map</span>
            </button>

            <button
              onClick={() => onSelectTab('fares')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'fares' ? 'border-black text-black' : 'border-transparent text-black/50 hover:text-black'
              }`}
            >
              <span>03 / Fare Index</span>
            </button>

            <button
              onClick={() => onSelectTab('safety')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'safety' ? 'border-black text-black' : 'border-transparent text-black/50 hover:text-black'
              }`}
            >
              <span>04 / Safety Radar</span>
              {activeIncidentsCount > 0 && (
                <span className="w-1.5 h-1.5 bg-orange-600"></span>
              )}
            </button>

            <button
              onClick={() => onSelectTab('ussd')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'ussd' ? 'border-black text-black' : 'border-transparent text-black/50 hover:text-black'
              }`}
            >
              <span>05 / GSM USSD</span>
            </button>

            <button
              onClick={() => onSelectTab('analytics')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'analytics' ? 'border-black text-black' : 'border-transparent text-black/50 hover:text-black'
              }`}
            >
              <span>06 / H3 Grids</span>
            </button>
          </nav>

          {/* Right Actions: Role Switcher & SOS Button */}
          <div className="flex items-center gap-3">
            {/* Role Switcher in Brutalist Dropdown */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 border border-black bg-white hover:bg-black hover:text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-[2px_2px_0px_#000]"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span className="hidden md:inline font-mono">{roleLabels[activeRole].code}</span>
                <span className="hidden xl:inline">{roleLabels[activeRole].badge}</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white shadow-[4px_4px_0px_#000] border-2 border-black py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[9px] uppercase tracking-[0.2em] font-black text-black/40 border-b border-black/10 mb-1">
                    System Identity Protocol
                  </div>
                  {(Object.keys(roleLabels) as UserRole[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        onSelectRole(r);
                        setRoleDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-black hover:text-white transition ${
                        activeRole === r ? 'bg-black text-white font-bold' : 'text-black'
                      }`}
                    >
                      <div>
                        <div className="font-bold uppercase tracking-wider text-[11px]">{roleLabels[r].label}</div>
                        <div className="text-[9px] font-mono opacity-60">{roleLabels[r].code}</div>
                      </div>
                      {activeRole === r && (
                        <span className="w-1.5 h-1.5 bg-orange-400"></span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stark High-Contrast SOS Button */}
            <button
              onClick={onOpenSos}
              className="inline-flex items-center gap-1.5 bg-black text-white hover:bg-red-600 font-display font-black text-xs px-4 py-2 border-2 border-black shadow-[3px_3px_0px_#ea580c] hover:shadow-[1px_1px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition cursor-pointer tracking-wider uppercase"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              <span>SOS DISPATCH</span>
              {activeSosCount > 0 && (
                <span className="bg-red-600 text-white text-[9px] font-mono px-1 py-0.2 border border-white">
                  {activeSosCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex lg:hidden overflow-x-auto py-2 border-t border-black/10 gap-2 scrollbar-none text-[10px] font-black uppercase tracking-widest">
          <button
            onClick={() => onSelectTab('navigate')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'navigate' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            01/Nav
          </button>
          <button
            onClick={() => onSelectTab('map')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'map' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            02/Map
          </button>
          <button
            onClick={() => onSelectTab('fares')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'fares' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            03/Fares
          </button>
          <button
            onClick={() => onSelectTab('safety')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'safety' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            04/Radar
          </button>
          <button
            onClick={() => onSelectTab('ussd')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'ussd' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            05/GSM
          </button>
          <button
            onClick={() => onSelectTab('analytics')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'analytics' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            06/Grids
          </button>
        </div>
      </div>
    </header>
  );
};
