import React, { useState } from 'react';
import { Issue, Language } from '../types';
import { translations } from '../translations';
import {
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Building2,
  AlertCircle,
  HelpCircle,
  Smartphone,
  ShieldCheck,
  Calendar
} from 'lucide-react';

interface PublicStatusPageProps {
  issues: Issue[];
  lang: Language;
}

export const PublicStatusPage: React.FC<PublicStatusPageProps> = ({ issues, lang }) => {
  const t = translations[lang];

  // Pre-filled with demo value REF-2026-04172 as specified
  const [refInput, setRefInput] = useState('REF-2026-04172');
  const [searchedRef, setSearchedRef] = useState('REF-2026-04172');

  const matchedIssue = issues.find(
    (i) => i.refNumber.toUpperCase() === searchedRef.trim().toUpperCase()
  ) || issues[1]; // Fallback to issue-2 if exact match not found

  // Four-step progression calculation based on status
  // 1: Received, 2: Assigned, 3: In progress, 4: Resolved
  const getStepProgress = (status: string) => {
    switch (status) {
      case 'received':
        return 1;
      case 'assigned':
        return 2;
      case 'in_progress':
        return 3;
      case 'resolved':
        return 4;
      default:
        return 2;
    }
  };

  const currentStep = getStepProgress(matchedIssue.status);

  // Step dates (realistic completed timestamps)
  const stepDates = {
    received: '17 Oct 2026, 02:00 PM',
    assigned: '17 Oct 2026, 04:30 PM',
    in_progress: '18 Oct 2026, 09:15 AM',
    resolved: matchedIssue.status === 'resolved' ? '19 Oct 2026, 11:30 AM' : null,
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (refInput.trim()) {
      setSearchedRef(refInput.trim());
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      
      {/* Citizen Header Banner */}
      <div className="w-full max-w-xl text-center flex flex-col items-center gap-1.5 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#EEF4FF] border border-[#C4D7FA] text-[#002046] rounded-full text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-[#002046]" />
          <span>{t.publicTitle}</span>
        </div>
        <p className="text-xs text-gray-600 max-w-md">
          {t.publicSub}
        </p>
      </div>

      {/* Citizen Mobile Layout Card */}
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-300 shadow-md overflow-hidden flex flex-col">
        
        {/* Top Search Input Box */}
        <div className="bg-[#002046] text-white p-4 flex flex-col gap-3">
          <label className="text-xs font-semibold text-gray-200">
            {t.enterRefLabel}
          </label>

          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="e.g. REF-2026-04172"
              className="flex-1 px-3 py-2 text-xs bg-white text-gray-900 rounded font-mono font-bold focus:ring-2 focus:ring-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#9A452C] hover:bg-[#762B14] text-white font-bold rounded text-xs transition-colors flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{t.searchRefBtn}</span>
            </button>
          </form>

          {/* Quick Demo Reference Buttons */}
          <div className="flex items-center gap-2 text-[11px] text-gray-300 flex-wrap">
            <span className="text-gray-400">{t.quickDemoRefs}</span>
            <button
              type="button"
              onClick={() => {
                setRefInput('REF-2026-04172');
                setSearchedRef('REF-2026-04172');
              }}
              className="font-mono underline text-amber-300 hover:text-white font-bold"
            >
              REF-2026-04172
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                setRefInput('PAT-2025-07991');
                setSearchedRef('PAT-2025-07991');
              }}
              className="font-mono underline text-amber-300 hover:text-white"
            >
              PAT-2025-07991 (Resolved)
            </button>
          </div>
        </div>

        {/* Status Report Card */}
        <div className="p-4 flex flex-col gap-4">
          
          {/* Complaint Details (No officer names or priority scores shown as instructed) */}
          <div className="bg-[#F8F9FA] p-3.5 rounded-xl border border-gray-200 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs text-[#002046]">
                {matchedIssue.refNumber}
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                matchedIssue.status === 'resolved'
                  ? 'bg-green-100 text-green-800'
                  : matchedIssue.status === 'in_progress'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {matchedIssue.status.toUpperCase()}
              </span>
            </div>

            <h3 className="font-bold text-sm text-gray-900 leading-snug">
              {matchedIssue.title}
            </h3>

            <div className="flex flex-col gap-1 text-xs text-gray-600 mt-1 pt-2 border-t border-gray-200">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span>विभाग: <strong>{matchedIssue.department}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span>स्थान: {matchedIssue.locality} ({matchedIssue.ward})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span>पंजीयन तिथि: 17 Oct 2026</span>
              </div>
            </div>
          </div>

          {/* FOUR-STEP PROGRESS TRACKER WITH DATES */}
          <div className="p-2 flex flex-col gap-3">
            <h4 className="text-xs font-bold text-[#002046] uppercase tracking-wider">
              {lang === 'hi' ? 'चार-चरणीय समाधान ट्रैकर' : 'Four-Step Resolution Tracker'}
            </h4>

            <div className="relative pl-6 flex flex-col gap-5 border-l-2 border-gray-300 ml-3">
              
              {/* Step 1: Received */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                  currentStep >= 1 ? 'bg-emerald-600' : 'bg-gray-300 text-gray-700'
                }`}>
                  {currentStep > 1 ? '✓' : '1'}
                </div>
                <div>
                  <div className="font-bold text-xs text-gray-900">{t.step1}</div>
                  <div className="text-[10.5px] text-gray-500 font-mono">{stepDates.received}</div>
                </div>
              </div>

              {/* Step 2: Assigned */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                  currentStep >= 2 ? 'bg-emerald-600' : 'bg-gray-300 text-gray-700'
                }`}>
                  {currentStep > 2 ? '✓' : '2'}
                </div>
                <div>
                  <div className="font-bold text-xs text-gray-900">{t.step2}</div>
                  <div className="text-[10.5px] text-gray-500 font-mono">{stepDates.assigned}</div>
                </div>
              </div>

              {/* Step 3: In Progress */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                  currentStep >= 3 ? 'bg-emerald-600' : 'bg-gray-300 text-gray-700'
                }`}>
                  {currentStep > 3 ? '✓' : '3'}
                </div>
                <div>
                  <div className="font-bold text-xs text-gray-900">{t.step3}</div>
                  <div className="text-[10.5px] text-gray-500 font-mono">{stepDates.in_progress}</div>
                </div>
              </div>

              {/* Step 4: Resolved */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                  currentStep >= 4 ? 'bg-emerald-600' : 'bg-gray-300 text-gray-700'
                }`}>
                  {currentStep >= 4 ? '✓' : '4'}
                </div>
                <div>
                  <div className="font-bold text-xs text-gray-900">{t.step4}</div>
                  <div className="text-[10.5px] text-gray-500 font-mono">
                    {stepDates.resolved || (lang === 'hi' ? 'अपेक्षित: 24 घंटे के भीतर' : 'Expected: Within 24 hrs')}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Plain-Language "What Happens Next" Card */}
          <div className="bg-[#EEF4FF] border border-[#C4D7FA] p-3.5 rounded-xl flex items-start gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#002046] shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <h5 className="font-bold text-xs text-[#002046]">
                {t.whatHappensNext}
              </h5>
              <p className="text-xs text-gray-700 leading-relaxed">
                {t.publicNextDesc}
              </p>
            </div>
          </div>

          {/* GIGW 3.0 Privacy Notice (Conforming to requirement not to show officer names or priority scores) */}
          <div className="text-[10.5px] text-gray-500 bg-gray-50 p-2.5 rounded border border-gray-200">
            {t.publicNotice}
          </div>

        </div>
      </div>

    </div>
  );
};
