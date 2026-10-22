import React from 'react';
import { AppMode, Language } from '../types';
import { translations } from '../translations';
import {
  Landmark,
  Building2,
  RefreshCw,
  Bell,
  User,
  PhoneCall,
  Menu,
  CheckCircle2,
  Eye
} from 'lucide-react';

interface TopBarProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  onToggleSidebar: () => void;
  highContrast: boolean;
  onToggleContrast: () => void;
  fontSize: 'normal' | 'small' | 'large';
  onFontSizeChange: (size: 'normal' | 'small' | 'large') => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  onLanguageChange,
  mode,
  onModeChange,
  onToggleSidebar,
  highContrast,
  onToggleContrast,
  fontSize,
  onFontSizeChange,
}) => {
  const t = translations[lang];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-300 shadow-xs">
      {/* 1. Indian National Tricolor Top Stripe */}
      <div className="h-1.5 w-full flex">
        <div className="h-full w-1/3 bg-[#FF9933]"></div>
        <div className="h-full w-1/3 bg-[#FFFFFF]"></div>
        <div className="h-full w-1/3 bg-[#138808]"></div>
      </div>

      {/* 2. Top GIGW Statutory & Accessibility Ribbon */}
      <div className="bg-[#06223A] text-white px-3 sm:px-6 py-1 text-xs">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-gray-200">
            <span className="font-semibold">{t.govName}</span>
            <span className="text-gray-400">•</span>
            <span className="hidden sm:inline text-gray-300">{t.bpgraAct}</span>
          </div>

          <div className="flex items-center gap-4">
            <div role="group" aria-label={t.modeSelectLabel} className="flex items-center bg-[#1F3751] p-[2px] rounded border border-gray-600">
              <button
                type="button"
                onClick={() => onModeChange('demo')}
                aria-pressed={mode === 'demo'}
                className={`px-2 py-0.5 text-[11px] font-bold rounded transition-all ${
                  mode === 'demo' ? 'bg-white text-[#002046] shadow-xs' : 'text-gray-200 hover:text-white'
                }`}
              >
                {t.modeDemo}
              </button>
              <button
                type="button"
                onClick={() => onModeChange('explore')}
                aria-pressed={mode === 'explore'}
                className={`px-2 py-0.5 text-[11px] font-bold rounded transition-all ${
                  mode === 'explore' ? 'bg-white text-[#002046] shadow-xs' : 'text-gray-200 hover:text-white'
                }`}
              >
                {t.modeExplore}
              </button>
            </div>

            {/* Accessibility Controls */}
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="hidden md:inline text-gray-300">{t.accessibility}</span>
              <div className="flex items-center bg-[#1F3751] rounded border border-gray-600 px-1">
                <button
                  type="button"
                  onClick={() => onFontSizeChange('small')}
                  className={`px-1 hover:text-blue-300 ${fontSize === 'small' ? 'text-amber-400 font-bold' : 'text-gray-300'}`}
                  title="Decrease font size"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => onFontSizeChange('normal')}
                  className={`px-1 hover:text-blue-300 ${fontSize === 'normal' ? 'text-amber-400 font-bold' : 'text-gray-300'}`}
                  title="Default font size"
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => onFontSizeChange('large')}
                  className={`px-1 hover:text-blue-300 ${fontSize === 'large' ? 'text-amber-400 font-bold' : 'text-gray-300'}`}
                  title="Increase font size"
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleContrast}
                className={`p-1 rounded hover:bg-[#1F3751] ${highContrast ? 'text-amber-300' : 'text-gray-300'}`}
                title="Toggle High Contrast"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Standard Government Segmented Language Toggle */}
            <div className="flex items-center bg-gray-200 p-[2px] rounded border border-gray-400">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                aria-pressed={lang === 'en'}
                aria-label="Display the interface in English"
                className={`px-2 py-0.5 text-[11px] font-bold rounded transition-all ${
                  lang === 'en'
                    ? 'bg-[#002046] text-white shadow-xs'
                    : 'text-gray-800 hover:text-black'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                aria-pressed={lang === 'hi'}
                aria-label="इंटरफ़ेस हिन्दी में दिखाएँ"
                className={`px-2 py-0.5 text-[11px] font-bold rounded transition-all ${
                  lang === 'hi'
                    ? 'bg-[#002046] text-white shadow-xs'
                    : 'text-gray-800 hover:text-black'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Identity Bar */}
      <div className="px-3 sm:px-6 py-2.5">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
          
          {/* Left: Mobile Menu Toggle & Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleSidebar}
              className="lg:hidden p-1.5 text-gray-700 hover:bg-gray-100 rounded border border-gray-300"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded bg-[#002046] text-white flex items-center justify-center shadow-xs">
                <Landmark className="w-5 h-5 text-amber-400" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold tracking-tight text-[#002046]">
                    CivicBihar
                  </span>
                  <span className="hidden sm:inline-block text-[10px] bg-blue-100 text-[#002046] px-1.5 py-0.5 rounded font-bold border border-blue-200">
                    {t.portalBadge}
                  </span>
                </div>
                <div className="text-[11px] text-gray-600 font-medium">
                  {t.portalSub}
                </div>
              </div>
            </div>

            {/* District Selector Pill */}
            <div className="hidden xl:flex items-center gap-1.5 bg-[#EEF4FF] border border-[#C4D7FA] px-2.5 py-1 rounded-md ml-4 text-xs">
              <Building2 className="w-4 h-4 text-[#9A452C]" />
              <div className="text-left">
                <div className="font-bold text-[#002046] text-[11px]">{t.districtSelect}</div>
                <div className="text-[10px] text-gray-500">प्रमंडल: पटना | अंचल: नूतन राजधानी</div>
              </div>
            </div>
          </div>

          {/* Right: Server Telemetry, Emergency, Officer Badge */}
          <div className="flex items-center gap-3">
            
            {/* Server Online Status */}
            <div className="hidden md:flex items-center gap-2 bg-[#F0F2F5] border border-gray-300 px-2.5 py-1 rounded text-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
              </span>
              <div className="text-[11px] text-left">
                <div className="font-bold text-gray-800 leading-tight">{t.serverStatus}</div>
                <div className="text-[9.5px] text-gray-500">{t.lastSync}</div>
              </div>
              <RefreshCw className="w-3 h-3 text-gray-500 ml-1" />
            </div>

            {/* Emergency Hotline */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded font-bold">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{t.emergencyHelpline}</span>
            </div>

            {/* Notification Bell */}
            <button
              type="button"
              className="relative p-1.5 text-gray-700 hover:bg-gray-100 rounded-md border border-gray-300"
              title="Statutory alerts (14 pending)"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[9px] font-bold px-1 rounded-full">
                14
              </span>
            </button>

            {/* Officer Profile */}
            <div className="flex items-center gap-2 pl-2 border-l border-gray-300 text-left">
              <div className="hidden sm:block">
                <div className="font-bold text-xs text-[#002046]">{t.officerName}</div>
                <div className="text-[10.5px] text-gray-600">{t.officerRole}</div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#002046] text-white flex items-center justify-center font-bold text-xs border border-gray-300">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};
