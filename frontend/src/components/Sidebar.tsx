import React from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import {
  LayoutDashboard,
  Inbox,
  Map,
  Building2,
  TrendingUp,
  FileCheck2,
  Smartphone,
  Globe2,
  Database,
  PlayCircle,
  X,
  AlertCircle
} from 'lucide-react';

export type ScreenId =
  | 'demo'
  | 'command-centre'
  | 'issue-queue'
  | 'hotspot-map'
  | 'departments'
  | 'trends-alerts'
  | 'audit-trail'
  | 'field-view'
  | 'public-status'
  | 'dataset-reports';

interface SidebarProps {
  currentScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  lang: Language;
  mode: 'demo' | 'explore';
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  overdueCount: number;
  openCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentScreen,
  onSelectScreen,
  lang,
  mode,
  isOpenMobile,
  onCloseMobile,
  overdueCount,
  openCount,
}) => {
  const t = translations[lang];

  const navigationItems = [
    {
      id: 'demo' as ScreenId,
      label: t.modeDemo,
      icon: PlayCircle,
      badge: t.demoBadge,
      badgeColor: 'bg-amber-200 text-amber-950',
    },
    {
      id: 'command-centre' as ScreenId,
      label: t.navCommandCentre,
      icon: LayoutDashboard,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'issue-queue' as ScreenId,
      label: t.navIssueQueue,
      icon: Inbox,
      badge: `${overdueCount} ${lang === 'hi' ? 'अतिदेय' : 'overdue'}`,
      badgeColor: 'bg-red-700 text-white',
    },
    {
      id: 'hotspot-map' as ScreenId,
      label: t.navHotspotMap,
      icon: Map,
      badge: '12 Wards',
      badgeColor: 'bg-blue-100 text-[#002046]',
    },
    {
      id: 'departments' as ScreenId,
      label: t.navDepartments,
      icon: Building2,
      badge: '5 Depts',
      badgeColor: 'bg-gray-200 text-gray-800',
    },
    {
      id: 'trends-alerts' as ScreenId,
      label: t.navTrendsAlerts,
      icon: TrendingUp,
      badge: 'Alerts',
      badgeColor: 'bg-amber-100 text-amber-900',
    },
    {
      id: 'audit-trail' as ScreenId,
      label: t.navAuditTrail,
      icon: FileCheck2,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'field-view' as ScreenId,
      label: t.navFieldView,
      icon: Smartphone,
      badge: 'Mobile',
      badgeColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'public-status' as ScreenId,
      label: t.navPublicStatus,
      icon: Globe2,
      badge: 'Citizen',
      badgeColor: 'bg-purple-100 text-purple-800',
    },
    {
      id: 'dataset-reports' as ScreenId,
      label: t.navDatasetReports,
      icon: Database,
      badge: 'API',
      badgeColor: 'bg-cyan-100 text-cyan-900',
    },
  ];
  const visibleNavigationItems = mode === 'demo'
    ? navigationItems.filter((item) => item.id === 'demo')
    : navigationItems.filter((item) => item.id !== 'demo');

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-[102px] sm:top-[98px] bottom-0 left-0 z-40 w-64 bg-[#002046] text-white flex flex-col justify-between transition-transform duration-200 ease-in-out border-r border-[#1B365D] ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-1">
          <div className="flex lg:hidden items-center justify-between px-3 py-2 mb-2 border-b border-[#1B365D]">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
              CivicBihar Navigation
            </span>
            <button
              type="button"
              onClick={onCloseMobile}
              className="text-gray-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            {lang === 'hi' ? 'कमान मॉड्यूल' : 'Command Modules'}
          </div>

          {visibleNavigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectScreen(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-xs font-semibold transition-colors text-left ${
                  isActive
                    ? 'bg-white text-[#002046] shadow-sm font-bold'
                    : 'text-gray-200 hover:bg-[#1B365D] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#002046]' : 'text-gray-300'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      isActive ? 'bg-[#002046] text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Officer Status Box */}
        <div className="p-3 bg-[#06223A] border-t border-[#1B365D] text-xs">
          <div className="flex items-center gap-2 text-amber-300 font-bold mb-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>BPGRA 2015 SLA Tracker</span>
          </div>
          <div className="text-[11px] text-gray-300 leading-snug">
            {lang === 'hi' ? (
              <>
                कुल <strong>{openCount}</strong> मामले प्रक्रियाधीन। <strong>{overdueCount}</strong> मामले समय सीमा पार।
              </>
            ) : (
              <>
                <strong>{openCount}</strong> active cases. <strong>{overdueCount}</strong> overdue breaches under review.
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
