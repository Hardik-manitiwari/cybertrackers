import React, { useEffect, useState } from 'react';
import { AppMode, Language, Issue, IssueStatus, AuditEntry } from './types';
import { mockIssues, mockAuditTrail } from './data/mockData';
import { TopBar } from './components/TopBar';
import { Sidebar, ScreenId } from './components/Sidebar';
import { IssueDetailModal } from './components/IssueDetailModal';

// Screens
import { CommandCentre } from './screens/CommandCentre';
import { IssueQueue } from './screens/IssueQueue';
import { HotspotMap } from './screens/HotspotMap';
import { DepartmentScorecard } from './screens/DepartmentScorecard';
import { TrendsAndAlerts } from './screens/TrendsAndAlerts';
import { AuditTrail } from './screens/AuditTrail';
import { FieldView } from './screens/FieldView';
import { PublicStatusPage } from './screens/PublicStatusPage';
import { DatasetReports } from './screens/DatasetReports';
import { DemoMode } from './screens/DemoMode';
import { translations } from './translations';

export default function App() {
  // English is the default as requested
  const [lang, setLang] = useState<Language>('en');
  const [mode, setMode] = useState<AppMode>('demo');
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Screen Navigation State
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('demo');

  // Issues State (allows in-memory mutations for assigning officers & updating statuses)
  const [issues, setIssues] = useState<Issue[]>(mockIssues);

  // Audit Entries State
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>(mockAuditTrail);

  // Issue Detail Modal State
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Mobile Sidebar Drawer
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Accessibility States
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState<'normal' | 'small' | 'large'>('normal');

  // KPI Calculations
  const overdueCount = issues.filter((i) => i.slaStatus === 'overdue').length;
  const openCount = issues.filter((i) => i.status !== 'resolved').length;

  const handleOpenIssue = (issue: Issue) => {
    setSelectedIssue(issue);
    setIsDetailOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDetailOpen(false);
    setSelectedIssue(null);
  };

  const handleModeChange = (nextMode: AppMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setCurrentScreen(nextMode === 'demo' ? 'demo' : 'command-centre');
    setIsMobileSidebarOpen(false);
  };

  const handleExploreScreen = (screen: ScreenId) => {
    setMode('explore');
    setCurrentScreen(screen);
  };

  const handleUpdateStatus = (issueId: string, newStatus: IssueStatus) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id === issueId) {
          const updated = {
            ...item,
            status: newStatus,
            slaStatus: newStatus === 'resolved' ? ('resolved' as const) : item.slaStatus,
            updatedAt: new Date().toISOString(),
          };
          if (selectedIssue?.id === issueId) {
            setSelectedIssue(updated);
          }
          return updated;
        }
        return item;
      })
    );

    // Create Audit Log Entry
    const target = issues.find((i) => i.id === issueId);
    if (target) {
      const newAudit: AuditEntry = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST',
        issueId: target.id,
        issueRef: target.refNumber,
        issueTitle: target.title,
        actionType: 'Status Update',
        detail: `Status updated to ${newStatus.toUpperCase()} by Municipal Commissioner Command Desk.`,
        officer: 'Dr. N. K. Singh (IAS)',
        department: 'Patna Municipal Corporation HQ',
      };
      setAuditEntries((prev) => [newAudit, ...prev]);
    }
  };

  const handleAssignOfficer = (
    issueId: string,
    officer: { name: string; designation: string; phone: string }
  ) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id === issueId) {
          const updated = {
            ...item,
            assignedOfficer: officer,
            status: item.status === 'received' ? ('assigned' as const) : item.status,
            updatedAt: new Date().toISOString(),
          };
          if (selectedIssue?.id === issueId) {
            setSelectedIssue(updated);
          }
          return updated;
        }
        return item;
      })
    );

    const target = issues.find((i) => i.id === issueId);
    if (target) {
      const newAudit: AuditEntry = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST',
        issueId: target.id,
        issueRef: target.refNumber,
        issueTitle: target.title,
        actionType: 'Officer Assigned',
        detail: `Assigned on-ground duty to ${officer.name} (${officer.designation}) with statutory compliance timeline.`,
        officer: 'Dr. N. K. Singh (IAS)',
        department: 'Patna Municipal Corporation HQ',
      };
      setAuditEntries((prev) => [newAudit, ...prev]);
    }
  };

  // Font size scale class
  const fontSizeClass =
    fontSize === 'large' ? 'text-[15px]' : fontSize === 'small' ? 'text-[13px]' : 'text-[14px]';

  return (
    <div className={`min-h-screen bg-[#F8F9FA] text-[#121C28] flex flex-col font-sans ${fontSizeClass} ${highContrast ? 'contrast-125' : ''}`}>
      
      {/* Top Header Bar */}
      <TopBar
        lang={lang}
        onLanguageChange={setLang}
        mode={mode}
        onModeChange={handleModeChange}
        onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        highContrast={highContrast}
        onToggleContrast={() => setHighContrast(!highContrast)}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
      />

      {/* Main Layout Container with Left Sidebar */}
      <div className="flex-1 flex w-full">
        
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentScreen={currentScreen}
          mode={mode}
          onSelectScreen={setCurrentScreen}
          lang={lang}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          overdueCount={overdueCount}
          openCount={openCount}
        />

        {/* Dynamic Screen Viewport */}
        <main className="flex-1 lg:pl-64 flex flex-col w-full min-w-0 transition-all duration-150">
          
          {mode === 'explore' && (
            <div className="mx-3 mt-3 rounded border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-950 sm:mx-6">
              {translations[lang].explorePrototypeNotice}
            </div>
          )}

          {currentScreen === 'demo' && (
            <DemoMode
              issues={issues}
              auditEntries={auditEntries}
              lang={lang}
              onUpdateStatus={handleUpdateStatus}
              onExplore={handleExploreScreen}
            />
          )}

          {currentScreen === 'command-centre' && (
            <CommandCentre
              issues={issues}
              lang={lang}
              onOpenIssue={handleOpenIssue}
              onNavigateToQueue={() => setCurrentScreen('issue-queue')}
              onNavigateToScorecard={() => setCurrentScreen('departments')}
            />
          )}

          {currentScreen === 'issue-queue' && (
            <IssueQueue
              issues={issues}
              lang={lang}
              onOpenIssue={handleOpenIssue}
            />
          )}

          {currentScreen === 'hotspot-map' && (
            <HotspotMap
              lang={lang}
              onSelectWard={(w) => {
                // optional hook
              }}
            />
          )}

          {currentScreen === 'departments' && (
            <DepartmentScorecard
              lang={lang}
            />
          )}

          {currentScreen === 'trends-alerts' && (
            <TrendsAndAlerts
              issues={issues}
              lang={lang}
              onOpenIssue={handleOpenIssue}
            />
          )}

          {currentScreen === 'audit-trail' && (
            <AuditTrail
              auditEntries={auditEntries}
              lang={lang}
            />
          )}

          {currentScreen === 'field-view' && (
            <FieldView
              issues={issues}
              lang={lang}
              onOpenIssue={handleOpenIssue}
              onUpdateStatus={handleUpdateStatus}
            />
          )}

          {currentScreen === 'public-status' && (
            <PublicStatusPage
              issues={issues}
              lang={lang}
            />
          )}

          {currentScreen === 'dataset-reports' && (
            <DatasetReports lang={lang} />
          )}

          {/* Institutional Statutory Footer */}
          <footer className="mt-auto bg-[#06223A] text-white border-t border-[#1B365D] py-6 px-4 sm:px-8 text-xs">
            <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div>
                <div className="font-bold text-sm text-gray-100 mb-1">
                  {lang === 'hi' ? 'लोक शिकायत निवारण प्रणाली' : 'Public Grievance Redressal System'}
                </div>
                <p className="text-gray-300 text-[11px] leading-relaxed">
                  {lang === 'hi'
                    ? 'बिहार लोक शिकायत निवारण अधिकार अधिनियम, 2015 के अंतर्गत नागरिकों की शिकायतों का समयबद्ध एवं पारदर्शी निवारण।'
                    : 'Statutory compliance platform under the Bihar Public Grievance Redressal Right Act (BPGRA) 2015.'}
                </p>
                <div className="mt-2 text-[10px] text-emerald-400 font-mono font-bold">
                  ✓ GIGW 3.0 Standardized Portal
                </div>
              </div>

              <div>
                <div className="font-bold text-xs uppercase tracking-wider text-gray-300 mb-2">
                  {lang === 'hi' ? 'त्वरित संदर्भ' : 'Quick Links'}
                </div>
                <ul className="flex flex-col gap-1 text-[11px] text-gray-300">
                  <li className="hover:text-white cursor-pointer">• BPGRA Act & Rules 2015</li>
                  <li className="hover:text-white cursor-pointer">• Citizen Charter & Statutory Timelines</li>
                  <li className="hover:text-white cursor-pointer">• Patna Municipal Corp Circles</li>
                  <li className="hover:text-white cursor-pointer">• Appellate Authorities Roster</li>
                </ul>
              </div>

              <div>
                <div className="font-bold text-xs uppercase tracking-wider text-gray-300 mb-2">
                  {lang === 'hi' ? 'सहायता एवं हेल्पलाइन' : 'Help & Helpline'}
                </div>
                <div className="flex flex-col gap-1 text-[11px] text-gray-300">
                  <div>Toll-free Hotline: <strong>1800-345-6111</strong></div>
                  <div>State Control Room: 0612-2215354</div>
                  <div>Email: support-civicbihar@bihar.gov.in</div>
                  <div>Hours: Mon-Sat 09:00 AM - 06:00 PM IST</div>
                </div>
              </div>

              <div>
                <div className="font-bold text-xs uppercase tracking-wider text-gray-300 mb-2">
                  {lang === 'hi' ? 'तकनीकी प्रबंधन' : 'Technical Custody'}
                </div>
                <p className="text-gray-300 text-[11px] leading-relaxed">
                  Designed, Developed & Hosted by National Informatics Centre (NIC), Bihar State Centre, Patna.
                </p>
                <div className="mt-2 bg-[#1F3751] p-2 rounded text-[10.5px] text-gray-300 border border-gray-700">
                  <div>System Version: <strong>v4.2.1-Prod</strong></div>
                  <div>Audit Certification: <strong>STQC Validated</strong></div>
                </div>
              </div>
            </div>

            <div className="max-w-[1600px] mx-auto pt-4 border-t border-[#1B365D] flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400">
              <div>
                © 2026 बिहार सरकार (Government of Bihar). All Rights Reserved.
              </div>
              <div className="flex items-center gap-4">
                <span className="hover:text-white cursor-pointer">Privacy Policy</span>
                <span className="hover:text-white cursor-pointer">Terms of Use</span>
                <span className="hover:text-white cursor-pointer">Hyperlinking Policy</span>
                <span className="hover:text-white cursor-pointer">Disclaimer</span>
              </div>
            </div>
          </footer>

        </main>
      </div>

      {/* Global Issue Detail Modal */}
      <IssueDetailModal
        issue={selectedIssue}
        isOpen={isDetailOpen}
        onClose={handleCloseDetail}
        lang={lang}
        onUpdateStatus={handleUpdateStatus}
        onAssignOfficer={handleAssignOfficer}
      />

    </div>
  );
}
