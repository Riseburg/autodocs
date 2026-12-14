import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

export const EnrollmentCert: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const totalCredits = state.records.currentTermCourses.reduce(
    (sum, c) => sum + c.credits,
    0,
  );

  const accent = state.idCardStyle.primaryColor;

  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-14 flex flex-col justify-between shadow-sm relative overflow-hidden">
      <SecurityWatermark
        universityName={state.university.name}
        website={state.university.website}
        logoUrl={state.logoUrl}
        brandColor={accent}
        show={state.documentStyle.showWatermark}
      />
      <div className="relative z-10">
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-center justify-between border-b-2 pb-6 mb-10"
        >
          <div className="flex items-center gap-4">
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={state.university.name}
              accentColor={state.idCardStyle.primaryColor}
              size={64}
              logoShape={state.documentStyle.logoShape}
            />
            <div>
              <h1 className="text-2xl font-doc-serif font-bold">
                {state.university.name}
              </h1>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">
                Office of the University Registrar
              </p>
              <p className="text-xs text-slate-500">{state.university.address}</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">Date Issued</p>
            <p>{state.dates.issueDate}</p>
            {state.university.institutionCode && (
              <p className="font-mono mt-0.5">
                Inst. Code: {state.university.institutionCode}
              </p>
            )}
          </div>
        </div>

        <div className="text-center mb-10">
          <h2 className="text-2xl font-doc-serif font-bold tracking-wide uppercase text-slate-900">
            Certificate of Enrollment
          </h2>
          <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
            Official Academic Verification
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-800">
          <p className="font-semibold">To Whom It May Concern:</p>
          <p>
            This is to certify that <span className="font-bold">{state.student.name}</span>{' '}
            (Student ID: <span className="font-mono font-semibold">{state.student.studentId}</span>)
            is currently registered as a <span className="font-semibold">Full-Time Student</span>{' '}
            at <span className="font-semibold">{state.university.name}</span> for the{' '}
            <span className="font-semibold">{state.student.term}</span> academic term.
          </p>

          <div className="my-8 border-y-2 border-slate-800 text-xs">
            <div className="py-2 font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300">
              Enrollment Verification Details
            </div>
            <div className="divide-y divide-slate-200">
              <div className="grid grid-cols-3 py-2.5">
                <span className="font-semibold text-slate-600">Degree Program</span>
                <span className="col-span-2 font-semibold">{state.student.program}</span>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <span className="font-semibold text-slate-600">College / School</span>
                <span className="col-span-2">{state.student.college}</span>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <span className="font-semibold text-slate-600">Major Field of Study</span>
                <span className="col-span-2">{state.student.major}</span>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <span className="font-semibold text-slate-600">Enrolled Credit Hours</span>
                <span className="col-span-2 font-mono">{totalCredits} Credits (Full-Time)</span>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <span className="font-semibold text-slate-600">Anticipated Graduation</span>
                <span className="col-span-2 font-semibold">
                  {state.records.anticipatedGraduation}
                </span>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <span className="font-semibold text-slate-600">Academic Standing</span>
                <span className="col-span-2 font-semibold text-emerald-800">
                  {state.records.academicStanding}
                </span>
              </div>
            </div>
          </div>

          <p>
            This certification is issued upon the request of the student for official
            verification purposes. Verification inquiries may be directed to the Office
            of the University Registrar at {state.university.phone}.
          </p>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-200 flex items-end justify-between">
        <div>
          <SignatureRender
            signatureUrl={state.registrarSignatureUrl}
            fallbackName={state.records.registrarName}
          />
          <p className="text-xs font-bold text-slate-900 mt-1">
            {state.records.registrarName}
          </p>
          <p className="text-xs text-slate-600">University Registrar</p>
          <p className="text-[11px] text-slate-500">{state.university.website}</p>
        </div>
        <OfficialSeal
          universityName={state.university.name}
          sealStyle={state.documentStyle.sealStyle}
          brandColor={accent}
          website={state.university.website}
          institutionCode={state.university.institutionCode}
          logoUrl={state.logoUrl}
          size={98}
        />
      </div>
    </div>
  );
};
