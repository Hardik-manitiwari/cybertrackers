import React, { useState, useMemo } from 'react';
import { Issue, IssueStatus, Language } from '../types';
import { translations } from '../translations';
import {
  Search,
  Filter,
  AlertTriangle,
  Clock,
  ArrowUpDown,
  Building,
  RotateCcw,
  CheckCircle2,
  FolderOpen,
  ChevronRight
} from 'lucide-react';

interface IssueQueueProps {
  issues: Issue[];
  lang: Language;
  onOpenIssue: (issue: Issue) => void;
}

export const IssueQueue: React.FC<IssueQueueProps> = ({
  issues,
  lang,
  onOpenIssue,
}) => {
  const t = translations[lang];

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [overdueOnly, setOverdueOnly] = useState(false);

  // Sorting State
  const [sortBy, setSortBy] = useState<'priority' | 'sla' | 'created'>('priority');
  const [sortAsc, setSortAsc] = useState(false);

  // Filter Logic
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      // Search
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesRef = issue.refNumber.toLowerCase().includes(query);
        const matchesTitle = issue.title.toLowerCase().includes(query);
        const matchesLocality = issue.locality.toLowerCase().includes(query);
        const matchesWard = issue.ward.toLowerCase().includes(query);
        const matchesCitizen = issue.posts.some((p) => p.author.toLowerCase().includes(query));
        if (!matchesRef && !matchesTitle && !matchesLocality && !matchesWard && !matchesCitizen) {
          return false;
        }
      }

      // Department
      if (selectedDept !== 'all' && issue.departmentKey !== selectedDept) {
        return false;
      }

      // Status
      if (selectedStatus !== 'all' && issue.status !== selectedStatus) {
        return false;
      }

      // Priority
      if (selectedPriority !== 'all') {
        if (selectedPriority === 'Critical' && issue.priorityScore < 90) return false;
        if (selectedPriority === 'High' && (issue.priorityScore < 70 || issue.priorityScore >= 90)) return false;
        if (selectedPriority === 'Medium' && (issue.priorityScore < 50 || issue.priorityScore >= 70)) return false;
        if (selectedPriority === 'Low' && issue.priorityScore >= 50) return false;
      }

      // Overdue Only
      if (overdueOnly && issue.slaStatus !== 'overdue') {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'priority') {
        return sortAsc ? a.priorityScore - b.priorityScore : b.priorityScore - a.priorityScore;
      }
      if (sortBy === 'sla') {
        const aVal = a.slaStatus === 'overdue' ? 1000 : 0;
        const bVal = b.slaStatus === 'overdue' ? 1000 : 0;
        return sortAsc ? aVal - bVal : bVal - aVal;
      }
      return sortAsc
        ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [issues, searchTerm, selectedDept, selectedStatus, selectedPriority, overdueOnly, sortBy, sortAsc]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedDept('all');
    setSelectedStatus('all');
    setSelectedPriority('all');
    setOverdueOnly(false);
  };

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      
      {/* Header & Description */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#002046]">
            {t.queueTitle}
          </h1>
          <p className="text-xs text-gray-600">
            {t.queueSub} ({filteredIssues.length} / {issues.length} {lang === 'hi' ? 'मामले' : 'complaints'})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-700 bg-white border border-gray-300 px-2.5 py-1 rounded">
            {issues.filter(i => i.slaStatus === 'overdue').length} {lang === 'hi' ? 'कुल अतिदेय' : 'Total Overdue'}
          </span>
          <span className="text-xs font-semibold text-gray-700 bg-white border border-gray-300 px-2.5 py-1 rounded">
            {issues.filter(i => i.status === 'in_progress').length} {lang === 'hi' ? 'प्रक्रियाधीन' : 'In Progress'}
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-3.5 rounded-lg border border-gray-300 shadow-xs flex flex-col gap-3">
        
        {/* Search Input Row */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-[#002046] focus:outline-none bg-gray-50 text-gray-900"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-2 text-gray-400 hover:text-black font-bold text-sm"
            >
              ×
            </button>
          )}
        </div>

        {/* Filter Dropdowns & Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Department Filter */}
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-800 font-medium focus:ring-2 focus:ring-[#002046]"
            >
              <option value="all">{t.allDepartments}</option>
              <option value="pwd">PWD / RCD Roads & Drainage</option>
              <option value="phed">PHED Drinking Water</option>
              <option value="swm">PMC Solid Waste Management</option>
              <option value="electricity">BSEB / Streetlights</option>
              <option value="enforcement">Anti-Encroachment & Planning</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-800 font-medium focus:ring-2 focus:ring-[#002046]"
            >
              <option value="all">{t.allStatuses}</option>
              <option value="received">{t.statusReceived}</option>
              <option value="assigned">{t.statusAssigned}</option>
              <option value="in_progress">{t.statusInProgress}</option>
              <option value="resolved">{t.statusResolved}</option>
            </select>

            {/* Priority Filter */}
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-800 font-medium focus:ring-2 focus:ring-[#002046]"
            >
              <option value="all">{t.allPriorities}</option>
              <option value="Critical">Critical (&gt;90)</option>
              <option value="High">High (70-89)</option>
              <option value="Medium">Medium (50-69)</option>
              <option value="Low">Low (&lt;50)</option>
            </select>

            {/* Overdue Only Toggle (Segmented / Pill Checkbox) */}
            <label className={`flex items-center gap-1.5 px-2.5 py-1 rounded border cursor-pointer font-bold select-none transition-colors ${
              overdueOnly
                ? 'bg-red-700 text-white border-red-800 shadow-xs'
                : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
            }`}>
              <input
                type="checkbox"
                checked={overdueOnly}
                onChange={(e) => setOverdueOnly(e.target.checked)}
                className="sr-only"
              />
              <AlertTriangle className={`w-3.5 h-3.5 ${overdueOnly ? 'text-white' : 'text-red-600'}`} />
              <span>{t.overdueOnly}</span>
            </label>

          </div>

          {/* Reset Filters Button */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs text-gray-600 hover:text-black flex items-center gap-1 font-semibold underline"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t.resetFilters}</span>
          </button>
        </div>
      </div>

      {/* Filterable Data Table */}
      <div className="bg-white rounded-lg border border-gray-300 shadow-xs overflow-hidden">
        {filteredIssues.length === 0 ? (
          /* Empty State */
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-3">
              <FolderOpen className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 mb-1">
              {t.emptyQueueTitle}
            </h3>
            <p className="text-xs text-gray-500 max-w-md mb-4">
              {t.emptyQueueSub}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 py-1.5 bg-[#002046] text-white text-xs font-bold rounded hover:bg-[#1B365D]"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#002046] text-white uppercase text-[10.5px] tracking-wider border-b border-gray-300">
                  <th
                    className="p-3 cursor-pointer hover:bg-[#1B365D]"
                    onClick={() => {
                      setSortBy('priority');
                      setSortAsc(!sortAsc);
                    }}
                  >
                    <div className="flex items-center gap-1">
                      <span>{t.colPriority}</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-300" />
                    </div>
                  </th>
                  <th className="p-3">{t.colIssue}</th>
                  <th className="p-3">{t.colDepartment}</th>
                  <th
                    className="p-3 cursor-pointer hover:bg-[#1B365D]"
                    onClick={() => {
                      setSortBy('sla');
                      setSortAsc(!sortAsc);
                    }}
                  >
                    <div className="flex items-center gap-1">
                      <span>{t.colSla}</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-300" />
                    </div>
                  </th>
                  <th className="p-3">{t.colEscalation}</th>
                  <th className="p-3">{t.colStatus}</th>
                  <th className="p-3 text-right">{t.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredIssues.map((issue) => {
                  const isOverdue = issue.slaStatus === 'overdue';
                  const isDueSoon = issue.slaStatus === 'due_soon';

                  const priorityDotColor =
                    issue.priorityScore >= 90
                      ? 'bg-red-600'
                      : issue.priorityScore >= 70
                      ? 'bg-amber-500'
                      : 'bg-blue-600';

                  const slaBadge = isOverdue ? (
                    <span className="bg-red-100 text-red-800 border border-red-300 px-2 py-0.5 rounded font-bold text-[10.5px] inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />
                      <span>{t.overdueBy} {issue.slaOverdueHours || 18} {t.hours}</span>
                    </span>
                  ) : isDueSoon ? (
                    <span className="bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded font-bold text-[10.5px] inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-700 shrink-0" />
                      <span>Due in {issue.slaDueHours || 6} {t.hours}</span>
                    </span>
                  ) : issue.status === 'resolved' ? (
                    <span className="bg-green-100 text-green-800 border border-green-300 px-2 py-0.5 rounded font-bold text-[10.5px] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-green-700 shrink-0" />
                      <span>Resolved</span>
                    </span>
                  ) : (
                    <span className="bg-gray-100 text-gray-700 border border-gray-300 px-2 py-0.5 rounded font-medium text-[10.5px]">
                      Due 21 Oct
                    </span>
                  );

                  const statusBadge =
                    issue.status === 'resolved' ? (
                      <span className="bg-green-100 text-green-800 border border-green-300 px-2 py-0.5 rounded font-bold text-[10px]">
                        {t.statusResolved}
                      </span>
                    ) : issue.status === 'in_progress' ? (
                      <span className="bg-blue-100 text-blue-800 border border-blue-300 px-2 py-0.5 rounded font-bold text-[10px]">
                        {t.statusInProgress}
                      </span>
                    ) : issue.status === 'assigned' ? (
                      <span className="bg-purple-100 text-purple-800 border border-purple-300 px-2 py-0.5 rounded font-bold text-[10px]">
                        {t.statusAssigned}
                      </span>
                    ) : (
                      <span className="bg-gray-100 text-gray-800 border border-gray-300 px-2 py-0.5 rounded font-bold text-[10px]">
                        {t.statusReceived}
                      </span>
                    );

                  return (
                    <tr
                      key={issue.id}
                      onClick={() => onOpenIssue(issue)}
                      className={`hover:bg-blue-50/50 cursor-pointer transition-colors ${
                        isOverdue ? 'bg-red-50/30' : ''
                      }`}
                    >
                      {/* Priority Column: Coloured dot, label and score */}
                      <td className="p-3 align-top whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${priorityDotColor} shrink-0`}></span>
                          <span className="font-bold text-gray-900">{issue.priorityLevel}</span>
                          <span className="font-mono text-gray-500 font-semibold text-[11px]">
                            ({issue.priorityScore})
                          </span>
                        </div>
                      </td>

                      {/* Issue Column: Bold title, then "9 posts · 2 replies · 3 photos" */}
                      <td className="p-3 align-top max-w-md">
                        <div className="font-mono text-[10.5px] text-gray-500 font-bold mb-0.5">
                          {issue.refNumber} · {issue.ward}
                        </div>
                        <div className="font-bold text-gray-900 text-xs hover:text-blue-900">
                          {issue.title}
                        </div>
                        <div className="text-[11px] text-gray-500 mt-1 flex items-center gap-1.5 font-medium">
                          <span>
                            {issue.citizenPostsCount} {lang === 'hi' ? 'पोस्ट' : 'posts'}
                          </span>
                          <span>·</span>
                          <span>
                            {issue.repliesCount} {lang === 'hi' ? 'उत्तर' : 'replies'}
                          </span>
                          <span>·</span>
                          <span>
                            {issue.photosCount} {lang === 'hi' ? 'फोटो' : 'photos'}
                          </span>
                          {issue.duplicatesMerged > 1 && (
                            <>
                              <span>·</span>
                              <span className="text-[#002046] font-bold">
                                {issue.duplicatesMerged} {lang === 'hi' ? 'मर्ज' : 'merged'}
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Department Column */}
                      <td className="p-3 align-top">
                        <div className="font-semibold text-gray-900 text-xs">
                          {issue.department}
                        </div>
                        <div className="text-[10.5px] text-gray-500 mt-0.5">
                          {issue.assignedOfficer?.name || (lang === 'hi' ? 'अनावंटित' : 'Unassigned')}
                        </div>
                      </td>

                      {/* SLA Column */}
                      <td className="p-3 align-top whitespace-nowrap">
                        {slaBadge}
                      </td>

                      {/* Escalation Column */}
                      <td className="p-3 align-top whitespace-nowrap">
                        <span className="bg-gray-100 text-gray-800 font-bold px-2 py-0.5 rounded text-[10.5px] border border-gray-300">
                          {issue.escalation}
                        </span>
                      </td>

                      {/* Status Column */}
                      <td className="p-3 align-top whitespace-nowrap">
                        {statusBadge}
                      </td>

                      {/* Open Action Button */}
                      <td className="p-3 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenIssue(issue);
                          }}
                          className="px-3 py-1 bg-[#002046] text-white font-bold rounded text-xs hover:bg-[#1B365D] transition-colors shadow-2xs"
                        >
                          {t.openIssueBtn}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
