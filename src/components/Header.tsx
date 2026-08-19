import React, { useState } from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  Sparkles, 
  PhoneCall, 
  SlidersHorizontal,
  ChevronDown,
  AlertTriangle,
  Globe,
  Languages,
  Navigation,
  DollarSign,
  Radio,
  Layers,
  Award,
  Bookmark,
  MessageSquare,
  Flame,
  Sun
} from 'lucide-react';
import { UserRole, CityConfig, CountryConfig, LanguageCode } from '../types';
import { COUNTRIES, CITIES_DATA } from '../data/nigeriaCitiesData';
import { TRANSLATIONS } from '../data/localization';

interface HeaderProps {
  currentCountry: CountryConfig;
  onSelectCountry: (country: CountryConfig) => void;
  currentCity: CityConfig;
  onSelectCity: (city: CityConfig) => void;
  currentLang: LanguageCode;
  onSelectLang: (lang: LanguageCode) => void;
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenSos: () => void;
  onOpenAi: () => void;
  onOpenUssd: () => void;
  onOpenReputation?: () => void;
  onOpenSavedRoutes?: () => void;
  onOpenDailyBriefing?: () => void;
  activeSosCount: number;
  activeIncidentsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentCountry,
  onSelectCountry,
  currentCity,
  onSelectCity,
  currentLang,
  onSelectLang,
  activeRole,
  onSelectRole,
  activeTab,
  onSelectTab,
  onOpenSos,
  onOpenAi,
  onOpenUssd,
  onOpenReputation,
  onOpenSavedRoutes,
  onOpenDailyBriefing,
  activeSosCount,
  activeIncidentsCount,
}) => {
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  const languages: { code: LanguageCode; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'pcm', label: 'Pidgin', native: 'Naija Pidgin' },
    { code: 'yo', label: 'Yoruba', native: 'Èdè Yorùbá' },
    { code: 'ig', label: 'Igbo', native: 'Asụsụ Igbo' },
    { code: 'ha', label: 'Hausa', native: 'Harshen Hausa' },
  ];

  const roleLabels: Record<UserRole, { label: string; badge: string; code: string }> = {
    commuter: { label: t.roleCommuter, badge: 'Commuter Mode', code: 'ROLE-01' },
    operator: { label: t.roleOperator, badge: 'Operator Portal', code: 'ROLE-02' },
    admin: { label: t.roleAdmin, badge: 'Transit Admin', code: 'ROLE-03' },
    safety_moderator: { label: t.roleModerator, badge: 'Safety Officer', code: 'ROLE-04' },
    agency: { label: t.roleAgency, badge: 'Emergency Partner', code: 'ROLE-05' },
    super_admin: { label: 'Super Admin', badge: 'System Control', code: 'ROLE-06' }
  };

  // Filter cities by active country
  const countryCities = CITIES_DATA.filter(c => c.countryId === currentCountry.id);

  return (
    <header className="sticky top-0 z-40 bg-white border-b-2 border-black selection:bg-orange-600 selection:text-white shadow-xs">
      {/* Top Editorial Architectural Bar */}
      <div className="bg-[#111827] text-white text-[11px] py-1.5 px-4 sm:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-orange-400 font-bold">
              [ {currentCountry.name.toUpperCase()} / {currentCity.name.toUpperCase()} ]
            </span>
            <span className="hidden md:inline text-white/80 font-serif italic text-xs">
              "{t.tagline}"
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            {/* User Reputation Quick Pill */}
            {onOpenReputation && (
              <button
                onClick={onOpenReputation}
                className="inline-flex items-center gap-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 px-2 py-0.5 text-[10px] font-bold rounded-sm transition cursor-pointer"
                title="View Contributor Reputation, Badges & Streaks"
              >
                <Flame className="w-3 h-3 text-orange-400 fill-orange-400" />
                <span>7d Streak</span>
                <span className="text-white/60">|</span>
                <span>Lvl 3 Insider</span>
              </button>
            )}

            {/* Saved Routes Pill */}
            {onOpenSavedRoutes && (
              <button
                onClick={onOpenSavedRoutes}
                className="hidden sm:inline-flex items-center gap-1 border border-white/25 hover:border-orange-400 px-2 py-0.5 text-white text-[10px] uppercase font-mono font-bold transition cursor-pointer"
                title="Your Saved Routes"
              >
                <Bookmark className="w-2.5 h-2.5 text-orange-400" />
                <span>Saved Routes</span>
              </button>
            )}

            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setLangDropdownOpen(!langDropdownOpen);
                  setCityDropdownOpen(false);
                  setRoleDropdownOpen(false);
                }}
                className="inline-flex items-center gap-1 border border-white/25 hover:border-orange-400 px-2 py-0.5 text-white text-[10px] font-mono font-bold uppercase transition cursor-pointer"
                title="Change Platform Language"
              >
                <Languages className="w-3 h-3 text-orange-400" />
                <span>{currentLang.toUpperCase()}</span>
                <ChevronDown className="w-2.5 h-2.5 opacity-60" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-1 w-44 bg-white text-black shadow-[4px_4px_0px_#000] border-2 border-black py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[8px] uppercase tracking-widest font-black text-black/50 border-b border-black/10">
                    Language / Èdè / Asụsụ / Harshe
                  </div>
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        onSelectLang(l.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-orange-600 hover:text-white transition ${
                        currentLang === l.code ? 'bg-black text-white font-bold' : 'text-black'
                      }`}
                    >
                      <span>{l.native}</span>
                      <span className="text-[9px] font-mono uppercase">{l.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* USSD Shortcode Link */}
            <button 
              onClick={onOpenUssd}
              className="inline-flex items-center gap-1.5 border border-white/25 hover:border-orange-400 px-2 py-0.5 text-white text-[10px] uppercase font-mono font-bold tracking-wider transition cursor-pointer"
              title="Interactive USSD Simulator for Non-Smartphone Users"
            >
              <PhoneCall className="w-2.5 h-2.5 text-orange-400" />
              <span>USSD: {currentCountry.ussdCode}</span>
            </button>

            {/* AI Assistant Quick Pill */}
            <button
              onClick={onOpenAi}
              className="inline-flex items-center gap-1.5 bg-orange-600 text-white hover:bg-black px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-widest transition cursor-pointer shadow-[2px_2px_0px_#000]"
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
          <div className="flex items-center gap-4 sm:gap-6">
            <div 
              onClick={() => onSelectTab('navigate')}
              className="flex items-center gap-3 cursor-pointer select-none group"
            >
              <div className="w-11 h-11 bg-orange-600 text-white flex items-center justify-center font-display font-black text-xl shadow-[3px_3px_0px_#000000] group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition">
                RW
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-2xl font-black tracking-tight uppercase text-black leading-none">
                    ROUTE<span className="text-orange-600">WISE</span>
                  </span>
                  <span className="text-[9px] font-mono font-black border border-black bg-black text-white px-1 leading-none py-0.5">
                    {currentCountry.code}
                  </span>
                </div>
                <span className="text-[9px] uppercase tracking-[0.25em] font-bold text-black/60 mt-1">
                  Transportation Intelligence
                </span>
              </div>
            </div>

            {/* City & Country Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setCityDropdownOpen(!cityDropdownOpen);
                  setLangDropdownOpen(false);
                  setRoleDropdownOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 border-2 border-black bg-[#fefefe] hover:bg-orange-50 text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-[2px_2px_0px_#000]"
              >
                <MapPin className="w-3.5 h-3.5 text-orange-600" />
                <span className="font-bold">{currentCity.name}</span>
                <span className="text-[10px] font-mono text-black/60">[{currentCity.currencySymbol}]</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {cityDropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 max-h-96 overflow-y-auto bg-white shadow-[5px_5px_0px_#000] border-2 border-black py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  {/* Country Selector Segment */}
                  <div className="px-3 py-1.5 text-[9px] uppercase tracking-widest font-black text-black/50 bg-neutral-100 border-b border-black/10 flex items-center justify-between">
                    <span>Active Country Network</span>
                    <Globe className="w-3 h-3 text-orange-600" />
                  </div>
                  <div className="p-1.5 grid grid-cols-2 gap-1 border-b border-black/15">
                    {COUNTRIES.map(country => (
                      <button
                        key={country.id}
                        onClick={() => {
                          onSelectCountry(country);
                          const defCity = CITIES_DATA.find(c => c.id === country.defaultCityId) || CITIES_DATA[0];
                          onSelectCity(defCity);
                        }}
                        className={`text-left px-2 py-1 text-[11px] font-bold uppercase border transition ${
                          currentCountry.id === country.id
                            ? 'bg-black text-white border-black shadow-[1px_1px_0px_#ea580c]'
                            : 'bg-white text-black border-neutral-300 hover:border-black'
                        }`}
                      >
                        {country.name}
                        {country.status !== 'active' && (
                          <span className="text-[8px] font-mono ml-1 opacity-70">({country.status})</span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Cities in Active Country */}
                  <div className="px-3 py-1.5 text-[9px] uppercase tracking-widest font-black text-black/50 bg-neutral-100 border-b border-black/10 mt-1">
                    {currentCountry.name} Metropolises ({countryCities.length})
                  </div>
                  <div className="py-1">
                    {countryCities.map(c => (
                      <button
                        key={c.id}
                        onClick={() => {
                          onSelectCity(c);
                          setCityDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-orange-600 hover:text-white transition ${
                          currentCity.id === c.id ? 'bg-black text-white font-bold' : 'text-black font-semibold'
                        }`}
                      >
                        <div>
                          <div className="font-bold uppercase tracking-wider">{c.name}</div>
                          <div className="text-[10px] opacity-70">{c.stateName}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono px-1 py-0.5 border border-current font-bold">
                            {c.currencySymbol}
                          </span>
                          <span className="text-[9px] font-mono px-1 py-0.5 bg-neutral-200 text-black border border-black font-bold uppercase">
                            {c.activeRoutesCount} routes
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Editorial Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 text-[11px] uppercase tracking-widest font-extrabold text-black/80">
            <button
              onClick={() => onSelectTab('navigate')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'navigate' ? 'border-orange-600 text-orange-600 font-black' : 'border-transparent text-black/60 hover:text-black'
              }`}
            >
              <span>01 / Navigation</span>
            </button>

            <button
              onClick={() => onSelectTab('community')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'community' ? 'border-orange-600 text-orange-600 font-black' : 'border-transparent text-black/60 hover:text-black'
              }`}
            >
              <span>02 / Community Wire</span>
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            </button>

            <button
              onClick={() => onSelectTab('map')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'map' ? 'border-orange-600 text-orange-600 font-black' : 'border-transparent text-black/60 hover:text-black'
              }`}
            >
              <span>03 / GIS Map</span>
            </button>

            <button
              onClick={() => onSelectTab('fares')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'fares' ? 'border-orange-600 text-orange-600 font-black' : 'border-transparent text-black/60 hover:text-black'
              }`}
            >
              <span>04 / Fares</span>
            </button>

            <button
              onClick={() => onSelectTab('safety')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'safety' ? 'border-orange-600 text-orange-600 font-black' : 'border-transparent text-black/60 hover:text-black'
              }`}
            >
              <span>05 / Safety Radar</span>
              {activeIncidentsCount > 0 && (
                <span className="w-2 h-2 bg-orange-600 rounded-full animate-ping"></span>
              )}
            </button>

            <button
              onClick={() => onSelectTab('ussd')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'ussd' ? 'border-orange-600 text-orange-600 font-black' : 'border-transparent text-black/60 hover:text-black'
              }`}
            >
              <span>06 / USSD</span>
            </button>

            <button
              onClick={() => onSelectTab('analytics')}
              className={`pb-1.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
                activeTab === 'analytics' ? 'border-orange-600 text-orange-600 font-black' : 'border-transparent text-black/60 hover:text-black'
              }`}
            >
              <span>07 / Grids</span>
            </button>
          </nav>

          {/* Right Actions: Role Switcher & SOS Button */}
          <div className="flex items-center gap-3">
            {/* Role Switcher in Brutalist Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setRoleDropdownOpen(!roleDropdownOpen);
                  setCityDropdownOpen(false);
                  setLangDropdownOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 border-2 border-black bg-white hover:bg-neutral-100 text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-[2px_2px_0px_#000]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-orange-600" />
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
                        <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stark High-Contrast SOS Button */}
            <button
              onClick={onOpenSos}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-display font-black text-xs px-3.5 sm:px-4 py-2 border-2 border-black shadow-[3px_3px_0px_#000000] hover:shadow-[1px_1px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition cursor-pointer tracking-wider uppercase"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-white animate-pulse" />
              <span>SOS EMERGENCY</span>
              {activeSosCount > 0 && (
                <span className="bg-black text-white text-[9px] font-mono px-1.5 py-0.5 border border-white">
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
              activeTab === 'navigate' ? 'bg-orange-600 text-white' : 'bg-white text-black'
            }`}
          >
            01/Nav
          </button>
          <button
            onClick={() => onSelectTab('community')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'community' ? 'bg-orange-600 text-white' : 'bg-white text-black'
            }`}
          >
            02/Wire
          </button>
          <button
            onClick={() => onSelectTab('map')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'map' ? 'bg-orange-600 text-white' : 'bg-white text-black'
            }`}
          >
            03/Map
          </button>
          <button
            onClick={() => onSelectTab('fares')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'fares' ? 'bg-orange-600 text-white' : 'bg-white text-black'
            }`}
          >
            04/Fares
          </button>
          <button
            onClick={() => onSelectTab('safety')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'safety' ? 'bg-orange-600 text-white' : 'bg-white text-black'
            }`}
          >
            05/Radar
          </button>
          <button
            onClick={() => onSelectTab('ussd')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'ussd' ? 'bg-orange-600 text-white' : 'bg-white text-black'
            }`}
          >
            06/GSM
          </button>
          <button
            onClick={() => onSelectTab('analytics')}
            className={`px-3 py-1.5 border border-black whitespace-nowrap ${
              activeTab === 'analytics' ? 'bg-orange-600 text-white' : 'bg-white text-black'
            }`}
          >
            07/Grids
          </button>
        </div>
      </div>
    </header>
  );
};
