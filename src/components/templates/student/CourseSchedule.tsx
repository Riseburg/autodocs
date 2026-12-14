import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import { UniversityLogo } from '../shared/OfficialSeal';

export const CourseSchedule: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const totalCredits = state.records.currentTermCourses.reduce(
    (sum, c) => sum + c.credits,
    0,
  );

  const accent = state.idCardStyle.primaryColor;

  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-12 flex flex-col justify-between shadow-sm">
      <div>
        {/* Header */}
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-center justify-between border-b-2 pb-5 mb-6"
        >
          <div className="flex items-center gap-4">
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={state.university.name}
              accentColor={state.idCardStyle.primaryColor}
              size={56}
              logoShape={state.documentStyle.logoShape}
            />
            <div>
              <h1 className="text-xl font-bold">{state.university.name}</h1>
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Student Course Schedule — {state.student.term}
              </p>
              <p className="text-xs text-slate-500">{state.university.address}</p>
            </div>
          </div>
          <div className="text-right text-xs">
            <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
              ENROLLED • FULL-TIME
            </span>
            <p className="text-slate-500 mt-2">Printed: {state.dates.issueDate}</p>
          </div>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded p-4 text-xs mb-6">
          <div className="space-y-1">
            <p>Student: <span className="font-bold text-sm">{state.student.name}</span></p>
            <p>Student ID: <span className="font-mono font-semibold">{state.student.studentId}</span></p>
          </div>
          <div className="space-y-1 text-right">
            <p>College: <span className="font-semibold">{state.student.college}</span></p>
            <p>Major: <span className="font-semibold">{state.student.major}</span></p>
          </div>
        </div>

        {/* Schedule Table */}
        <table className="w-full text-xs border-collapse border border-slate-300">
          <thead>
            <tr style={{ backgroundColor: accent }} className="text-white">
              <th className="text-left py-2.5 px-2.5">Course</th>
              <th className="text-left py-2.5 px-2.5">Description</th>
              <th className="text-center py-2.5 px-2">Credits</th>
              <th className="text-center py-2.5 px-2">Days</th>
              <th className="text-left py-2.5 px-2.5">Time</th>
              <th className="text-left py-2.5 px-2.5">Location</th>
              <th className="text-left py-2.5 px-2.5">Instructor</th>
            </tr>
          </thead>
          <tbody>
            {state.records.currentTermCourses.map((c, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                <td className="py-2.5 px-2.5 border-t border-slate-200 font-mono font-bold whitespace-nowrap">
                  {c.code}
                </td>
                <td className="py-2.5 px-2.5 border-t border-slate-200">{c.title}</td>
                <td className="py-2.5 px-2 border-t border-slate-200 text-center font-mono">
                  {c.credits}
                </td>
                <td className="py-2.5 px-2 border-t border-slate-200 text-center font-semibold">
                  {c.days}
                </td>
                <td className="py-2.5 px-2.5 border-t border-slate-200 whitespace-nowrap">
                  {c.time}
                </td>
                <td className="py-2.5 px-2.5 border-t border-slate-200 whitespace-nowrap">
                  {c.location}
                </td>
                <td className="py-2.5 px-2.5 border-t border-slate-200">{c.instructor}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-5 flex justify-end">
          <div className="bg-slate-900 text-white px-5 py-2.5 rounded text-xs font-bold tracking-wide">
            Total Registered Credits: <span className="font-mono text-sm ml-1">{totalCredits}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-300 pt-5 flex items-center justify-between text-[11px] text-slate-500">
        <div>
          <p className="font-semibold text-slate-700">
            Office of the University Registrar — Class Registration Confirmation
          </p>
          <p>{state.university.website} • {state.university.phone}</p>
        </div>
        <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
          Operational Schedule Printout
        </span>
      </div>
    </div>
  );
};
