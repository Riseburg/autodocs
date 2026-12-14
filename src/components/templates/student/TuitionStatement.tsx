import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import { UniversityLogo } from '../shared/OfficialSeal';

export const TuitionStatement: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const totalCharges = state.records.feeItems.reduce(
    (sum, item) => sum + item.amount,
    0,
  );

  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

  const accent = state.idCardStyle.primaryColor;

  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-12 flex flex-col justify-between shadow-sm">
      <div>
        {/* Header */}
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-start justify-between border-b-2 pb-6"
        >
          <div className="flex items-center gap-4">
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={state.university.name}
              accentColor={state.idCardStyle.primaryColor}
              size={60}
              logoShape={state.documentStyle.logoShape}
            />
            <div>
              <h1 className="text-xl font-doc-serif font-bold tracking-tight text-slate-900">
                {state.university.name}
              </h1>
              <p className="text-xs text-slate-600">
                Student Business Services • Office of the Bursar
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {state.university.address}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span
              style={{ backgroundColor: accent }}
              className="inline-block px-3 py-1 text-white text-xs font-bold tracking-widest uppercase"
            >
              Account Statement
            </span>
            <p className="text-xs text-slate-600 mt-2">
              Statement Date: <span className="font-semibold">{state.dates.statementDate}</span>
            </p>
            <p className="text-xs text-slate-600">
              Due Date: <span className="font-semibold">{state.dates.dueDate}</span>
            </p>
          </div>
        </div>

        {/* Student & Summary */}
        <div className="grid grid-cols-2 gap-6 my-6 bg-slate-50 p-4 rounded border border-slate-200 text-xs">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Student Information
            </p>
            <p className="text-sm font-bold text-slate-900">{state.student.name}</p>
            <p>Student ID: <span className="font-mono font-semibold">{state.student.studentId}</span></p>
            <p>{state.student.address}</p>
          </div>
          <div className="space-y-1 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Academic Billing Summary
            </p>
            <p>Term: <span className="font-semibold">{state.student.term}</span></p>
            <p>Program: <span className="font-semibold">{state.student.program}</span></p>
            <p>Major: <span className="font-semibold">{state.student.major}</span></p>
          </div>
        </div>

        {/* Charges Table */}
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          Itemized Tuition & Fees
        </h2>
        <table className="w-full text-xs border-collapse border border-slate-300">
          <thead>
            <tr style={{ backgroundColor: accent }} className="text-white">
              <th className="text-left py-2.5 px-3 font-semibold">Description</th>
              <th className="text-left py-2.5 px-3 font-semibold">Term</th>
              <th className="text-right py-2.5 px-3 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {state.records.feeItems.map((item, idx) => (
              <tr
                key={idx}
                className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
              >
                <td className="py-2.5 px-3 border-t border-slate-200">{item.description}</td>
                <td className="py-2.5 px-3 border-t border-slate-200">{state.student.term}</td>
                <td className="py-2.5 px-3 border-t border-slate-200 text-right font-mono">
                  {fmt(item.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-6 flex justify-end">
          <div className="w-80 border border-slate-300 rounded overflow-hidden text-xs">
            <div className="flex justify-between px-4 py-2 bg-slate-50 border-b border-slate-200">
              <span className="font-medium text-slate-700">Total Tuition & Fees</span>
              <span className="font-mono font-semibold">{fmt(totalCharges)}</span>
            </div>
            <div className="flex justify-between px-4 py-2 bg-white border-b border-slate-200 text-emerald-700">
              <span className="font-medium">Payments / Financial Aid Credits</span>
              <span className="font-mono font-semibold">-{fmt(totalCharges)}</span>
            </div>
            <div className="flex justify-between px-4 py-3 bg-slate-900 text-white text-sm font-bold">
              <span>Current Balance Due</span>
              <span className="font-mono">$0.00</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-300 pt-5 flex items-center justify-between text-[11px] text-slate-500">
        <div>
          <p className="font-semibold text-slate-700">Payment Status: PAID IN FULL</p>
          <p>Questions? Contact Student Business Services at {state.university.phone}</p>
          <p>{state.university.website} • Official Electronic Account Statement</p>
        </div>
        <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
          Bursar Billing Record
        </span>
      </div>
    </div>
  );
};
