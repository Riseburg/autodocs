import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import { UniversityLogo } from '../shared/OfficialSeal';

export const SalaryStatement: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const grossPay = state.records.earnings.reduce((sum, e) => sum + e.amount, 0);
  const totalDeductions = state.records.deductions.reduce(
    (sum, d) => sum + d.amount,
    0,
  );
  const netPay = grossPay - totalDeductions;

  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

  const accent = state.idCardStyle.primaryColor;

  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-12 flex flex-col justify-between shadow-sm">
      <div>
        {/* Header */}
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-start justify-between border-b-2 pb-5 mb-6"
        >
          <div className="flex items-center gap-4">
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={state.university.name}
              accentColor={state.idCardStyle.primaryColor}
              size={58}
              logoShape={state.documentStyle.logoShape}
            />
            <div>
              <h1 className="text-xl font-doc-serif font-bold">{state.university.name}</h1>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Payroll Department
              </p>
              <p className="text-xs text-slate-500">{state.university.address}</p>
            </div>
          </div>
          <div className="text-right">
            <span
              style={{ backgroundColor: accent }}
              className="inline-block px-3 py-1 text-white text-xs font-bold tracking-widest uppercase"
            >
              Salary Statement
            </span>
            <p className="text-xs text-slate-600 mt-2">
              Pay Period: <span className="font-semibold">{state.records.payPeriod}</span>
            </p>
            <p className="text-xs text-slate-600">
              Statement Date: <span className="font-semibold">{state.dates.statementDate}</span>
            </p>
          </div>
        </div>

        {/* Employee Information */}
        <div className="bg-slate-50 border border-slate-200 rounded p-4 grid grid-cols-2 gap-4 text-xs mb-6">
          <div className="space-y-1">
            <p className="text-[10px] uppercase font-bold text-slate-500">
              Employee Information
            </p>
            <p className="text-sm font-bold">{state.teacher.name}</p>
            <p>Employee ID: <span className="font-mono font-semibold">{state.teacher.employeeId}</span></p>
            <p>{state.teacher.address}</p>
          </div>
          <div className="space-y-1 text-right">
            <p className="text-[10px] uppercase font-bold text-slate-500">
              Appointment Details
            </p>
            <p>Position: <span className="font-semibold">{state.teacher.position}</span></p>
            <p>Department: <span className="font-semibold">{state.teacher.department}</span></p>
            <p>Hire Date: <span className="font-semibold">{state.teacher.hireDate}</span></p>
          </div>
        </div>

        {/* Earnings */}
        <div className="mb-6">
          <div className="bg-emerald-700 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-t">
            Earnings
          </div>
          <table className="w-full text-xs border-collapse border border-slate-300">
            <tbody>
              {state.records.earnings.map((e, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2.5 px-4 border-t border-slate-200">{e.label}</td>
                  <td className="py-2.5 px-4 border-t border-slate-200 text-right font-mono font-semibold">
                    {fmt(e.amount)}
                  </td>
                </tr>
              ))}
              <tr className="bg-emerald-50 font-bold">
                <td className="py-2.5 px-4 border-t border-emerald-200">Gross Earnings</td>
                <td className="py-2.5 px-4 border-t border-emerald-200 text-right font-mono text-emerald-800">
                  {fmt(grossPay)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Deductions */}
        <div className="mb-6">
          <div className="bg-rose-700 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-t">
            Deductions & Withholdings
          </div>
          <table className="w-full text-xs border-collapse border border-slate-300">
            <tbody>
              {state.records.deductions.map((d, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2.5 px-4 border-t border-slate-200">{d.label}</td>
                  <td className="py-2.5 px-4 border-t border-slate-200 text-right font-mono text-rose-700">
                    -{fmt(d.amount)}
                  </td>
                </tr>
              ))}
              <tr className="bg-rose-50 font-bold">
                <td className="py-2.5 px-4 border-t border-rose-200">Total Deductions</td>
                <td className="py-2.5 px-4 border-t border-rose-200 text-right font-mono text-rose-800">
                  -{fmt(totalDeductions)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Net Pay */}
        <div className="bg-sky-900 text-white rounded p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-sky-200 font-bold">
              Net Pay (Direct Deposit)
            </p>
            <p className="text-[11px] text-sky-300 mt-0.5">
              Disbursed on {state.dates.statementDate}
            </p>
          </div>
          <p className="text-2xl font-mono font-bold">{fmt(netPay)}</p>
        </div>
      </div>

      <div className="border-t border-slate-300 pt-5 flex items-center justify-between text-[11px] text-slate-500">
        <div>
          <p className="font-semibold text-slate-700">
            Payroll Office • {state.university.name}
          </p>
          <p>{state.university.phone} • {state.university.website}</p>
        </div>
        <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
          Electronic Earnings Statement
        </span>
      </div>
    </div>
  );
};
