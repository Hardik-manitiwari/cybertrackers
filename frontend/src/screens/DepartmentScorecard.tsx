import React from 'react';
import { Language, DepartmentStats } from '../types';
import { translations } from '../translations';
import { mockDepartmentStats } from '../data/mockData';
import {
  Building2,
  AlertTriangle,
  CheckCircle2,
  Users,
  Clock,
  TrendingUp,
  BarChart2
} from 'lucide-react';

interface DepartmentScorecardProps {
  lang: Language;
}

export const DepartmentScorecard: React.FC<DepartmentScorecardProps> = ({ lang }) => {
  const t = translations[lang];

  const totalOpen = mockDepartmentStats.reduce((sum, d) => sum + d.open, 0);
  const totalOverdue = mockDepartmentStats.reduce((sum, d) => sum + d.overdue, 0);

  return (
    <div className="flex flex-col gap-5 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      
      {/* Title & Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#002046]">
            {t.deptTitle}
          </h1>
          <p className="text-xs text-gray-600">
            {t.deptSub}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="bg-red-100 text-red-800 border border-red-300 px-2.5 py-1 rounded font-bold">
            {totalOverdue} {lang === 'hi' ? 'कुल अतिदेय मामले' : 'Total Overdue Cases'}
          </span>
          <span className="bg-blue-100 text-blue-900 border border-blue-200 px-2.5 py-1 rounded font-bold">
            {totalOpen} {lang === 'hi' ? 'कुल लंबित कार्यभार' : 'Total Pending Load'}
          </span>
        </div>
      </div>

      {/* 1. Scorecard Table */}
      <div className="bg-white rounded-lg border border-gray-300 shadow-xs overflow-hidden">
        <div className="p-3 bg-[#002046] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">
              {lang === 'hi' ? 'विभागीय निष्पादन एवं SLA अनुपालन मैट्रिक्स' : 'Departmental Performance & SLA Compliance Matrix'}
            </h2>
          </div>
          <span className="text-[11px] text-gray-300">
            मानक समय सीमा: 7 कार्य दिवस (BPGRA 2015)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F0F2F5] text-gray-700 uppercase text-[10.5px] tracking-wider border-b border-gray-300 font-bold">
                <th className="p-3">{t.colDept}</th>
                <th className="p-3 text-center">{t.colTotal}</th>
                <th className="p-3 text-center">{t.colOpen}</th>
                <th className="p-3 text-center bg-red-50 text-red-800">{t.colOverdue}</th>
                <th className="p-3 text-center">{t.colResolved}</th>
                <th className="p-3 text-center">{t.colSlaRate}</th>
                <th className="p-3 text-center">{t.colAvgDays}</th>
                <th className="p-3 text-center">{t.colOfficers}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {mockDepartmentStats.map((dept) => (
                <tr key={dept.id} className="hover:bg-blue-50/40 transition-colors">
                  
                  {/* Department Name */}
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: dept.color }}
                      ></span>
                      <div>
                        <div className="font-bold text-gray-900 text-xs">
                          {lang === 'hi' ? dept.hindiName : dept.name}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {dept.id.toUpperCase()} • Patna Circle
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Total */}
                  <td className="p-3 text-center font-bold text-gray-900">
                    {dept.totalIssues}
                  </td>

                  {/* Open */}
                  <td className="p-3 text-center font-semibold text-gray-800">
                    {dept.open}
                  </td>

                  {/* Overdue - Highlighted in Red */}
                  <td className="p-3 text-center bg-red-50/70">
                    <span className="inline-flex items-center gap-1 bg-red-600 text-white font-extrabold px-2 py-0.5 rounded text-[11px] shadow-2xs">
                      <AlertTriangle className="w-3 h-3 text-white" />
                      <span>{dept.overdue}</span>
                    </span>
                  </td>

                  {/* Resolved */}
                  <td className="p-3 text-center font-semibold text-emerald-700">
                    {dept.resolved}
                  </td>

                  {/* SLA Met % */}
                  <td className="p-3 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className={`font-bold ${dept.slaMetPercent >= 90 ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {dept.slaMetPercent}%
                      </span>
                      <div className="w-16 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${dept.slaMetPercent >= 90 ? 'bg-emerald-600' : 'bg-amber-600'}`}
                          style={{ width: `${dept.slaMetPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>

                  {/* Avg Resolution (Days) */}
                  <td className="p-3 text-center font-mono font-bold text-gray-800">
                    {dept.avgResolutionDays} {t.days}
                  </td>

                  {/* Assigned Officers */}
                  <td className="p-3 text-center">
                    <span className="bg-gray-100 text-gray-800 font-bold px-2 py-0.5 rounded border border-gray-300">
                      {dept.assignedOfficersCount}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Department Workload Bar Chart (One consistent colour per department) */}
      <div className="bg-white rounded-lg border border-gray-300 p-4 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-[#002046]" />
            <h2 className="text-sm font-bold text-[#002046] uppercase tracking-wider">
              {lang === 'hi' ? 'विभागवार तुलनात्मक कार्यभार चार्ट' : 'Departmental Comparative Workload Chart'}
            </h2>
          </div>
          <span className="text-xs text-gray-500 font-medium">
            Consistent departmental color coding
          </span>
        </div>

        <div className="flex flex-col gap-4 py-2">
          {mockDepartmentStats.map((dept) => {
            const maxVal = 900;
            const openPercent = (dept.open / maxVal) * 100;
            const resolvedPercent = (dept.resolved / maxVal) * 100;

            return (
              <div key={dept.id} className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: dept.color }}
                    ></span>
                    <span className="font-bold text-gray-900">
                      {lang === 'hi' ? dept.hindiName : dept.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px]">
                    <span>लंबित: <strong className="text-gray-900">{dept.open}</strong></span>
                    <span>निवारित: <strong className="text-emerald-700">{dept.resolved}</strong></span>
                    <span className="text-red-700 font-bold">({dept.overdue} अतिदेय)</span>
                  </div>
                </div>

                {/* Horizontal Progress Bar */}
                <div className="w-full bg-gray-200 h-5 rounded overflow-hidden flex shadow-inner">
                  <div
                    className="h-full flex items-center justify-end pr-2 text-white text-[10px] font-bold transition-all"
                    style={{
                      width: `${Math.max(8, openPercent)}%`,
                      backgroundColor: dept.color,
                    }}
                    title={`Pending: ${dept.open}`}
                  >
                    {dept.open}
                  </div>
                  <div
                    className="h-full bg-emerald-600/70 flex items-center justify-center text-white text-[10px] font-bold"
                    style={{ width: `${Math.max(8, resolvedPercent)}%` }}
                    title={`Resolved: ${dept.resolved}`}
                  >
                    {dept.resolved}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-[#F0F2F5] p-2.5 rounded text-xs text-gray-600 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-gray-700 rounded inline-block"></span>
              <span>विभागीय लंबित लोड (Pending Load)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-emerald-600/70 rounded inline-block"></span>
              <span>निवारित मामले (Resolved Cases)</span>
            </div>
          </div>
          <span className="text-gray-500 font-medium">Source: State MIS Bihar Grievance Platform</span>
        </div>
      </div>

    </div>
  );
};
