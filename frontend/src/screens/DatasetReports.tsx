import React, { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, Brain, Database, ImagePlus, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import {
  analyzeImportedReports,
  analyzeReportMedia,
  createDatasetReport,
  DatasetCategory,
  DatasetReport,
  DatasetReportStatus,
  getCategories,
  getDatasetReports,
  REPORT_STATUSES,
  reviewDatasetClassification,
  updateDatasetReportStatus,
} from '../api';
import { Language } from '../types';
import { translations } from '../translations';

interface DatasetReportsProps {
  lang: Language;
}

interface ClassificationDraft {
  category: string;
  requestedAction: string;
  department: string;
  location: string;
}

export const DatasetReports: React.FC<DatasetReportsProps> = ({ lang }) => {
  const t = translations[lang];
  const [categories, setCategories] = useState<DatasetCategory[]>([]);
  const [reports, setReports] = useState<DatasetReport[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [reviewStatus, setReviewStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, ClassificationDraft>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisMessage, setAnalysisMessage] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisOffset, setAnalysisOffset] = useState(0);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [mediaBusyId, setMediaBusyId] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [creatingReport, setCreatingReport] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createMessage, setCreateMessage] = useState<string | null>(null);
  const [newReport, setNewReport] = useState({
    text: '',
    source: 'Manual entry',
    location: '',
    department: '',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([
      getCategories(),
      getDatasetReports({ q: appliedQuery, category, status, reviewStatus }),
    ])
      .then(([availableCategories, page]) => {
        if (!active) return;
        setCategories(availableCategories);
        setReports(page.items);
        setTotal(page.total);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : t.datasetRequestError);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [appliedQuery, category, status, reviewStatus, t.datasetRequestError]);

  useEffect(() => {
    setAnalysisOffset(0);
    setAnalysisComplete(false);
    setAnalysisMessage(null);
    setAnalysisError(null);
  }, [appliedQuery, category, status, reviewStatus]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedQuery(query.trim());
  };

  const handleCreateReport = async (event: FormEvent) => {
    event.preventDefault();
    setCreatingReport(true);
    setCreateError(null);
    setCreateMessage(null);
    try {
      const result = await createDatasetReport({
        text: newReport.text.trim(),
        source: newReport.source.trim() || 'Manual entry',
        location: newReport.location.trim() || undefined,
        department: newReport.department.trim() || undefined,
      });
      setNewReport({ text: '', source: 'Manual entry', location: '', department: '' });
      setQuery('');
      setAppliedQuery('');
      setCategory('');
      setStatus('');
      setReviewStatus('');
      setCreateMessage(result.created ? t.datasetAddReportSuccess : t.datasetAddReportDuplicate);
    } catch (requestError) {
      setCreateError(requestError instanceof Error ? requestError.message : t.datasetAddReportError);
    } finally {
      setCreatingReport(false);
    }
  };

  const handleStatusChange = async (report: DatasetReport, nextStatus: DatasetReportStatus) => {
    setUpdatingId(report.id);
    setError(null);
    try {
      const updated = await updateDatasetReportStatus(report.id, nextStatus);
      setReports((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.datasetUpdateError);
    } finally {
      setUpdatingId(null);
    }
  };

  const getDraft = (report: DatasetReport): ClassificationDraft => drafts[report.id] || {
    category: report.category,
    requestedAction: report.requestedAction || '',
    department: report.department || '',
    location: report.location || '',
  };

  const updateDraft = (report: DatasetReport, updates: Partial<ClassificationDraft>) => {
    setDrafts((current) => {
      const existing = current[report.id] || {
        category: report.category,
        requestedAction: report.requestedAction || '',
        department: report.department || '',
        location: report.location || '',
      };
      return { ...current, [report.id]: { ...existing, ...updates } };
    });
  };

  const handleReview = async (report: DatasetReport) => {
    const draft = getDraft(report);
    setUpdatingId(report.id);
    setError(null);
    setReviewMessage(null);
    try {
      const updated = await reviewDatasetClassification(report.id, {
        category: draft.category,
        requested_action: draft.requestedAction.trim() || null,
        department: draft.department.trim() || null,
        location: draft.location.trim() || null,
      });
      setReports((current) => current.map((item) => item.id === updated.id ? updated : item));
      setDrafts((current) => {
        const { [report.id]: _savedDraft, ...remaining } = current;
        return remaining;
      });
      setReviewMessage(t.datasetReviewSaved);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.datasetReviewError);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAiAnalysis = async () => {
    setAnalyzing(true);
    setAnalysisError(null);
    setAnalysisMessage(null);
    try {
      const result = await analyzeImportedReports(50, analysisOffset, {
        q: appliedQuery,
        category,
        status,
        reviewStatus,
      });
      const page = await getDatasetReports({ q: appliedQuery, category, status, reviewStatus });
      setReports(page.items);
      setTotal(page.total);
      setAnalysisMessage(`${result.analyzed} ${t.datasetReportCount} · ${t.analyticsDone} (${result.model})`);
      if (analysisOffset + result.analyzed >= result.total) {
        setAnalysisComplete(true);
      } else {
        setAnalysisOffset(analysisOffset + result.analyzed);
      }
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : t.analyticsError;
      setAnalysisError(message.includes('GEMINI_API_KEY') ? t.analyticsNotConfigured : message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleMediaAnalysis = async (report: DatasetReport, file?: File) => {
    if (!file) return;
    if (file.size > 14 * 1024 * 1024) {
      setMediaError(t.analyticsMediaTooLarge);
      return;
    }
    setMediaBusyId(report.id);
    setMediaError(null);
    try {
      const updated = await analyzeReportMedia(report.id, file);
      setReports((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (requestError) {
      setMediaError(requestError instanceof Error ? requestError.message : t.analyticsMediaError);
    } finally {
      setMediaBusyId(null);
    }
  };

  const statusLabels: Record<DatasetReportStatus, string> = {
    received: t.datasetReceived,
    assigned: t.datasetAssigned,
    in_progress: t.datasetInProgress,
    resolved: t.datasetResolved,
  };
  const sentimentLabels = {
    negative: t.sentimentNegative,
    mixed: t.sentimentMixed,
    positive: t.sentimentPositive,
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

  return (
    <section className="flex flex-col gap-4 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#002046]">{t.datasetReportsTitle}</h1>
          <p className="text-xs text-gray-600">{t.datasetReportsSub}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded text-xs font-bold">
          <Database className="w-4 h-4" /> {t.datasetApiBadge}
        </span>
      </header>

      <form onSubmit={(event) => void handleCreateReport(event)} className="rounded-lg border border-gray-300 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-[#002046]">{t.datasetAddReportTitle}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 sm:col-span-2">
            {t.datasetAddReportText}
            <textarea
              required
              maxLength={20000}
              rows={3}
              value={newReport.text}
              onChange={(event) => setNewReport((current) => ({ ...current, text: event.target.value }))}
              placeholder={t.datasetAddReportTextPlaceholder}
              className="rounded border border-gray-300 px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            {t.datasetAddReportSource}
            <input
              maxLength={100}
              value={newReport.source}
              onChange={(event) => setNewReport((current) => ({ ...current, source: event.target.value }))}
              placeholder={t.datasetAddReportSourcePlaceholder}
              className="rounded border border-gray-300 px-3 py-2 text-sm font-normal"
            />
          </label>
          <input
            maxLength={500}
            value={newReport.location}
            onChange={(event) => setNewReport((current) => ({ ...current, location: event.target.value }))}
            placeholder={t.datasetAddReportLocationPlaceholder}
            aria-label={t.datasetLocation}
            className="self-end rounded border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            maxLength={300}
            value={newReport.department}
            onChange={(event) => setNewReport((current) => ({ ...current, department: event.target.value }))}
            placeholder={t.datasetAddReportDepartmentPlaceholder}
            aria-label={t.datasetDepartment}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={creatingReport || !newReport.text.trim()}
          className="mt-3 rounded bg-[#002046] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
        >
          {creatingReport ? t.datasetAddReportSaving : t.datasetAddReportSubmit}
        </button>
        {createMessage && <p role="status" className="mt-2 text-xs text-emerald-800">{createMessage}</p>}
        {createError && <p role="alert" className="mt-2 text-xs text-red-700">{createError}</p>}
      </form>

      <section className="rounded-lg border border-violet-200 bg-violet-50 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2 text-xs text-violet-950">
          <Brain className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">{t.analyticsTitle}</p>
            <p>{t.analyticsConsent}</p>
            <p className="text-violet-800">{t.analyticsMethod}</p>
          </div>
        </div>
        <button
          type="button"
          disabled={loading || analyzing || total === 0 || analysisComplete}
          onClick={() => void handleAiAnalysis()}
          className="bg-violet-800 text-white px-3 py-2 rounded text-xs font-bold disabled:opacity-50"
        >
          {analyzing ? t.analyticsLoading : analysisComplete ? t.analyticsComplete : `${t.analyticsRun} (${analysisOffset + 1}–${Math.min(analysisOffset + 50, total)})`}
        </button>
      </section>
      {analysisMessage && <p role="status" className="text-xs text-emerald-800">{analysisMessage}</p>}
      {analysisError && <p role="alert" className="text-sm text-red-700">{analysisError}</p>}

      <form onSubmit={handleSearch} className="bg-white p-3 rounded-lg border border-gray-300 flex flex-wrap gap-2">
        <label className="relative flex-1 min-w-[220px]">
          <span className="sr-only">{t.datasetSearchLabel}</span>
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.datasetSearchPlaceholder}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-[#002046] focus:outline-none"
          />
        </label>
        <select aria-label={t.datasetCategoryFilter} value={category} onChange={(event) => setCategory(event.target.value)} className="border border-gray-300 rounded px-2.5 py-2 text-xs">
          <option value="">{t.datasetAllCategories}</option>
          {categories.map((item) => <option key={item.key} value={item.key}>{categoryLabels[item.key] || item.label}</option>)}
        </select>
        <select aria-label={t.datasetStatusFilter} value={status} onChange={(event) => setStatus(event.target.value)} className="border border-gray-300 rounded px-2.5 py-2 text-xs">
          <option value="">{t.datasetAllStatuses}</option>
          {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <select aria-label={t.datasetReviewFilter} value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value)} className="border border-gray-300 rounded px-2.5 py-2 text-xs">
          <option value="">{t.datasetAllReviewStates}</option>
          <option value="unreviewed">{t.datasetNeedsReview}</option>
          <option value="reviewed">{t.datasetReviewed}</option>
        </select>
        <button type="submit" className="bg-[#002046] text-white px-3 py-2 rounded text-xs font-bold">{t.datasetSearch}</button>
        <button type="button" onClick={() => { setQuery(''); setAppliedQuery(''); setCategory(''); setStatus(''); setReviewStatus(''); }} className="inline-flex items-center gap-1.5 border border-gray-300 px-3 py-2 rounded text-xs font-semibold text-gray-700">
          <RefreshCw className="w-3.5 h-3.5" /> {t.datasetReset}
        </button>
      </form>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error} {t.datasetApiErrorHint}</span>
        </div>
      )}
      {reviewMessage && (
        <div role="status" className="flex items-center gap-2 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{reviewMessage}</span>
        </div>
      )}
      {mediaError && (
        <div role="alert" className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          {mediaError}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-gray-600">
        <span>{loading ? t.datasetLoading : `${total} ${t.datasetReportCount}`}</span>
        <span>{t.datasetReviewNotice}</span>
      </div>

      <div className="flex flex-col gap-3">
        {!loading && reports.length === 0 && !error && (
          <div className="bg-white border border-gray-300 rounded-lg p-8 text-center text-sm text-gray-600">
            {t.datasetNoReports}
          </div>
        )}
        {reports.map((report) => (
          <article key={report.id} className="bg-white border border-gray-300 rounded-lg p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-blue-50 border border-blue-200 text-[#002046] rounded px-2 py-1 text-xs font-bold">{categoryLabels[report.category] || report.categoryLabel}</span>
                <span className={`rounded px-2 py-1 text-[11px] font-bold ${report.reviewStatus === 'reviewed' ? 'bg-emerald-50 text-emerald-800' : report.reviewStatus === 'pending' ? 'bg-amber-100 text-amber-900' : 'bg-gray-100 text-gray-700'}`}>
                  {report.reviewStatus === 'reviewed' ? t.datasetReviewed : report.reviewStatus === 'pending' ? t.datasetNeedsReview : t.datasetSuggested}
                </span>
                <span className="text-[11px] text-gray-600">{t.datasetConfidence}: {Math.round(report.classificationConfidence * 100)}%</span>
                <span className="text-xs text-gray-500">{report.source}{report.author ? ` · ${report.author}` : ''}</span>
                <span className={`rounded px-2 py-1 text-[11px] font-bold ${report.sentiment === 'negative' ? 'bg-red-50 text-red-800' : report.sentiment === 'positive' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                  {sentimentLabels[report.sentiment]} · {report.sentimentMethod === 'gemini' ? t.analyticsSentimentModel : t.datasetSentimentMethod}
                </span>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                {t.datasetStatus}
                <select
                  aria-label={`${t.datasetStatus}: ${report.sourceId || report.id}`}
                  value={report.status}
                  disabled={updatingId === report.id}
                  onChange={(event) => {
                    const nextStatus = REPORT_STATUSES.find((value) => value === event.target.value);
                    if (nextStatus) void handleStatusChange(report, nextStatus);
                  }}
                  className="border border-gray-300 rounded px-2 py-1.5 disabled:opacity-50"
                >
                  {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
            </div>
            <p className="text-sm text-gray-900 whitespace-pre-wrap break-words">{report.text}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
              {report.location && <span>{t.datasetLocation}: {report.location}</span>}
              {report.department && <span>{t.datasetDepartment}: {report.department}</span>}
              {report.createdAt && <span>{t.datasetReported}: {report.createdAt}</span>}
              {!!report.matchedTerms.length && <span>{t.datasetMatched}: {report.matchedTerms.join(', ')}</span>}
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-2 text-xs">
              {report.sentimentMethod === 'gemini' && (
                <>
                  <span className="font-semibold text-violet-800">{t.analyticsSentiment}: {Math.round((report.sentimentScore || 0) * 100) / 100}</span>
                  <span>{t.analyticsPriority}: {report.priorityScore ?? '—'}/100</span>
                  <span>{t.analyticsSeverity}: {Math.round((report.severityScore || 0) * 100)}%</span>
                  <span>{t.analyticsUrgency}: {Math.round((report.urgencyScore || 0) * 100)}%</span>
                  {report.sentimentReason && <span className="text-gray-600">{report.sentimentReason}</span>}
                  {report.duplicateGroup && <span className="font-bold text-amber-800">{t.analyticsDuplicates}: {report.duplicateReason}</span>}
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 cursor-pointer rounded border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50">
                <ImagePlus className="w-3.5 h-3.5" />
                {mediaBusyId === report.id ? t.analyticsLoading : t.analyticsMedia}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                  disabled={mediaBusyId !== null}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    void handleMediaAnalysis(report, file);
                    event.currentTarget.value = '';
                  }}
                  className="sr-only"
                  aria-label={`${t.analyticsMedia}: ${report.sourceId || report.id}`}
                />
              </label>
              <span className="text-[11px] text-gray-500">{t.analyticsMediaConsent}</span>
              {report.mediaAnalysis && (
                <details className="basis-full rounded bg-gray-50 p-2 text-xs text-gray-700">
                  <summary className="cursor-pointer font-bold text-[#002046]">{t.analyticsMediaResult}</summary>
                  <p className="mt-1">{report.mediaAnalysis.description}</p>
                  <p className="mt-1">{report.mediaAnalysis.supportsCivicIssue ? t.analyticsMediaSupports : t.analyticsMediaNotConfirmed}</p>
                  <ul className="list-disc pl-5">{report.mediaAnalysis.observations.map((item, index) => <li key={index}>{item}</li>)}</ul>
                </details>
              )}
            </div>
            <details className="border-t border-gray-200 pt-2">
              <summary className="cursor-pointer text-xs font-bold text-[#002046]">{t.datasetClassification}</summary>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  {t.datasetAllCategories}
                  <select
                    value={getDraft(report).category}
                    onChange={(event) => updateDraft(report, { category: event.target.value })}
                    className="border border-gray-300 rounded px-2 py-2 font-normal"
                  >
                    {categories.map((item) => <option key={item.key} value={item.key}>{categoryLabels[item.key] || item.label}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  {t.datasetRequestedAction}
                  <input
                    value={getDraft(report).requestedAction}
                    onChange={(event) => updateDraft(report, { requestedAction: event.target.value })}
                    placeholder={t.datasetActionPlaceholder}
                    className="border border-gray-300 rounded px-2 py-2 font-normal"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  {t.datasetDepartment}
                  <input
                    value={getDraft(report).department}
                    onChange={(event) => updateDraft(report, { department: event.target.value })}
                    placeholder={t.datasetDepartmentPlaceholder}
                    className="border border-gray-300 rounded px-2 py-2 font-normal"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  {t.datasetLocation}
                  <input
                    value={getDraft(report).location}
                    onChange={(event) => updateDraft(report, { location: event.target.value })}
                    placeholder={t.datasetLocationPlaceholder}
                    className="border border-gray-300 rounded px-2 py-2 font-normal"
                  />
                </label>
              </div>
              <button
                type="button"
                disabled={updatingId === report.id}
                onClick={() => void handleReview(report)}
                className="mt-3 inline-flex items-center gap-1.5 rounded bg-[#002046] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.datasetSaveReview}
              </button>
            </details>
          </article>
        ))}
      </div>
    </section>
  );
};
