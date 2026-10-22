import React, { useEffect, useState } from 'react';
import { Issue, Language } from '../types';
import { translations } from '../translations';
import { mockWardStats } from '../data/mockData';
import { AnalyticsSummary, getAnalyticsSummary } from '../api';
import {
  TrendingUp,
  AlertTriangle,
  RotateCcw,
  BarChart3,
  Calendar,
  Building,
  MapPin,
  ArrowRight
} from 'lucide-react';

interface TrendsAndAlertsProps {
  issues: Issue[];
  lang: Language;
  onOpenIssue: (issue: Issue) => void;
}

export const TrendsAndAlerts: React.FC<TrendsAndAlertsProps> = ({
  issues,
  lang,
  onOpenIssue,
}) => {
  const t = translations[lang];
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAnalyticsSummary()
      .then((result) => { if (active) setAnalytics(result); })
      .catch((error: unknown) => {
        if (active) setAnalyticsError(error instanceof Error ? error.message : t.analyticsSummaryError);
      });
    return () => { active = false; };
  }, [t.analyticsSummaryError]);

  // Recurring issues from dataset
  const recurringIssues = issues.filter((i) => i.isRecurring);

  // Weekly sentiment data (7 weeks)
  const weeklySentiment = [
    { week: 'W1 (Sep 01)', negative: 38, mixed: 42, positive: 20 },
    { week: 'W2 (Sep 08)', negative: 44, mixed: 36, positive: 20 },
    { week: 'W3 (Sep 15)', negative: 52, mixed: 31, positive: 17 },
    { week: 'W4 (Sep 22)', negative: 61, mixed: 25, positive: 14 },
    { week: 'W5 (Sep 29)', negative: 56, mixed: 28, positive: 16 },
    { week: 'W6 (Oct 06)', negative: 48, mixed: 32, positive: 20 },
    { week: 'W7 (Oct 13)', negative: 42, mixed: 34, positive: 24 },
  ];

  // SVG Chart Dimensions
  const svgWidth = 650;
  const svgHeight = 220;
  const padding = 40;

  // Calculate coordinates for lines
  const getX = (idx: number) => padding + (idx * (svgWidth - 2 * padding)) / (weeklySentiment.length - 1);
  const getY = (val: number) => svgHeight - padding - (val / 100) * (svgHeight - 2 * padding);

  const makePath = (key: 'negative' | 'mixed' | 'positive') => {
    return weeklySentiment
      .map((item, idx) => {
        const x = getX(idx);
        const y = getY(item[key]);
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  };

  return (
    <div className="flex flex-col gap-5 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#002046]">
            {t.trendsTitle}
          </h1>
          <p className="text-xs text-gray-600">
            {t.trendsSub}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded font-bold">
            {recurringIssues.length} {lang === 'hi' ? 'पुनरावृत्त समस्याएं चिह्नित' : 'Recidivist Faults Identified'}
          </span>
        </div>
      </div>

      <section className="rounded-lg border border-violet-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-200 pb-3">
          <div>
            <h2 className="text-sm font-bold text-[#002046]">{t.analyticsTitle}</h2>
            <p className="text-xs text-gray-600">{t.analyticsMethod}</p>
          </div>
          {analytics && (
            <div className="flex gap-2 text-xs">
              <span className="rounded bg-gray-100 px-2 py-1">{t.analyticsReports}: {analytics.totalReports}</span>
              <span className="rounded bg-violet-100 px-2 py-1">{t.analyticsAnalyzed}: {analytics.analyzedReports}</span>
              <span className="rounded bg-red-50 px-2 py-1">{t.sentimentNegative}: {analytics.sentiment.negative || 0}</span>
              <span className="rounded bg-amber-50 px-2 py-1">{t.sentimentMixed}: {analytics.sentiment.mixed || 0}</span>
              <span className="rounded bg-emerald-50 px-2 py-1">{t.sentimentPositive}: {analytics.sentiment.positive || 0}</span>
            </div>
          )}
        </div>
        {analyticsError ? (
          <p role="alert" className="py-4 text-sm text-red-700">{analyticsError}</p>
        ) : !analytics ? (
          <p className="py-4 text-sm text-gray-500">{t.datasetLoading}</p>
        ) : analytics.totalReports === 0 ? (
          <p className="py-4 text-sm text-gray-600">{t.analyticsNoData}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 pt-3 lg:grid-cols-3">
            <div>
              <h3 className="mb-2 text-xs font-bold text-gray-800">{t.analyticsTrends}</h3>
              <div className="flex flex-col gap-2">
                {analytics.trends.length === 0 && <p className="text-xs text-gray-500">{t.analyticsNoValidDates}</p>}
                {analytics.trends.map((trend) => (
                  <div key={trend.category} className="text-xs">
                    <div className="flex justify-between gap-2">
                      <span>{trend.label}</span>
                      <span className={trend.anomaly ? 'font-bold text-red-700' : 'text-gray-600'}>
                        {trend.last7Days} / {trend.previous7Days} {trend.anomaly ? `· ${t.analyticsAnomaly}` : ''}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 rounded bg-gray-100">
                      <div className={`h-1.5 rounded ${trend.anomaly ? 'bg-red-600' : 'bg-violet-600'}`} style={{ width: `${Math.min(100, trend.last7Days * 10)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-bold text-gray-800">{t.analyticsDuplicates}</h3>
              {analytics.duplicateGroups.length === 0 ? <p className="text-xs text-gray-500">{t.analyticsNoDuplicateGroups}</p> : (
                <ul className="flex flex-col gap-2">
                  {analytics.duplicateGroups.slice(0, 5).map((group) => (
                    <li key={group.id} className="rounded bg-amber-50 p-2 text-xs">
                      <strong>{group.count} {t.analyticsReportCount}</strong> · {group.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="mb-2 text-xs font-bold text-gray-800">{t.analyticsPriority}</h3>
              {analytics.highestPriority.length === 0 ? <p className="text-xs text-gray-500">{t.analyticsPriorityInstruction}</p> : (
                <ul className="flex flex-col gap-2">
                  {analytics.highestPriority.slice(0, 5).map((item) => (
                    <li key={item.id} className="rounded bg-red-50 p-2 text-xs">
                      <strong>{item.priorityScore}/100</strong> · {item.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Top: Weekly Sentiment Line Chart */}
      <div className="bg-white rounded-lg border border-gray-300 p-4 shadow-xs flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#002046]" />
            <div>
              <h2 className="text-sm font-bold text-[#002046] uppercase tracking-wider">
                {t.sentimentTrends}
              </h2>
              <p className="text-xs text-gray-600">
                {t.analyticsWeeklyPrototype}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-600 inline-block"></span>
              <span className="text-red-700">Negative / Distress</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
              <span className="text-amber-800">Mixed / Moderate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block"></span>
              <span className="text-emerald-700">Positive / Satisfied</span>
            </div>
          </div>
        </div>

        {/* SVG Line Chart */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[620px] h-[230px] relative">
            <svg className="w-full h-full" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
              {/* Horizontal Grid lines */}
              {[0, 25, 50, 75, 100].map((level) => {
                const y = getY(level);
                return (
                  <g key={level}>
                    <line
                      x1={padding}
                      y1={y}
                      x2={svgWidth - padding}
                      y2={y}
                      stroke="#E5E7EB"
                      strokeWidth={1}
                      strokeDasharray="3,3"
                    />
                    <text
                      x={padding - 8}
                      y={y + 3}
                      textAnchor="end"
                      fill="#9CA3AF"
                      fontSize="9.5px"
                      fontFamily="monospace"
                    >
                      {level}%
                    </text>
                  </g>
                );
              })}

              {/* Negative Trend Line (Red) */}
              <path
                d={makePath('negative')}
                fill="none"
                stroke="#DC2626"
                strokeWidth={2.5}
              />

              {/* Mixed Trend Line (Amber) */}
              <path
                d={makePath('mixed')}
                fill="none"
                stroke="#D97706"
                strokeWidth={2.5}
              />

              {/* Positive Trend Line (Green) */}
              <path
                d={makePath('positive')}
                fill="none"
                stroke="#16A34A"
                strokeWidth={2.5}
              />

              {/* Data points & Labels */}
              {weeklySentiment.map((item, idx) => {
                const x = getX(idx);
                const yNeg = getY(item.negative);
                const yMix = getY(item.mixed);
                const yPos = getY(item.positive);

                return (
                  <g key={idx}>
                    {/* X axis week label */}
                    <text
                      x={x}
                      y={svgHeight - 12}
                      textAnchor="middle"
                      fill="#4B5563"
                      fontSize="9.5px"
                      fontWeight="bold"
                    >
                      {item.week}
                    </text>

                    {/* Circles */}
                    <circle cx={x} cy={yNeg} r={4} fill="#DC2626" stroke="#FFFFFF" strokeWidth={1.5} />
                    <circle cx={x} cy={yMix} r={4} fill="#D97706" stroke="#FFFFFF" strokeWidth={1.5} />
                    <circle cx={x} cy={yPos} r={4} fill="#16A34A" stroke="#FFFFFF" strokeWidth={1.5} />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="bg-[#F0F2F5] p-2.5 rounded text-xs text-gray-700 flex flex-wrap justify-between items-center">
          <span className="font-bold text-[#002046]">
            {lang === 'hi'
              ? 'उदाहरणात्मक चार्ट: यह रुझान आयातित रिपोर्ट से गणना नहीं किया गया है।'
              : 'Illustrative chart: this trend is not calculated from imported reports.'}
          </span>
          <span className="text-[11px] text-gray-500">Illustrative only · not connected to backend</span>
        </div>
      </div>

      {/* Bottom Grid: 2 Columns (Recurring Issues & Reports by Ward) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Column: Recurring Issues That Came Back Post-Resolution (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-gray-300 p-4 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between pb-2 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-red-600" />
              <div>
                <h3 className="text-sm font-bold text-[#002046] uppercase tracking-wider">
                  {t.recurringTitle}
                </h3>
                <p className="text-xs text-gray-600">
                  {t.recurringSub}
                </p>
              </div>
            </div>
            <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded border border-red-200">
              Recidivism Alert
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {recurringIssues.map((issue) => (
              <div
                key={issue.id}
                onClick={() => onOpenIssue(issue)}
                className="p-3 rounded-lg border border-red-200 bg-red-50/40 hover:bg-red-50/70 transition-colors cursor-pointer flex flex-col gap-1.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-gray-700">{issue.refNumber}</span>
                    <span className="bg-red-600 text-white font-bold text-[10px] px-1.5 py-0.2 rounded">
                      {issue.recurringCount || 3} {t.reopenedCount}
                    </span>
                  </div>
                  <span className="font-bold text-red-700 text-xs">
                    Priority: {issue.priorityScore}/100
                  </span>
                </div>

                <div className="font-bold text-gray-900 text-xs">
                  {issue.title}
                </div>

                <div className="text-gray-600 text-[11px] flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>वार्ड: <strong>{issue.ward}</strong></span>
                  <span>विभाग: <strong>{issue.department}</strong></span>
                  <span>मूल समाधान: <strong>14 दिन पूर्व (अस्थायी मरम्मत)</strong></span>
                </div>

                <div className="mt-1 pt-1 border-t border-red-200 flex justify-between items-center text-[10.5px]">
                  <span className="text-red-700 font-semibold">
                    मूल कारण: घटिया सामग्री अथवा जल निकासी की बुनियादी खामी
                  </span>
                  <span className="text-[#002046] font-bold hover:underline flex items-center gap-1">
                    डोज़ियर खोलें <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Reports by Ward Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-gray-300 p-4 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between pb-2 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#002046]" />
              <h3 className="text-sm font-bold text-[#002046] uppercase tracking-wider">
                {t.wardDistribution}
              </h3>
            </div>
            <span className="text-xs text-gray-500 font-medium">Ranked Load</span>
          </div>

          <div className="flex flex-col gap-2.5 max-h-[460px] overflow-y-auto pr-1 text-xs">
            {mockWardStats.map((ward) => {
              const maxVol = 260;
              const widthPct = (ward.reportVolume / maxVol) * 100;

              const barColor =
                ward.sentiment === 'negative'
                  ? 'bg-red-600'
                  : ward.sentiment === 'mixed'
                  ? 'bg-amber-500'
                  : 'bg-emerald-600';

              return (
                <div key={ward.wardNumber} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-gray-900">
                      Ward {ward.wardNumber} ({ward.wardName.split('&')[0]})
                    </span>
                    <span className="font-bold text-gray-800">
                      {ward.reportVolume}
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${widthPct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-[#F0F2F5] p-2 rounded text-[11px] text-gray-600 flex justify-between">
            <span>शीर्ष शिकायत घनत्व: <strong>वार्ड 12 (राजेंद्र नगर)</strong></span>
            <span className="font-bold text-red-700">248 मामले</span>
          </div>
        </div>

      </div>

    </div>
  );
};
