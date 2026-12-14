import React from 'react';
import type { CourseItem, DocumentMakerState } from '../../../types/document';
import { calculateGpa } from '../../../data/usCurriculum';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

const TermTable: React.FC<{
  title: string;
  courses: CourseItem[];
  accent: string;
}> = ({ title, courses, accent }) => {
  const stats = calculateGpa(courses);
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between bg-slate-100 px-3 py-1.5 border border-slate-300 border-b-0">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
          {title}
        </span>
        <span className="text-[11px] font-semibold text-slate-600">
          Term GPA: {stats.gpa} • Credits: {stats.totalCredits.toFixed(1)}
        </span>
      </div>
      <table className="w-full text-[11px] border-collapse border border-slate-300">
        <thead>
          <tr style={{ backgroundColor: accent }} className="text-white">
            <th className="text-left py-1.5 px-2.5">Course</th>
            <th className="text-left py-1.5 px-2.5">Description</th>
            <th className="text-center py-1.5 px-2">Grade</th>
            <th className="text-right py-1.5 px-2">Hours</th>
            <th className="text-right py-1.5 px-2.5">Quality Pts</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c, idx) => (
            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
              <td className="py-1.5 px-2.5 border-t border-slate-200 font-mono font-semibold">
                {c.code}
              </td>
              <td className="py-1.5 px-2.5 border-t border-slate-200">{c.title}</td>
              <td className="py-1.5 px-2 border-t border-slate-200 text-center font-bold">
                {c.grade}
              </td>
              <td className="py-1.5 px-2 border-t border-slate-200 text-right font-mono">
                {c.credits.toFixed(1)}
              </td>
              <td className="py-1.5 px-2.5 border-t border-slate-200 text-right font-mono">
                {c.qualityPoints.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const Transcript: React.FC<{ state: DocumentMakerState }> = ({ state }) => {
  const allCourses = [
    ...state.records.priorTermCourses,
    ...state.records.currentTermCourses,
  ];
  const cumulative = calculateGpa(allCourses);
  const accent = state.idCardStyle.primaryColor;

  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-11 flex flex-col justify-between shadow-sm relative overflow-hidden">
      <SecurityWatermark
        universityName={state.university.name}
        website={state.university.website}
        logoUrl={state.logoUrl}
        brandColor={accent}
        show={state.documentStyle.showWatermark}
      />
      <div className="relative z-10">
        {/* Header */}
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-center justify-between border-b-2 pb-4 mb-5"
        >
          <div className="flex items-center gap-3.5">
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={state.university.name}
              accentColor={state.idCardStyle.primaryColor}
              size={54}
              logoShape={state.documentStyle.logoShape}
            />
            <div>
              <h1 className="text-lg font-doc-serif font-bold uppercase tracking-wide">
                {state.university.name}
              </h1>
              <p className="text-xs font-semibold text-slate-600">
                Office of the University Registrar • Academic Transcript
              </p>
              <p className="text-[11px] text-slate-500">{state.university.address}</p>
            </div>
          </div>
          <div className="text-right text-xs">
            <p className="font-bold uppercase tracking-widest text-slate-800">
              Official Record
            </p>
            <p className="text-slate-600">Issued: {state.dates.issueDate}</p>
            {state.university.institutionCode && (
              <p className="text-[11px] font-mono text-slate-600">
                Inst. Code: {state.university.institutionCode}
              </p>
            )}
          </div>
        </div>

        {/* Student Metadata (Unboxed hairline rule) */}
        <div className="grid grid-cols-3 gap-4 border-y border-slate-300 py-3 text-xs mb-5">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-500">Student Name</p>
            <p className="font-bold text-slate-900">{state.student.name}</p>
            <p className="text-[11px] text-slate-600 mt-1 tabular-nums">ID: {state.student.studentId}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-500">Degree & College</p>
            <p className="font-semibold">{state.student.program}</p>
            <p className="text-[11px] text-slate-600 mt-1">{state.student.college}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-500">Major & Standing</p>
            <p className="font-semibold">{state.student.major}</p>
            <p className="text-[11px] text-emerald-800 font-semibold mt-1">
              {state.records.academicStanding}
            </p>
          </div>
        </div>

        <TermTable title={state.records.priorTermName} courses={state.records.priorTermCourses} accent={accent} />
        <TermTable title={state.student.term} courses={state.records.currentTermCourses} accent={accent} />

        {/* Cumulative Box */}
        <div className="border-y-2 border-slate-900 py-3 flex items-center justify-between text-xs mb-4">
          <div>
            <span className="font-bold uppercase tracking-wider text-slate-800">
              Cumulative Undergraduate Totals
            </span>
            <p className="text-[11px] text-slate-600 mt-0.5">
              4.00 Grading Scale • Accredited U.S. Institution
            </p>
          </div>
          <div className="flex gap-6 text-right tabular-nums">
            <div>
              <p className="text-[10px] uppercase text-slate-500">Earned Hours</p>
              <p className="font-mono font-bold text-sm">{cumulative.totalCredits.toFixed(1)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500">Quality Pts</p>
              <p className="font-mono font-bold text-sm">
                {cumulative.totalQualityPoints.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500">Cumulative GPA</p>
              <p className="font-mono font-bold text-base text-slate-900">{cumulative.gpa}</p>
            </div>
          </div>
        </div>

        {/* AACRAO Grading Scale Key & FERPA Notice */}
        <div className="text-[10px] text-slate-600 space-y-1 border-t border-slate-200 pt-2.5">
          <p>
            <span className="font-bold text-slate-800 uppercase">Grading Scale Key:</span>{' '}
            A = 4.00 • A- = 3.70 • B+ = 3.30 • B = 3.00 • B- = 2.70 • C+ = 2.30 • C = 2.00 • W = Withdrawn • I = Incomplete
          </p>
          <p>
            <span className="font-bold text-slate-800 uppercase">FERPA Notice:</span>{' '}
            In accordance with the Family Educational Rights and Privacy Act of 1974, this record may not be released to a third party without the written consent of the student.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-300 pt-4 flex items-end justify-between text-[11px] text-slate-600">
        <div>
          <SignatureRender
            signatureUrl={state.registrarSignatureUrl}
            fallbackName={state.records.registrarName}
            className="font-signature-cursive text-2xl text-slate-800"
          />
          <p className="border-t border-slate-400 pt-1 font-semibold">
            {state.records.registrarName}, University Registrar
          </p>
        </div>
        <OfficialSeal
          universityName={state.university.name}
          sealStyle={state.documentStyle.sealStyle}
          brandColor={accent}
          website={state.university.website}
          institutionCode={state.university.institutionCode}
          logoUrl={state.logoUrl}
          size={86}
        />
      </div>
    </div>
  );
};
