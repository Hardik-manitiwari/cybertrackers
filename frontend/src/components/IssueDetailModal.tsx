import React, { useState } from 'react';
import { Issue, IssueStatus, Language } from '../types';
import { translations } from '../translations';
import { NetworkGraph } from './NetworkGraph';
import {
  X,
  UserCheck,
  FileText,
  AlertTriangle,
  Clock,
  MapPin,
  CheckCircle2,
  Calendar,
  Building,
  Copy,
  ExternalLink,
  ChevronDown,
  ShieldAlert,
  Send,
  MessageSquare
} from 'lucide-react';

interface IssueDetailModalProps {
  issue: Issue | null;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onUpdateStatus: (issueId: string, newStatus: IssueStatus) => void;
  onAssignOfficer: (issueId: string, officer: { name: string; designation: string; phone: string }) => void;
}

const AVAILABLE_OFFICERS = [
  { name: 'Er. R. K. Verma', designation: 'Executive Engineer (RCD Division 1)', phone: '+91 94311 02841' },
  { name: 'Er. S. P. Choudhary', designation: 'Assistant Engineer (PHED Patna East)', phone: '+91 94314 55120' },
  { name: 'Sh. Amitabh Sinha', designation: 'Chief Health Officer (PMC Bankipore)', phone: '+91 94310 11982' },
  { name: 'Er. Vivek Anand', designation: 'Junior Engineer (Lighting Cell)', phone: '+91 94312 40019' },
  { name: 'Sh. Rajeshwar Prasad', designation: 'Enforcement Officer (PMC)', phone: '+91 94318 90312' },
  { name: 'Er. Manoj Kumar Tiwary', designation: 'AEE (BSEB Patna City)', phone: '+91 94311 77210' },
  { name: 'Smt. Priya Kumari', designation: 'Assistant Engineer (Drainage Division)', phone: '+91 94315 88921' },
];

export const IssueDetailModal: React.FC<IssueDetailModalProps> = ({
  issue,
  isOpen,
  onClose,
  lang,
  onUpdateStatus,
  onAssignOfficer,
}) => {
  const t = translations[lang];

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOfficerIdx, setSelectedOfficerIdx] = useState(0);

  const [showLetterModal, setShowLetterModal] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [editableLetter, setEditableLetter] = useState('');

  if (!isOpen || !issue) return null;

  const isOverdue = issue.slaStatus === 'overdue';
  const isDueSoon = issue.slaStatus === 'due_soon';

  const slaBadgeColor = isOverdue
    ? 'bg-red-100 text-red-800 border-red-300'
    : isDueSoon
    ? 'bg-amber-100 text-amber-800 border-amber-300'
    : issue.status === 'resolved'
    ? 'bg-green-100 text-green-800 border-green-300'
    : 'bg-blue-100 text-blue-800 border-blue-300';

  const priorityColor =
    issue.priorityScore >= 90
      ? 'bg-red-700 text-white'
      : issue.priorityScore >= 70
      ? 'bg-amber-600 text-white'
      : 'bg-blue-700 text-white';

  const handleOpenLetter = () => {
    const letterTemplate = `OFFICE OF THE MUNICIPAL COMMISSIONER
PATNA MUNICIPAL CORPORATION / DISTRICT MAGISTRATE OFFICE, PATNA
BIHAR PUBLIC GRIEVANCE REDRESSAL RIGHT ACT, 2015 - STATUTORY COMPLIANCE DIRECTIVE

MEMO NO: PMC/BPGRA/2026/${issue.refNumber.replace(/[^0-9]/g, '') || '8492'}
DATE: ${new Date().toLocaleDateString('en-GB')}

TO:
The Executive Engineer / Head of Department,
${issue.department},
Patna, Bihar.

SUBJECT: STATUTORY TIME-BOUND DIRECTIVE FOR GRIEVANCE REF: ${issue.refNumber}
LOCATION: ${issue.locality}, ${issue.ward}, Patna.

Sir/Madam,
Under Section 7 of the Bihar Public Grievance Redressal Right Act, 2015, notice is hereby served regarding public complaint #${issue.refNumber}:
"${issue.title}"

Priority Rating: ${issue.priorityScore}/100 [Level ${issue.escalation} Escalation]
Current Status: ${issue.status.toUpperCase()}
SLA Expiry Threshold: ${issue.slaDeadline}

OBSERVATIONS & PUBLIC IMPACT:
1. Significant public distress and health/safety hazard reported with ${issue.citizenPostsCount} verified citizen records and ${issue.photosCount} photographic evidence items.
2. Interservice dependencies identified with municipal maintenance teams.

DIRECTIVE:
You are directed to depute an authorized field team immediately, carry out on-site inspection, eliminate the grievance hazard, and upload the geo-tagged rectification certificate on the CivicBihar portal within the mandated SLA period.

Failure to comply within the statutory timeframe will attract penal proceedings under Section 11 of the Bihar Act 6, 2016.

By Order,
Dr. N. K. Singh (IAS)
Municipal Commissioner, Patna Municipal Corporation
State Grievance Monitoring Authority`;

    setEditableLetter(letterTemplate);
    setShowLetterModal(true);
  };

  const handleCopyLetter = () => {
    navigator.clipboard.writeText(editableLetter);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  const handleConfirmAssignment = () => {
    const officer = AVAILABLE_OFFICERS[selectedOfficerIdx];
    onAssignOfficer(issue.id, officer);
    setShowAssignModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-2xl border border-gray-300 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-[#002046] text-white p-4 flex items-start justify-between border-b border-gray-700">
          <div className="flex-1 pr-4">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold bg-white/15 px-2 py-0.5 rounded text-blue-100 border border-white/20">
                {issue.refNumber}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded font-bold ${priorityColor}`}>
                {t.colPriority}: {issue.priorityScore}/100 ({issue.priorityLevel})
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded font-bold border ${slaBadgeColor}`}>
                {isOverdue ? `${t.overdueBy} ${issue.slaOverdueHours} ${t.hours}` : `${t.timeRemaining}: ${issue.slaDueHours || 48} ${t.hours}`}
              </span>
              <span className="text-xs bg-amber-500/20 text-amber-200 border border-amber-400/40 px-2 py-0.5 rounded font-semibold">
                {t.colEscalation}: {issue.escalation}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold leading-snug">
              {issue.title}
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-200 mt-2">
              <span className="flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-blue-300" />
                <strong>{issue.department}</strong>
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-300" />
                {issue.locality} ({issue.ward})
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-300" />
                {new Date(issue.createdAt).toLocaleDateString('en-GB')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-300 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
            title={t.closeBtn}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body - 2 Columns (50% / 50%) */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-5 bg-[#F8F9FA]">
          
          {/* Left Column: Network Graph & Priority Breakdown (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            
            {/* 1. Citizen Thread Network Graph */}
            <NetworkGraph issue={issue} lang={lang} />

            {/* 2. "Why this priority" Breakdown with 5 labelled bars */}
            <div className="bg-white border border-gray-300 rounded-md p-3.5 shadow-xs">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#9A452C]" />
                  <h3 className="text-xs font-bold text-[#002046] uppercase tracking-wider">
                    {t.whyPriorityTitle}
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-800 border border-gray-300">
                  {issue.priorityScore} / 100
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {/* Bar 1: Public Safety */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span>{t.safetyRisk}</span>
                    <span className="font-bold text-[#9A452C]">{issue.priorityBreakdown.publicSafetyRisk}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#9A452C] h-full rounded-full transition-all"
                      style={{ width: `${issue.priorityBreakdown.publicSafetyRisk}%` }}
                    ></div>
                  </div>
                </div>

                {/* Bar 2: Sentiment Severity */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span>{t.sentimentSeverity}</span>
                    <span className="font-bold text-red-600">{issue.priorityBreakdown.sentimentSeverity}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-red-600 h-full rounded-full transition-all"
                      style={{ width: `${issue.priorityBreakdown.sentimentSeverity}%` }}
                    ></div>
                  </div>
                </div>

                {/* Bar 3: Repeat Reports */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span>{t.repeatFrequency}</span>
                    <span className="font-bold text-[#002046]">{issue.priorityBreakdown.repeatReports}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#002046] h-full rounded-full transition-all"
                      style={{ width: `${issue.priorityBreakdown.repeatReports}%` }}
                    ></div>
                  </div>
                </div>

                {/* Bar 4: Hospital / School Proximity */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span>{t.criticalFacility}</span>
                    <span className="font-bold text-amber-700">{issue.priorityBreakdown.facilityProximity}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-600 h-full rounded-full transition-all"
                      style={{ width: `${issue.priorityBreakdown.facilityProximity}%` }}
                    ></div>
                  </div>
                </div>

                {/* Bar 5: Viral Velocity */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span>{t.viralVelocity}</span>
                    <span className="font-bold text-blue-700">{issue.priorityBreakdown.viralVelocity}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all"
                      style={{ width: `${issue.priorityBreakdown.viralVelocity}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assigned Officer Box */}
            <div className="bg-white border border-gray-300 rounded-md p-3 shadow-xs">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                {t.colOfficers}
              </span>
              {issue.assignedOfficer ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-[#002046]">{issue.assignedOfficer.name}</div>
                    <div className="text-xs text-gray-600">{issue.assignedOfficer.designation}</div>
                    <div className="text-xs text-blue-700 font-mono mt-0.5">{issue.assignedOfficer.phone}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAssignModal(true)}
                    className="text-xs text-[#002046] font-semibold underline hover:text-blue-900"
                  >
                    {t.assignOfficerBtn}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-red-600 font-medium">Unassigned</span>
                  <button
                    type="button"
                    onClick={() => setShowAssignModal(true)}
                    className="px-2.5 py-1 bg-[#002046] text-white text-xs rounded font-semibold hover:bg-[#1B365D]"
                  >
                    {t.assignOfficerBtn}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Citizen Posts & Replies + Activity Timeline (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            
            {/* Posts and Replies Feed */}
            <div className="bg-white border border-gray-300 rounded-md p-3.5 shadow-xs flex flex-col">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-200">
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-[#002046]" />
                  <h3 className="text-xs font-bold text-[#002046] uppercase tracking-wider">
                    {t.threadListTitle}
                  </h3>
                </div>
                <span className="text-xs text-gray-600">
                  {issue.citizenPostsCount} {lang === 'hi' ? 'पोस्ट' : 'posts'} · {issue.repliesCount} {lang === 'hi' ? 'उत्तर' : 'replies'} · {issue.photosCount} {lang === 'hi' ? 'फोटो' : 'photos'}
                </span>
              </div>

              <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
                {/* Citizen Posts */}
                {issue.posts.map((post) => (
                  <div key={post.id} className="border border-blue-200 bg-blue-50/40 rounded p-2.5 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#002046]">{post.author}</span>
                        {post.handle && <span className="text-gray-500 font-mono text-[11px]">{post.handle}</span>}
                      </div>
                      <span className="bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded text-[10px] font-bold">
                        {post.source}
                      </span>
                    </div>

                    <p className="text-gray-800 text-xs mb-1.5 leading-relaxed">
                      "{post.text}"
                    </p>

                    {post.photoUrl && (
                      <div className="mt-1.5 mb-1.5 flex items-center gap-2">
                        <img
                          src={post.photoUrl}
                          alt="Citizen evidence"
                          className="w-16 h-16 object-cover rounded border border-gray-300 shadow-xs"
                        />
                        <span className="text-[10px] text-gray-600 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                          📷 Geo-tagged evidence photo
                        </span>
                      </div>
                    )}

                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {post.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-white text-gray-700 px-1.5 py-0.5 rounded border border-gray-200 font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="text-[10px] text-gray-500 mt-1 text-right">
                      {post.timestamp}
                    </div>
                  </div>
                ))}

                {/* Official Replies */}
                {issue.replies.map((reply) => (
                  <div key={reply.id} className="border border-green-300 bg-green-50/50 rounded p-2.5 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-700" />
                        <span className="font-bold text-green-900">{reply.author}</span>
                        <span className="text-gray-500 text-[11px]">({reply.role})</span>
                      </div>
                      <span className="bg-green-100 text-green-800 px-1.5 py-0.2 rounded text-[10px] font-bold">
                        Official Action
                      </span>
                    </div>
                    <p className="text-gray-800 text-xs leading-relaxed">
                      {reply.text}
                    </p>
                    <div className="text-[10px] text-gray-500 mt-1 text-right">
                      {reply.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="bg-white border border-gray-300 rounded-md p-3.5 shadow-xs flex-1">
              <div className="flex items-center gap-1.5 pb-2 mb-2 border-b border-gray-200">
                <Clock className="w-4 h-4 text-[#002046]" />
                <h3 className="text-xs font-bold text-[#002046] uppercase tracking-wider">
                  {t.timelineTitle}
                </h3>
              </div>

              <div className="relative pl-4 border-l-2 border-gray-300 flex flex-col gap-3 max-h-[220px] overflow-y-auto text-xs">
                {issue.activityTimeline.map((item) => (
                  <div key={item.id} className="relative">
                    <div className="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-[#002046] ring-2 ring-white"></div>
                    <div className="text-[10px] text-gray-500 font-mono font-medium">{item.timestamp}</div>
                    <div className="font-bold text-gray-900 text-xs">{item.action} — <span className="text-gray-600 font-normal">{item.officer}</span></div>
                    <div className="text-gray-700 text-[11px] mt-0.5">{item.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions Bar */}
        <div className="bg-gray-100 px-4 py-3 border-t border-gray-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-700">{t.updateStatusBtn}:</span>
            <select
              value={issue.status}
              onChange={(e) => onUpdateStatus(issue.id, e.target.value as IssueStatus)}
              className="bg-white border border-gray-300 rounded text-xs font-semibold px-2.5 py-1 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#002046]"
            >
              <option value="received">{t.statusReceived}</option>
              <option value="assigned">{t.statusAssigned}</option>
              <option value="in_progress">{t.statusInProgress}</option>
              <option value="resolved">{t.statusResolved}</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAssignModal(true)}
              className="px-3 py-1.5 bg-white border border-gray-300 text-[#002046] rounded text-xs font-bold hover:bg-gray-50 flex items-center gap-1.5 shadow-xs"
            >
              <UserCheck className="w-4 h-4 text-[#002046]" />
              <span>{t.assignOfficerBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenLetter}
              className="px-3 py-1.5 bg-[#002046] text-white rounded text-xs font-bold hover:bg-[#1B365D] flex items-center gap-1.5 shadow-xs"
            >
              <FileText className="w-4 h-4" />
              <span>{t.draftLetterBtn}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-gray-200 text-gray-800 rounded text-xs font-bold hover:bg-gray-300"
            >
              {t.closeBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Assign Officer Small Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl border border-gray-300 w-full max-w-md p-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <h4 className="font-bold text-sm text-[#002046]">{t.selectOfficer}</h4>
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="text-gray-400 hover:text-black font-bold text-base"
              >
                ×
              </button>
            </div>

            <div className="py-3">
              <label className="text-xs text-gray-700 block mb-1 font-medium">
                Designated Engineer / Ward Officer
              </label>
              <select
                value={selectedOfficerIdx}
                onChange={(e) => setSelectedOfficerIdx(Number(e.target.value))}
                className="w-full bg-white border border-gray-300 rounded p-2 text-xs font-medium focus:ring-2 focus:ring-[#002046]"
              >
                {AVAILABLE_OFFICERS.map((officer, idx) => (
                  <option key={idx} value={idx}>
                    {officer.name} — {officer.designation}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="px-3 py-1.5 text-xs text-gray-700 font-medium hover:bg-gray-100 rounded"
              >
                {t.modalCancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmAssignment}
                className="px-3 py-1.5 text-xs bg-[#002046] text-white font-bold rounded hover:bg-[#1B365D]"
              >
                {t.saveAssignment}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Draft Letter Modal */}
      {showLetterModal && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-lg shadow-2xl border border-gray-300 w-full max-w-2xl max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95">
            <div className="bg-[#002046] text-white p-3.5 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <h4 className="font-bold text-sm">{t.officialLetterTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowLetterModal(false)}
                className="text-gray-300 hover:text-white font-bold text-lg"
              >
                ×
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
              <p className="text-xs text-gray-600 mb-2">
                You can review or edit the statutory directive below before copying to your clipboard for dispatch:
              </p>
              <textarea
                value={editableLetter}
                onChange={(e) => setEditableLetter(e.target.value)}
                rows={14}
                className="w-full font-mono text-xs p-3 bg-gray-50 border border-gray-300 rounded text-gray-900 focus:ring-2 focus:ring-[#002046] leading-relaxed"
              ></textarea>
            </div>

            <div className="bg-gray-100 px-4 py-3 border-t border-gray-300 flex items-center justify-between">
              <div>
                {copiedToast && (
                  <span className="text-xs font-bold text-green-700 bg-green-100 border border-green-300 px-2.5 py-1 rounded">
                    ✓ {t.copiedLetter}
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowLetterModal(false)}
                  className="px-3 py-1.5 text-xs text-gray-700 font-medium hover:bg-gray-200 rounded"
                >
                  {t.closeBtn}
                </button>
                <button
                  type="button"
                  onClick={handleCopyLetter}
                  className="px-4 py-1.5 text-xs bg-[#002046] text-white font-bold rounded hover:bg-[#1B365D] flex items-center gap-1.5 shadow-sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copyLetter}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
