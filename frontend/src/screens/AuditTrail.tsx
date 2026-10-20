import React, { useState, useMemo } from 'react';
import { AuditEntry, Language } from '../types';
import { translations } from '../translations';
import {
  FileCheck2,
  Search,
  Filter,
  ShieldCheck,
  Download,
  Clock,
  User,
  Building
} from 'lucide-react';

interface AuditTrailProps {
  auditEntries: AuditEntry[];
  lang: Language;
}

export const AuditTrail: React.FC<AuditTrailProps> = ({ auditEntries, lang }) => {
  const t = translations[lang];

  const [selectedActionType, setSelectedActionType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEntries = useMemo(() => {
    return auditEntries.filter((entry) => {
      if (selectedActionType !== 'all' && entry.actionType !== selectedActionType) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesRef = entry.issueRef.toLowerCase().includes(q);
        const matchesTitle = entry.issueTitle.toLowerCase().includes(q);
        const matchesOfficer = entry.officer.toLowerCase().includes(q);
        const matchesDetail = entry.detail.toLowerCase().includes(q);
        if (!matchesRef && !matchesTitle && !matchesOfficer && !matchesDetail) {
          return false;
        }
      }
      return true;
    });
  }, [auditEntries, selectedActionType, searchQuery]);

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#002046]">
            {t.auditTitle}
          </h1>
          <p className="text-xs text-gray-600">
            {t.auditSub}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>STQC Validated Cryptographic Hash Log</span>
          </span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-3.5 rounded-lg border border-gray-300 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by reference, officer, or detail..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-[#002046] focus:outline-none bg-gray-50 text-gray-900"
          />
        </div>

        {/* Filter by Action Type */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-gray-700 font-semibold">{t.filterActionType}:</span>
          <select
            value={selectedActionType}
            onChange={(e) => setSelectedActionType(e.target.value)}
            className="bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-800 font-medium focus:ring-2 focus:ring-[#002046]"
          >
            <option value="all">{t.allActionTypes}</option>
            <option value="Status Update">Status Update</option>
            <option value="Officer Assigned">Officer Assigned</option>
            <option value="Directive Issued">Directive Issued</option>
            <option value="Letter Drafted">Letter Drafted</option>
            <option value="SLA Escalation">SLA Escalation</option>
            <option value="Inspection Scheduled">Inspection Scheduled</option>
          </select>
        </div>

      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-lg border border-gray-300 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#002046] text-white uppercase text-[10.5px] tracking-wider border-b border-gray-300">
                <th className="p-3 whitespace-nowrap">{t.colTime}</th>
                <th className="p-3">{t.colAuditIssue}</th>
                <th className="p-3">{t.colActionType}</th>
                <th className="p-3">{t.colDetail}</th>
                <th className="p-3">{t.colAuditOfficer}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredEntries.map((entry) => {
                const badgeColor =
                  entry.actionType === 'Directive Issued'
                    ? 'bg-red-700 text-white'
                    : entry.actionType === 'SLA Escalation'
                    ? 'bg-red-100 text-red-800 border-red-300'
                    : entry.actionType === 'Officer Assigned'
                    ? 'bg-blue-100 text-[#002046] border-blue-300'
                    : entry.actionType === 'Letter Drafted'
                    ? 'bg-purple-100 text-purple-800 border-purple-300'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-300';

                return (
                  <tr key={entry.id} className="hover:bg-blue-50/30 transition-colors">
                    {/* Timestamp */}
                    <td className="p-3 align-top whitespace-nowrap text-gray-600 font-mono text-[11px]">
                      {entry.timestamp}
                    </td>

                    {/* Complaint Reference & Title */}
                    <td className="p-3 align-top max-w-xs">
                      <div className="font-mono font-bold text-[#002046] text-xs">
                        {entry.issueRef}
                      </div>
                      <div className="text-[11px] text-gray-700 truncate">
                        {entry.issueTitle}
                      </div>
                    </td>

                    {/* Action Type */}
                    <td className="p-3 align-top whitespace-nowrap">
                      <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded border inline-block ${badgeColor}`}>
                        {entry.actionType}
                      </span>
                    </td>

                    {/* Details */}
                    <td className="p-3 align-top text-gray-800 text-xs leading-relaxed max-w-md">
                      {entry.detail}
                    </td>

                    {/* Officer & Department */}
                    <td className="p-3 align-top whitespace-nowrap">
                      <div className="font-bold text-gray-900 text-xs">
                        {entry.officer}
                      </div>
                      <div className="text-[10px] text-gray-500">
                        {entry.department}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
