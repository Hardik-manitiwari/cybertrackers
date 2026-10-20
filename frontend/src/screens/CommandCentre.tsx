import React, { useState, useEffect } from 'react';
import { Issue, Language, CitizenPost } from '../types';
import { translations } from '../translations';
import { mockDepartmentStats, mockLiveFeedInflow } from '../data/mockData';
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  TrendingDown,
  Layers,
  Radio,
  FileText,
  PhoneCall,
  Gavel,
  Truck,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  BarChart3,
  Flame,
  Download,
  AlertCircle,
  Building
} from 'lucide-react';

interface CommandCentreProps {
  issues: Issue[];
  lang: Language;
  onOpenIssue: (issue: Issue) => void;
  onNavigateToQueue: () => void;
  onNavigateToScorecard: () => void;
}

export const CommandCentre: React.FC<CommandCentreProps> = ({
  issues,
  lang,
  onOpenIssue,
  onNavigateToQueue,
  onNavigateToScorecard,
}) => {
  const t = translations[lang];

  // Active Alert Filter state: 'all' | 'L3' | 'L2' | 'L1'
  const [alertLevel, setAlertLevel] = useState<'all' | 'L3' | 'L2' | 'L1'>('all');

  // Live Feed Inflow state & toggle
  const [isLiveFeedActive, setIsLiveFeedActive] = useState<boolean>(true);
  const [liveStreamPosts, setLiveStreamPosts] = useState<CitizenPost[]>(mockLiveFeedInflow);
  const [streamTickerIndex, setStreamTickerIndex] = useState(0);

  // Dynamic simulation of incoming reports when toggle is ON
  useEffect(() => {
    if (!isLiveFeedActive) return;

    const interval = setInterval(() => {
      const mockPool: CitizenPost[] = [
        {
          id: `dyn-${Date.now()}`,
          author: `Citizen Ward ${Math.floor(Math.random() * 12) + 1}`,
          source: Math.random() > 0.5 ? 'Twitter' : 'WhatsApp',
          timestamp: 'Just now',
          text: 'Pothole water accumulation causing traffic jam near GPO roundabout. Immediate road patch team needed.',
          sentiment: 'negative',
          tags: ['Traffic Disruption', 'Live Report'],
        },
        {
          id: `dyn-2-${Date.now()}`,
          author: 'Resident Association',
          source: 'BPGRA Portal',
          timestamp: 'Just now',
          text: 'Sewer backflow in low-lying residential apartment basement. Please dispatch suction pump.',
          sentiment: 'negative',
          tags: ['Sewer Backflow', 'Urgent Action'],
        },
        {
          id: `dyn-3-${Date.now()}`,
          author: '@PatnaCivicAlert',
          source: 'Twitter',
          timestamp: 'Just now',
          text: 'Overhead transformer fuse burnt out on Boring Canal Road. Local electricity staff notified.',
          sentiment: 'mixed',
          tags: ['BSEB Feeder', 'Lighting'],
        },
      ];

      const newPost = mockPool[Math.floor(Math.random() * mockPool.length)];
      setLiveStreamPosts((prev) => [newPost, ...prev.slice(0, 9)]);
      setStreamTickerIndex((prev) => prev + 1);
    }, 4500);

    return () => clearInterval(interval);
  }, [isLiveFeedActive]);

  // Derived KPI metrics from issues
  const overdueIssues = issues.filter((i) => i.slaStatus === 'overdue');
  const criticalOpenIssues = issues.filter((i) => i.priorityScore >= 90 && i.status !== 'resolved');
  const openIssues = issues.filter((i) => i.status !== 'resolved');

  // Filtered alert list
  const filteredAlerts = issues.filter((i) => {
    if (alertLevel === 'all') return i.slaStatus === 'overdue' || i.priorityScore >= 80;
    return i.escalation === alertLevel;
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="flex flex-col gap-5 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#002046] text-white px-4 py-2.5 rounded-lg shadow-xl border border-blue-400 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Administrative Status Bar */}
      <div className="bg-[#EEF4FF] border border-[#C4D7FA] p-3 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#002046] text-white rounded font-bold">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>डीएम एवं नगर आयुक्त कमान डैशबोर्ड | DM & MC Command Console</span>
          </div>
          <span className="text-gray-600 hidden md:inline">
            बिहार लोक शिकायत निवारण अधिकार अधिनियम (BPGRA) 2015 धारा 7 के तहत अधिकृत
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-gray-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>AI क्लस्टरिंग सक्रिय: 614 डुप्लीकेट मर्ज</span>
          </div>
          <span className="text-gray-500 font-mono text-[11px]">सत्र रिफ्रेश दर: 15s</span>
        </div>
      </div>

      {/* 1. SIX EXECUTIVE KPI CARDS (Overdue Most Prominent) */}
      <section aria-label="KPI Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        
        {/* KPI 1: Overdue (SLA Breached) - MOST PROMINENT WITH RED BORDER & BADGE */}
        <div className="bg-white rounded-lg p-3.5 border-2 border-red-600 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 bg-red-600 text-white font-mono text-[10px] font-extrabold px-2 py-0.5 rounded-bl">
            {t.l3Escalated}
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-red-700 font-bold text-xs uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-red-600 animate-bounce" />
              <span>{t.kpiOverdue}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-red-600">
                142
              </span>
              <span className="text-xs font-bold text-red-700">{t.todayChange}</span>
            </div>
          </div>
          <div className="mt-2.5">
            <div className="bg-red-50 border border-red-200 text-red-800 text-[11px] font-bold p-1 rounded flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span>{t.kpiOverdueSub}</span>
            </div>
            <div className="text-[10px] text-gray-500 mt-1">SLA Breached Cases under BPGRA</div>
          </div>
        </div>

        {/* KPI 2: Open Issues */}
        <div className="bg-white rounded-lg p-3.5 border border-gray-300 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-[#002046] uppercase tracking-wider">
            <span>{t.kpiOpenIssues}</span>
            <Layers className="w-4 h-4 text-blue-700" />
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-[#002046]">
              1,845
            </span>
          </div>
          <div className="mt-2 flex flex-col gap-0.5 text-[10.5px] text-gray-600 border-t border-gray-100 pt-1.5">
            <div className="flex justify-between"><span>सड़क व नाला:</span> <strong className="text-gray-900">892</strong></div>
            <div className="flex justify-between"><span>पेयजल (PHED):</span> <strong className="text-gray-900">410</strong></div>
            <div className="flex justify-between"><span>सफाई व कचरा:</span> <strong className="text-gray-900">284</strong></div>
          </div>
        </div>

        {/* KPI 3: Critical Open */}
        <div className="bg-white rounded-lg p-3.5 border border-amber-300 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-[#9A452C] uppercase tracking-wider">
            <span>{t.kpiCritical}</span>
            <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-1.5 py-0.2 rounded border border-amber-200">
              {t.urgentBadge}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#9A452C]">
              38
            </span>
            <span className="text-xs text-gray-500">{lang === 'hi' ? 'सक्रिय' : 'Active'}</span>
          </div>
          <div className="mt-2 text-[10.5px] text-gray-600 border-t border-gray-100 pt-1.5 leading-snug">
            <span>{t.kpiCriticalSub}</span>
            <span className="block mt-1 font-bold text-[#9A452C]">Priority &gt; 90 Score</span>
          </div>
        </div>

        {/* KPI 4: SLA Compliance Rate */}
        <div className="bg-white rounded-lg p-3.5 border border-gray-300 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-gray-700 uppercase tracking-wider">
            <span>{t.kpiSlaCompliance}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900">
              84.6%
            </span>
            <span className="text-xs font-bold text-red-600">{t.kpiSlaTarget}</span>
          </div>
          <div className="mt-2">
            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#002046] h-full rounded-full" style={{ width: '84.6%' }}></div>
            </div>
            <p className="text-[10px] text-gray-500 mt-1">अधिनियम मानक दर 90% से 5.4% कम</p>
          </div>
        </div>

        {/* KPI 5: Average Resolution */}
        <div className="bg-white rounded-lg p-3.5 border border-gray-300 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-gray-700 uppercase tracking-wider">
            <span>{t.kpiAvgResolution}</span>
            <Clock className="w-4 h-4 text-gray-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-gray-900">
              4.2
            </span>
            <span className="text-sm font-bold text-gray-600">{t.days}</span>
          </div>
          <div className="mt-2">
            <div className="flex items-center gap-1 text-emerald-700 text-[11px] font-bold">
              <TrendingDown className="w-3.5 h-3.5" />
              <span>-1.6 {t.days} (गत माह 5.8)</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-0.5">Average Working Days</p>
          </div>
        </div>

        {/* KPI 6: Duplicates Merged */}
        <div className="bg-white rounded-lg p-3.5 border border-gray-300 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-[#1B365D] uppercase tracking-wider">
            <span>{t.kpiDuplicatesMerged}</span>
            <Radio className="w-4 h-4 text-blue-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-blue-900">
              614
            </span>
            <span className="text-xs font-bold text-blue-700">AI Cluster</span>
          </div>
          <div className="mt-2 text-[10.5px] text-gray-600 border-t border-gray-100 pt-1.5 leading-snug">
            <span>{t.kpiAiClusterSub}</span>
            <span className="block mt-0.5 text-gray-700 font-semibold">410 अधिकारी घंटे की बचत</span>
          </div>
        </div>

      </section>

      {/* 2. TWO-COLUMN OPERATIONAL WORKSPACE (Active Alerts & Live Citizen Inflow) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Column: Active Alerts and Escalations Panel (7 cols ~58%) */}
        <section aria-label="Active Alerts" className="lg:col-span-7 flex flex-col gap-3">
          
          {/* Header & Level Filter Segmented Control */}
          <div className="bg-white p-3.5 rounded-lg border border-gray-300 shadow-xs flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
                </span>
                <h2 className="text-sm sm:text-base font-bold text-[#002046]">
                  {t.activeAlertsTitle}
                </h2>
              </div>
              <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded border border-red-200">
                {t.activeAlertsBadge}
              </span>
            </div>

            {/* Level Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setAlertLevel('all')}
                className={`px-2.5 py-1 text-xs rounded font-bold transition-all ${
                  alertLevel === 'all'
                    ? 'bg-[#002046] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t.filterAll} (18)
              </button>
              <button
                type="button"
                onClick={() => setAlertLevel('L3')}
                className={`px-2.5 py-1 text-xs rounded font-bold transition-all ${
                  alertLevel === 'L3'
                    ? 'bg-red-700 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t.filterL3} (5)
              </button>
              <button
                type="button"
                onClick={() => setAlertLevel('L2')}
                className={`px-2.5 py-1 text-xs rounded font-bold transition-all ${
                  alertLevel === 'L2'
                    ? 'bg-[#9A452C] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t.filterL2} (7)
              </button>
              <button
                type="button"
                onClick={() => setAlertLevel('L1')}
                className={`px-2.5 py-1 text-xs rounded font-bold transition-all ${
                  alertLevel === 'L1'
                    ? 'bg-[#1B365D] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t.filterL1} (6)
              </button>
            </div>
          </div>

          {/* Alert Cards List */}
          <div className="flex flex-col gap-3">
            {filteredAlerts.slice(0, 3).map((alertIssue) => {
              const isCriticalRed = alertIssue.priorityScore >= 90;
              const isOverdueAmber = alertIssue.slaStatus === 'overdue';

              const bannerColor = isCriticalRed
                ? 'border-l-4 border-l-red-600 bg-white'
                : isOverdueAmber
                ? 'border-l-4 border-l-amber-500 bg-white'
                : 'border-l-4 border-l-blue-600 bg-white';

              const badgeColor = isCriticalRed
                ? 'bg-red-600 text-white'
                : isOverdueAmber
                ? 'bg-amber-600 text-white'
                : 'bg-blue-700 text-white';

              return (
                <article
                  key={alertIssue.id}
                  className={`rounded-lg border border-gray-300 p-3.5 shadow-xs flex flex-col gap-2.5 ${bannerColor}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${badgeColor}`}>
                        {isCriticalRed
                          ? 'गंभीर आपातकाल | CRITICAL RED'
                          : 'अतिदेय चेतावनी | OVERDUE AMBER'}
                      </span>
                      <span className="text-xs font-bold text-red-600">
                        {alertIssue.slaStatus === 'overdue'
                          ? `समय सीमा ${alertIssue.slaOverdueHours || 18} घंटे पूर्व समाप्त (Breached)`
                          : `शेष SLA: केवल ${alertIssue.slaDueHours || 2} घंटे`}
                      </span>
                    </div>

                    <div className="text-xs text-gray-600 flex items-center gap-2">
                      <span className="font-mono font-bold text-[#002046]">{alertIssue.refNumber}</span>
                      <span>•</span>
                      <span className="font-bold text-red-700">Priority: {alertIssue.priorityScore}/100</span>
                    </div>
                  </div>

                  <div>
                    <h3
                      onClick={() => onOpenIssue(alertIssue)}
                      className="text-sm font-bold text-gray-900 hover:text-blue-900 cursor-pointer"
                    >
                      {alertIssue.title}
                    </h3>
                    <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                      {alertIssue.locality}: {alertIssue.posts[0]?.text || 'Urgent civic intervention required.'}
                    </p>
                  </div>

                  {/* Metadata Bar */}
                  <div className="bg-[#F0F2F5] p-2 rounded flex flex-wrap items-center justify-between gap-2 text-xs text-gray-700">
                    <div className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-[#002046]" />
                      <span>विभाग: <strong>{alertIssue.department}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span>प्रभारी: <strong>{alertIssue.assignedOfficer?.name || 'कार्यपालक अभियंता'}</strong></span>
                    </div>
                    <div className="bg-white border border-gray-300 px-1.5 py-0.5 rounded text-[10.5px] font-semibold text-gray-800">
                      {alertIssue.duplicatesMerged} नागरिक शिकायतें समेकित
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-200">
                    <div className="text-[11px] text-gray-600 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-red-600" />
                      <span>अंतिम वैधानिक नोटिस जारी (11:00 AM)</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => showToast(`वैधानिक निर्देश जारी: ${alertIssue.refNumber} (कार्यालय ज्ञाप प्रेषित)`)}
                        className="px-2.5 py-1.5 bg-red-700 text-white rounded text-xs font-bold hover:bg-red-800 flex items-center gap-1 shadow-xs"
                      >
                        <Gavel className="w-3.5 h-3.5" />
                        <span>{t.issueDirective}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => showToast(`वार्ड इंजीनियर को कॉल कनेक्ट की जा रही है: ${alertIssue.assignedOfficer?.phone || '+91 94311 02841'}`)}
                        className="px-2.5 py-1.5 bg-white border border-gray-300 text-[#002046] rounded text-xs font-bold hover:bg-gray-100 flex items-center gap-1 shadow-xs"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-blue-700" />
                        <span>{t.callEngineer}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenIssue(alertIssue)}
                        className="px-2 py-1.5 text-xs text-blue-800 hover:underline font-bold"
                      >
                        {t.viewCaseHistory} →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Right Column: Live Citizen Feed Panel (5 cols ~42%) */}
        <section aria-label="Live Citizen Feed" className="lg:col-span-5 flex flex-col gap-3">
          
          {/* Feed Header with Start/Pause Toggle */}
          <div className="bg-white p-3.5 rounded-lg border border-gray-300 shadow-xs flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className={`w-4 h-4 ${isLiveFeedActive ? 'text-red-600 animate-pulse' : 'text-gray-400'}`} />
                <h2 className="text-sm sm:text-base font-bold text-[#002046]">
                  {t.liveFeedTitle}
                </h2>
              </div>

              {/* Working Live Feed Toggle Button */}
              <button
                type="button"
                onClick={() => setIsLiveFeedActive(!isLiveFeedActive)}
                className={`px-3 py-1 text-xs font-bold rounded flex items-center gap-1.5 transition-all shadow-xs ${
                  isLiveFeedActive
                    ? 'bg-red-100 text-red-800 border border-red-300 hover:bg-red-200'
                    : 'bg-[#002046] text-white hover:bg-[#1B365D]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isLiveFeedActive ? 'bg-red-600 animate-ping' : 'bg-gray-400'}`}></span>
                <span>{isLiveFeedActive ? t.pauseLiveFeed : t.startLiveFeed}</span>
              </button>
            </div>

            <p className="text-xs text-gray-600">
              {t.liveFeedSub}
            </p>

            {/* Channels mix badge ribbon */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10.5px]">
              <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold border border-blue-200">
                X (Twitter): 44%
              </span>
              <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded font-bold border border-green-200">
                WhatsApp: 32%
              </span>
              <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded font-bold border border-purple-200">
                BPGRA: 18%
              </span>
              <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold border border-amber-200">
                Calls: 6%
              </span>
            </div>
          </div>

          {/* Streaming Citizen Cards */}
          <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1">
            {liveStreamPosts.map((post, idx) => {
              const matchedIssue = issues.find((i) => i.id === 'issue-1' || i.id === 'issue-2');

              return (
                <article
                  key={post.id}
                  className="bg-white p-3 rounded-lg border border-gray-300 shadow-xs flex flex-col gap-2 animate-in fade-in slide-in-from-top-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="bg-gray-100 text-gray-800 font-bold px-1.5 py-0.2 rounded text-[10px] border border-gray-200 uppercase">
                        {post.source}
                      </span>
                      <span className="font-bold text-gray-900">{post.author}</span>
                      <span className="text-gray-500 text-[11px]">{post.timestamp}</span>
                    </div>

                    <span className="text-[10px] font-bold bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded border border-blue-200">
                      AI Conf: 98%
                    </span>
                  </div>

                  <p className="text-gray-800 text-xs leading-relaxed">
                    "{post.text}"
                  </p>

                  {post.tags && (
                    <div className="flex flex-wrap gap-1">
                      {post.tags.map((tg, i) => (
                        <span key={i} className="text-[10px] bg-gray-100 text-gray-700 px-1.5 py-0.2 rounded">
                          #{tg}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[11px]">
                    <span className="text-gray-500">Auto-Token: #PAT-SOC-{8400 + idx}</span>
                    <button
                      type="button"
                      onClick={() => matchedIssue && onOpenIssue(matchedIssue)}
                      className="text-[#002046] font-bold hover:underline flex items-center gap-1"
                    >
                      <span>{t.viewCase}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

      </div>

      {/* 3. THREE INSIGHT-LED ANALYTICAL CHARTS (Bottom Grid) */}
      <section aria-label="Analytical Insight Suite" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#002046]">
              {t.analyticsSectionTitle}
            </h2>
            <p className="text-xs text-gray-600">
              {t.analyticsSectionSub}
            </p>
          </div>
          <span className="text-xs text-gray-500 font-medium">
            डेटा संदर्भ: वित्तीय वर्ष 2026-27 (आज तक)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Chart 1: Category Mix */}
          <div className="bg-white p-4 rounded-lg border border-gray-300 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#002046] uppercase tracking-wider">
                <span>{t.chart1Title}</span>
                <BarChart3 className="w-4 h-4 text-blue-800" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mt-1">
                {t.chart1Headline}
              </h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Roads & drainage make up half of all complaints
              </p>
            </div>

            <div className="my-3 flex flex-col gap-2.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-gray-800">पथ निर्माण व नाला (Roads & Drainage)</span>
                  <span className="font-bold text-[#002046]">892 (48%)</span>
                </div>
                <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-[#002046] h-full rounded-full" style={{ width: '48%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-gray-800">पेयजल आपूर्ति (Drinking Water PHED)</span>
                  <span className="font-bold text-[#1B365D]">410 (22%)</span>
                </div>
                <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-[#1B365D] h-full rounded-full" style={{ width: '22%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-gray-800">सफाई व ठोस अपशिष्ट (Sanitation & SWM)</span>
                  <span className="font-bold text-[#9A452C]">284 (15%)</span>
                </div>
                <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-[#9A452C] h-full rounded-full" style={{ width: '15%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-gray-800">स्ट्रीट लाइट (Streetlights)</span>
                  <span className="font-bold text-amber-700">180 (10%)</span>
                </div>
                <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-amber-600 h-full rounded-full" style={{ width: '10%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-gray-800">अतिक्रमण व अन्य (Encroachment)</span>
                  <span className="font-bold text-gray-700">79 (5%)</span>
                </div>
                <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-gray-500 h-full rounded-full" style={{ width: '5%' }}></div>
                </div>
              </div>
            </div>

            <div className="p-2 bg-[#F0F2F5] rounded text-[11px] text-gray-700 flex justify-between">
              <span>कुल दर्ज मामले: <strong>1,845</strong></span>
              <span className="font-bold text-[#002046]">{t.standardSla}</span>
            </div>
          </div>

          {/* Chart 2: Lifecycle Status (Single Stacked Bar) */}
          <div className="bg-white p-4 rounded-lg border border-gray-300 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#002046] uppercase tracking-wider">
                <span>{t.chart2Title}</span>
                <Layers className="w-4 h-4 text-blue-800" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mt-1">
                {t.chart2Headline}
              </h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Current grievance distribution by SLA integrity
              </p>
            </div>

            <div className="my-3 flex flex-col gap-3">
              {/* Single Stacked Bar */}
              <div>
                <div className="w-full h-8 rounded-md overflow-hidden flex shadow-inner border border-gray-300">
                  <div className="bg-[#002046] text-white flex items-center justify-center text-[10px] font-bold" style={{ width: '58%' }} title="Resolved: 58%">
                    58%
                  </div>
                  <div className="bg-[#1B365D] text-white flex items-center justify-center text-[10px] font-bold" style={{ width: '25%' }} title="On Track: 25%">
                    25%
                  </div>
                  <div className="bg-amber-500 text-black flex items-center justify-center text-[10px] font-bold" style={{ width: '5%' }} title="Warning: 5%">
                    5%
                  </div>
                  <div className="bg-red-600 text-white flex items-center justify-center text-[10px] font-bold" style={{ width: '7%' }} title="Overdue: 7%">
                    7%
                  </div>
                  <div className="bg-gray-400 text-white flex items-center justify-center text-[10px] font-bold" style={{ width: '5%' }} title="Intake: 5%">
                    5%
                  </div>
                </div>

                <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                  <span>प्रारंभ (0)</span>
                  <span>कुल सक्रिय लोड: 1,845</span>
                </div>
              </div>

              {/* Legend Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#002046] shrink-0"></span>
                  <span className="text-gray-700">{t.resolvedStatus}: <strong>1,120</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#1B365D] shrink-0"></span>
                  <span className="text-gray-700">{t.inProgressOnTrack}: <strong>480</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-500 shrink-0"></span>
                  <span className="text-gray-700">{t.warningSoon}: <strong>103</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-red-600 shrink-0"></span>
                  <span className="text-gray-700">{t.kpiOverdue}: <strong className="text-red-600">142</strong></span>
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <span className="w-3 h-3 rounded bg-gray-400 shrink-0"></span>
                  <span className="text-gray-700">{t.intakeReview}: <strong>100</strong></span>
                </div>
              </div>
            </div>

            <div className="p-2 bg-[#F0F2F5] rounded text-[11px] text-gray-700 flex justify-between">
              <span>दैनिक निपटान: <strong>86 केस/दिन</strong></span>
              <span className="font-bold text-gray-900">समयबद्धता: 84.6%</span>
            </div>
          </div>

          {/* Chart 3: Open Workload by Department */}
          <div className="bg-white p-4 rounded-lg border border-gray-300 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#002046] uppercase tracking-wider">
                <span>{t.chart3Title}</span>
                <Building className="w-4 h-4 text-blue-800" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mt-1">
                {t.chart3Headline}
              </h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Ranked pending workload with overdue counts
              </p>
            </div>

            <div className="my-2.5 flex flex-col gap-1.5">
              {mockDepartmentStats.map((dept, idx) => (
                <div
                  key={dept.id}
                  className="p-2 rounded bg-[#F0F2F5] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#002046] text-white flex items-center justify-center text-[10px] font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-gray-900 text-xs truncate max-w-[170px] sm:max-w-[210px]">
                        {lang === 'hi' ? dept.hindiName : dept.name}
                      </div>
                      <div className="text-[10px] text-gray-500">
                        लंबित: {dept.open} | SLA: {dept.slaMetPercent}%
                      </div>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${dept.overdue > 20 ? 'bg-red-600 text-white' : 'bg-amber-600 text-white'}`}>
                    {dept.overdue} {lang === 'hi' ? 'अतिदेय' : 'overdue'}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-2 bg-[#F0F2F5] rounded text-[11px] text-gray-700 flex justify-between items-center">
              <span className="text-red-700 font-bold">कुल अतिदेय: 142 मामले</span>
              <button
                type="button"
                onClick={onNavigateToScorecard}
                className="text-blue-800 font-bold hover:underline"
              >
                विस्तृत स्कोरकार्ड देखें →
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Statutory DM / Commissioner Action Float Banner */}
      <aside aria-label="Statutory Directive Banner" className="bg-[#06223A] text-white p-4 rounded-lg shadow-md flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-amber-400">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-[#002046] flex items-center justify-center border border-gray-600">
            <Flame className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              {t.oversightTitle}
            </h4>
            <p className="text-xs text-gray-300">
              {t.oversightSub}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => showToast('आपातकालीन समीक्षा बैठक बुलाई गई: सभी 5 विभागों के कार्यपालक अभियंताओं को नोटिस जारी।')}
            className="px-3 py-2 bg-[#9A452C] text-white rounded text-xs font-bold hover:bg-[#762B14] flex items-center gap-1.5 shadow-sm"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>{t.callEmergencyReview}</span>
          </button>

          <button
            type="button"
            onClick={() => showToast('दैनिक डीएम कमान प्रतिवेदन (PDF) संकलित किया जा रहा है...')}
            className="px-3 py-2 bg-white text-[#002046] rounded text-xs font-bold hover:bg-gray-100 flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadPdfReport}</span>
          </button>
        </div>
      </aside>

    </div>
  );
};
