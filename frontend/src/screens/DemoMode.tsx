import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Layers,
  MapPin,
  Radio,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { analyzeReport, getSearchTerms, ReportAnalysis, SearchTermGroup } from '../api';
import { AuditEntry, Issue, IssueStatus, Language } from '../types';
import { translations } from '../translations';
import { ScreenId } from '../components/Sidebar';

interface DemoModeProps {
  issues: Issue[];
  auditEntries: AuditEntry[];
  lang: Language;
  onUpdateStatus: (issueId: string, status: IssueStatus) => void;
  onExplore: (screen: ScreenId) => void;
}

interface ReviewDraft {
  category: string;
  requestedAction: string;
  department: string;
  location: string;
}

const issueStatuses: IssueStatus[] = ['received', 'assigned', 'in_progress', 'resolved'];

export const DemoMode: React.FC<DemoModeProps> = ({
  issues,
  auditEntries,
  lang,
  onUpdateStatus,
  onExplore,
}) => {
  const t = translations[lang];
  const [step, setStep] = useState(0);
  const [searchTerms, setSearchTerms] = useState<SearchTermGroup[]>([]);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState(issues[0]?.id || '');
  const selectedIssue = issues.find((issue) => issue.id === selectedIssueId) || issues[0];
  const samplePost = selectedIssue?.posts[0];
  const sampleText = samplePost?.text;
  const sampleLocation = selectedIssue?.locality;
  const sampleDepartment = selectedIssue?.department;
  const [analysis, setAnalysis] = useState<ReportAnalysis | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const [draft, setDraft] = useState<ReviewDraft | null>(null);

  useEffect(() => {
    let active = true;
    getSearchTerms()
      .then((groups) => {
        if (active) setSearchTerms(groups);
      })
      .catch((error: unknown) => {
        if (active) setTermsError(error instanceof Error ? error.message : t.demoLoadError);
      });
    return () => {
      active = false;
    };
  }, [t.demoLoadError]);

  useEffect(() => {
    if (!sampleText) return;
    let active = true;
    setAnalyzing(true);
    setAnalysis(null);
    setAnalysisError(null);
    setDraft(null);
    setReviewConfirmed(false);
    analyzeReport({ text: sampleText })
      .then((result) => {
        if (!active) return;
        setAnalysis(result);
        setDraft({
          category: result.category,
          requestedAction: result.requestedAction || '',
          department: result.department || '',
          location: result.location || '',
        });
      })
      .catch((error: unknown) => {
        if (active) setAnalysisError(error instanceof Error ? error.message : t.demoAnalyzeError);
      })
      .finally(() => {
        if (active) setAnalyzing(false);
      });
    return () => {
      active = false;
    };
  }, [sampleText, t.demoAnalyzeError]);

  const steps = [
    { icon: Search, label: t.demoStepQueries },
    { icon: Radio, label: t.demoStepPost },
    { icon: ClipboardCheck, label: t.demoStepReview },
    { icon: Layers, label: t.demoStepDuplicates },
    { icon: MapPin, label: t.demoStepOutcome },
  ];
  const statusLabels: Record<IssueStatus, string> = {
    received: t.statusReceived,
    assigned: t.statusAssigned,
    in_progress: t.statusInProgress,
    resolved: t.statusResolved,
  };

  const categoryLabels: Record<string, string> = lang === 'hi'
    ? {
      roads: 'सड़कें',
      electricity: 'बिजली',
      water: 'जलापूर्ति',
      flood: 'बाढ़',
      waterlogging: 'जलजमाव एवं जलनिकासी',
      sanitation: 'कचरा एवं स्वच्छता',
      health: 'स्वास्थ्य सेवा',
      education: 'शिक्षा',
      ration: 'राशन एवं सार्वजनिक वितरण',
      pension: 'पेंशन',
      schemes: 'सरकारी योजनाएँ',
      naljal: 'नल-जल योजना',
      housing: 'आवास',
      agriculture: 'कृषि',
      traffic: 'यातायात',
      streetlights: 'स्ट्रीट लाइट',
      bridges: 'पुल',
      encroachment: 'अतिक्रमण',
      general: 'सामान्य शिकायतें',
    }
    : {};
  const updateDraft = (update: Partial<ReviewDraft>) => {
    setDraft((current) => current ? { ...current, ...update } : current);
    setReviewConfirmed(false);
  };

  return (
    <section className="flex flex-col gap-5 p-3 sm:p-6 max-w-[1200px] mx-auto w-full">
      <header className="rounded-lg border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-amber-950 font-bold">
            <AlertCircle className="w-5 h-5" />
            <h1 className="text-lg sm:text-xl">{t.demoTitle}</h1>
          </div>
          <p className="mt-1 text-sm text-amber-900">{t.demoDisclaimer}</p>
        </div>
        <span className="shrink-0 rounded-full bg-amber-200 px-3 py-1 text-xs font-extrabold text-amber-950">
          {t.demoBadge}
        </span>
      </header>

      <nav aria-label={t.demoProgressLabel} className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {steps.map(({ icon: Icon, label }, index) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(index)}
            aria-current={step === index ? 'step' : undefined}
            className={`flex items-center gap-2 rounded-lg border p-3 text-left text-xs font-bold ${
              step === index
                ? 'border-[#002046] bg-[#002046] text-white'
                : index < step
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-gray-300 bg-white text-gray-700'
            }`}
          >
            {index < step ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Icon className="w-4 h-4 shrink-0" />}
            <span><span className="block opacity-70">{index + 1}</span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="rounded-lg border border-gray-300 bg-white p-4 sm:p-6 min-h-[360px]">
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold text-[#002046]">{t.demoStepQueries}</h2>
              <p className="text-sm text-gray-600">{t.demoQueriesDescription}</p>
            </div>
            {termsError && <p role="alert" className="text-sm text-red-700">{termsError}</p>}
            {!searchTerms.length && !termsError && <p className="text-sm text-gray-600">{t.datasetLoading}</p>}
            <div className="grid gap-3 md:grid-cols-2">
              {searchTerms.map((group) => (
                <article key={group.key} className="rounded border border-gray-200 bg-gray-50 p-3">
                  <h3 className="text-sm font-bold text-gray-900">{categoryLabels[group.key] || group.label}</h3>
                  <p className="mt-1 text-xs text-gray-600">{group.terms.slice(0, 5).join(' · ')}</p>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-[11px] font-semibold text-[#002046]">{group.terms.length} {t.demoTermsCount}</summary>
                    <p className="mt-1 text-xs leading-relaxed text-gray-600">{group.terms.join(' · ')}</p>
                  </details>
                </article>
              ))}
            </div>
            <p className="text-xs text-gray-500">{t.demoNoCollection}</p>
          </div>
        )}

        {step === 1 && selectedIssue && samplePost && (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold text-[#002046]">{t.demoStepPost}</h2>
              <p className="text-sm text-gray-600">{t.demoPostDescription}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {issues.slice(0, 3).map((issue, index) => (
                <button
                  type="button"
                  key={issue.id}
                  onClick={() => setSelectedIssueId(issue.id)}
                  className={`rounded border px-3 py-2 text-xs font-bold ${
                    issue.id === selectedIssue.id
                      ? 'border-[#002046] bg-blue-50 text-[#002046]'
                      : 'border-gray-300 text-gray-700'
                  }`}
                >
                  {t.demoScenario} {index + 1}: {issue.category}
                </button>
              ))}
            </div>
            <article className="rounded-lg border border-blue-200 bg-blue-50/60 p-4">
              <div className="flex flex-wrap justify-between gap-2 text-xs text-gray-600">
                <span>{samplePost.source} · {samplePost.author}</span>
                <span>{t.demoSimulatedContent}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-gray-900">{samplePost.text}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-600">
                <span>{t.datasetLocation}: {selectedIssue.locality}</span>
                <span>{t.datasetDepartment}: {selectedIssue.department}</span>
              </div>
            </article>
          </div>
        )}

        {step === 2 && selectedIssue && samplePost && (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold text-[#002046]">{t.demoStepReview}</h2>
              <p className="text-sm text-gray-600">{t.demoReviewDescription}</p>
              <p className="text-xs text-gray-500">{t.demoTextOnlyNotice}</p>
            </div>
            {analyzing && <p className="text-sm text-gray-600">{t.demoAnalyzing}</p>}
            {analysisError && <p role="alert" className="text-sm text-red-700">{analysisError}</p>}
            {analysis && draft && (
              <>
                <div className="flex flex-wrap items-center gap-2 rounded border border-blue-200 bg-blue-50 p-3 text-xs">
                  <FileSearch className="h-4 w-4 text-[#002046]" />
                  <span className="font-bold">{t.demoRuleAnalysis}</span>
                  <span>{t.demoConfidence}: {Math.round(analysis.confidence * 100)}%</span>
                  <span className="text-gray-600">{t.demoMatched}: {analysis.matchedTerms.join(', ') || '—'}</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                    {t.datasetAllCategories}
                    <select value={draft.category} onChange={(event) => updateDraft({ category: event.target.value })} className="rounded border border-gray-300 px-3 py-2 text-sm">
                      {searchTerms.map((group) => <option key={group.key} value={group.key}>{categoryLabels[group.key] || group.label}</option>)}
                      <option value="general">{t.demoGeneralCategory}</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                    {t.datasetRequestedAction}
                    <input value={draft.requestedAction} onChange={(event) => updateDraft({ requestedAction: event.target.value })} className="rounded border border-gray-300 px-3 py-2 text-sm" placeholder={t.datasetActionPlaceholder} />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                    {t.datasetDepartment}
                    <input value={draft.department} onChange={(event) => updateDraft({ department: event.target.value })} className="rounded border border-gray-300 px-3 py-2 text-sm" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                    {t.datasetLocation}
                    <input value={draft.location} onChange={(event) => updateDraft({ location: event.target.value })} className="rounded border border-gray-300 px-3 py-2 text-sm" />
                  </label>
                </div>
                <button type="button" onClick={() => setReviewConfirmed(true)} className="inline-flex w-fit items-center gap-2 rounded bg-[#002046] px-4 py-2 text-xs font-bold text-white">
                  <ShieldCheck className="h-4 w-4" /> {t.demoConfirmReview}
                </button>
                {reviewConfirmed && <p role="status" className="text-sm font-semibold text-emerald-800">{t.demoReviewConfirmed}</p>}
              </>
            )}
          </div>
        )}

        {step === 3 && selectedIssue && (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold text-[#002046]">{t.demoStepDuplicates}</h2>
              <p className="text-sm text-gray-600">{t.demoDuplicatesDescription}</p>
            </div>
            <div className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
              {t.demoDuplicateCaveat}
            </div>
            <div className="flex flex-col gap-2">
              {selectedIssue.posts.slice(1).map((post) => (
                <article key={post.id} className="rounded border border-gray-200 p-3">
                  <div className="text-xs font-bold text-gray-700">{post.source} · {post.author}</div>
                  <p className="mt-1 text-sm text-gray-800">{post.text}</p>
                </article>
              ))}
            </div>
            <p className="text-xs text-gray-500">
              {selectedIssue.duplicatesMerged} {t.demoExampleMerged}
            </p>
          </div>
        )}

        {step === 4 && selectedIssue && (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold text-[#002046]">{t.demoStepOutcome}</h2>
              <p className="text-sm text-gray-600">{t.demoOutcomeDescription}</p>
            </div>
            <div className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
              {t.demoLocationCaveat}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded border border-gray-200 p-4">
                <div className="flex items-center gap-2 font-bold text-[#002046]">
                  <MapPin className="h-4 w-4" /> {t.datasetLocation}
                </div>
                <p className="mt-2 text-sm">{selectedIssue.locality}, {selectedIssue.ward}</p>
                <p className="mt-1 font-mono text-xs text-gray-500">{selectedIssue.lat}, {selectedIssue.lng}</p>
                <button type="button" onClick={() => onExplore('hotspot-map')} className="mt-3 text-xs font-bold text-blue-800 underline">
                  {t.demoExploreMap}
                </button>
              </div>
              <div className="rounded border border-gray-200 p-4">
                <label className="flex flex-col gap-2 text-xs font-bold text-[#002046]">
                  {t.datasetStatus}
                  <select
                    value={selectedIssue.status}
                    onChange={(event) => {
                      const nextStatus = issueStatuses.find((value) => value === event.target.value);
                      if (nextStatus) onUpdateStatus(selectedIssue.id, nextStatus);
                    }}
                    className="rounded border border-gray-300 px-3 py-2 text-sm font-normal text-gray-900"
                  >
                    {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                </label>
                <p className="mt-2 text-xs text-gray-500">{t.demoStatusCaveat}</p>
                <button type="button" onClick={() => onExplore('audit-trail')} className="mt-3 text-xs font-bold text-blue-800 underline">
                  {t.demoExploreAudit}
                </button>
              </div>
            </div>
            <div className="rounded border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-[#002046]">{t.demoAuditPreview}</h3>
              {auditEntries.filter((entry) => entry.issueId === selectedIssue.id).slice(0, 3).map((entry) => (
                <div key={entry.id} className="mt-2 border-t border-gray-100 pt-2 text-xs">
                  <strong>{entry.actionType}</strong> · {entry.detail}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={step === 0} onClick={() => setStep((current) => current - 1)} className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-xs font-bold disabled:opacity-40">
          <ArrowLeft className="h-4 w-4" /> {t.demoPrevious}
        </button>
        {step < steps.length - 1 ? (
          <button
            type="button"
            disabled={step === 2 && !reviewConfirmed}
            onClick={() => setStep((current) => current + 1)}
            className="inline-flex items-center gap-2 rounded bg-[#002046] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
          >
            {t.demoNext} <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" onClick={() => onExplore('command-centre')} className="inline-flex items-center gap-2 rounded bg-[#002046] px-4 py-2 text-xs font-bold text-white">
            {t.demoExploreApp} <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </footer>
    </section>
  );
};
