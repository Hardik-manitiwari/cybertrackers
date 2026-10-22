import React, { useState } from 'react';
import { Issue, IssueStatus, Language } from '../types';
import { translations } from '../translations';
import {
  Smartphone,
  Wifi,
  WifiOff,
  Clock,
  Camera,
  FileEdit,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  ChevronRight,
  ShieldAlert,
  Send,
  X
} from 'lucide-react';

interface FieldViewProps {
  issues: Issue[];
  lang: Language;
  onOpenIssue: (issue: Issue) => void;
  onUpdateStatus: (issueId: string, status: IssueStatus) => void;
}

export const FieldView: React.FC<FieldViewProps> = ({
  issues,
  lang,
  onOpenIssue,
  onUpdateStatus,
}) => {
  const t = translations[lang];

  const [simulate390, setSimulate390] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [lastUpdatedTime, setLastUpdatedTime] = useState('11:42 IST (Just now)');

  // Selected note modal
  const [activeNoteIssue, setActiveNoteIssue] = useState<Issue | null>(null);
  const [noteText, setNoteText] = useState('');

  // Selected photo modal
  const [activePhotoIssue, setActivePhotoIssue] = useState<Issue | null>(null);
  const [attachedPhotos, setAttachedPhotos] = useState<Record<string, string[]>>({});

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Filter to officer's own wards (Ward 4 and Ward 12) & sorted by urgency
  const officerIssues = issues
    .filter((i) => i.wardNumber === 4 || i.wardNumber === 12 || i.wardNumber === 28)
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const handleSaveNote = () => {
    if (!activeNoteIssue || !noteText.trim()) return;
    showToast(t.fieldNoteAddedToast);
    setActiveNoteIssue(null);
    setNoteText('');
    setLastUpdatedTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST');
  };

  const handleAttachSimulatedPhoto = (issueId: string) => {
    const samplePhotos = [
      'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1584467735867-4297ae2ebcee?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=400&q=80',
    ];
    const picked = samplePhotos[Math.floor(Math.random() * samplePhotos.length)];
    setAttachedPhotos((prev) => ({
      ...prev,
      [issueId]: [...(prev[issueId] || []), picked],
    }));
    showToast(t.fieldPhotoUploadedToast);
    setActivePhotoIssue(null);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-2 sm:p-6 w-full max-w-[1600px] mx-auto">
      
      {/* Toast */}
      {toast && (
        <div className="fixed top-20 z-50 bg-[#002046] text-white px-4 py-2.5 rounded-lg shadow-xl border border-emerald-400 flex items-center gap-2 text-xs font-bold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Controls: 390px Viewport Frame Toggle & Offline Simulator */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-lg border border-gray-300 shadow-xs text-xs">
        <div>
          <h1 className="font-bold text-sm text-[#002046]">{t.fieldTitle}</h1>
          <p className="text-gray-500 text-[11px]">{t.fieldSub}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Offline Toggle */}
          <button
            type="button"
            onClick={() => {
              setIsOffline(!isOffline);
              showToast(isOffline ? 'Network connected' : 'Offline mode activated: local SQLite cache storage engaged');
            }}
            className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
              isOffline
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}
          >
            {isOffline ? <WifiOff className="w-3.5 h-3.5 text-amber-700" /> : <Wifi className="w-3.5 h-3.5 text-emerald-700" />}
            <span>{isOffline ? 'Offline Mode' : 'Online'}</span>
          </button>

          {/* 390px Device Simulator Toggle */}
          <button
            type="button"
            onClick={() => setSimulate390(!simulate390)}
            className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
              simulate390
                ? 'bg-[#002046] text-white shadow-xs'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{t.mobileSimulateToggle}</span>
          </button>
        </div>
      </div>

      {/* Mobile Screen Container (Optionally constrained to 390px or fluid) */}
      <div
        className={`w-full transition-all duration-200 ${
          simulate390
            ? 'max-w-[390px] border-4 border-gray-800 rounded-3xl shadow-2xl p-1 bg-gray-900 overflow-hidden'
            : 'max-w-2xl'
        }`}
      >
        <div className="bg-[#F8F9FA] rounded-2xl overflow-hidden flex flex-col min-h-[680px] border border-gray-300">
          
          {/* Mobile Header */}
          <div className="bg-[#002046] text-white p-3.5 flex flex-col gap-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span className="text-xs font-bold tracking-tight">Er. R. K. Verma (EE)</span>
              </div>
              <div className="flex items-center gap-1 text-[10.5px] text-gray-300">
                {isOffline ? (
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    <WifiOff className="w-3 h-3" /> Offline (Cache Active)
                  </span>
                ) : (
                  <span className="text-emerald-300 flex items-center gap-1">
                    <Wifi className="w-3 h-3" /> Online (Synced)
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-gray-300 pt-1 border-t border-blue-900">
              <span>{t.fieldWardFilter}</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-300" />
                <span>{lastUpdatedTime}</span>
              </span>
            </div>
          </div>

          {/* Subheader: Urgency sort pill */}
          <div className="bg-[#EEF4FF] border-b border-[#C4D7FA] px-3.5 py-2 flex items-center justify-between text-xs">
            <span className="font-bold text-[#002046] text-[11px] uppercase tracking-wide">
              {t.fieldSortUrgency}
            </span>
            <span className="bg-red-600 text-white font-extrabold px-1.5 py-0.2 rounded text-[10px]">
              {officerIssues.filter(i => i.slaStatus === 'overdue').length} Overdue
            </span>
          </div>

          {/* Single-Column List with >=44px touch targets */}
          <div className="p-3 flex flex-col gap-3 flex-1 overflow-y-auto">
            {officerIssues.map((issue) => {
              const isOverdue = issue.slaStatus === 'overdue';
              const photos = attachedPhotos[issue.id] || [];

              return (
                <article
                  key={issue.id}
                  className={`bg-white rounded-xl p-3.5 border shadow-xs flex flex-col gap-2.5 ${
                    isOverdue ? 'border-red-400 bg-red-50/20' : 'border-gray-300'
                  }`}
                >
                  {/* Top Row: Ref, Ward & Priority */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#002046]">
                        {issue.refNumber}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-xs font-bold text-gray-700">{issue.ward}</span>
                    </div>

                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      issue.priorityScore >= 90
                        ? 'bg-red-600 text-white'
                        : 'bg-amber-600 text-white'
                    }`}>
                      Priority {issue.priorityScore}
                    </span>
                  </div>

                  {/* Title & Location */}
                  <div>
                    <h3
                      onClick={() => onOpenIssue(issue)}
                      className="font-bold text-xs text-gray-900 hover:text-blue-900 cursor-pointer"
                    >
                      {issue.title}
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] text-gray-600 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span className="truncate">{issue.locality}</span>
                    </div>
                  </div>

                  {/* SLA Status Banner */}
                  <div className={`p-2 rounded flex items-center justify-between text-xs font-bold ${
                    isOverdue ? 'bg-red-100 text-red-900 border border-red-200' : 'bg-blue-50 text-blue-900 border border-blue-200'
                  }`}>
                    <span className="flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{isOverdue ? `Overdue by ${issue.slaOverdueHours}h` : `Due in ${issue.slaDueHours}h`}</span>
                    </span>
                    <span className="uppercase text-[10px] tracking-wider font-extrabold">
                      {issue.status}
                    </span>
                  </div>

                  {/* Attached Photos thumbnails if any */}
                  {photos.length > 0 && (
                    <div className="flex items-center gap-2 p-1.5 bg-gray-50 rounded border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold">Attached:</span>
                      {photos.map((pUrl, pi) => (
                        <img
                          key={pi}
                          src={pUrl}
                          alt="Field inspection"
                          className="w-10 h-10 object-cover rounded border border-gray-300"
                        />
                      ))}
                    </div>
                  )}

                  {/* ACTION BUTTONS (LARGE TOUCH TARGETS >= 44px) */}
                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-gray-200">
                    
                    {/* 1. Change Status (Min 44px height) */}
                    <select
                      value={issue.status}
                      onChange={(e) => {
                        onUpdateStatus(issue.id, e.target.value as IssueStatus);
                        showToast(`Status updated to ${e.target.value.toUpperCase()}`);
                      }}
                      className="min-h-[44px] px-2 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-xs font-bold text-gray-800 text-center focus:ring-2 focus:ring-[#002046]"
                    >
                      <option value="received">Received</option>
                      <option value="assigned">Assigned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    {/* 2. Add Field Note (Min 44px height) */}
                    <button
                      type="button"
                      onClick={() => setActiveNoteIssue(issue)}
                      className="min-h-[44px] px-2 py-2 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg text-xs font-bold text-[#002046] flex items-center justify-center gap-1 shadow-2xs active:bg-gray-200"
                    >
                      <FileEdit className="w-4 h-4 text-blue-700" />
                      <span>{t.fieldAddNote}</span>
                    </button>

                    {/* 3. Attach Photo (Min 44px height) */}
                    <button
                      type="button"
                      onClick={() => handleAttachSimulatedPhoto(issue.id)}
                      className="min-h-[44px] px-2 py-2 bg-[#002046] hover:bg-[#1B365D] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 shadow-2xs active:scale-98"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{t.fieldAttachPhoto}</span>
                    </button>

                  </div>

                </article>
              );
            })}
          </div>

        </div>
      </div>

      {/* Add Field Note Modal */}
      {activeNoteIssue && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-gray-300 w-full max-w-sm p-4 animate-in fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <h4 className="font-bold text-sm text-[#002046]">{t.fieldAddNote}</h4>
              <button
                type="button"
                onClick={() => setActiveNoteIssue(null)}
                className="text-gray-400 hover:text-black font-bold text-base"
              >
                ×
              </button>
            </div>

            <div className="py-3">
              <div className="text-[11px] text-gray-500 font-mono mb-1">{activeNoteIssue.refNumber}</div>
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={4}
                placeholder="Enter on-site inspection findings, machinery deployed, or completion notes..."
                className="w-full text-xs p-2.5 border border-gray-300 rounded focus:ring-2 focus:ring-[#002046]"
              ></textarea>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setActiveNoteIssue(null)}
                className="px-3 py-2 text-xs text-gray-700 font-medium hover:bg-gray-100 rounded"
              >
                {t.modalCancel}
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                className="px-4 py-2 text-xs bg-[#002046] text-white font-bold rounded hover:bg-[#1B365D]"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
