import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

export const AdmissionLetter: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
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
        {/* Letterhead */}
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-center gap-4 border-b-2 pb-6 mb-8"
        >
          <UniversityLogo
            logoUrl={state.logoUrl}
            universityName={state.university.name}
            accentColor={state.idCardStyle.primaryColor}
            size={64}
            logoShape={state.documentStyle.logoShape}
          />
          <div>
            <h1 className="text-2xl font-doc-serif font-bold text-slate-900">
              {state.university.name}
            </h1>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-600 mt-0.5">
              Office of Admissions
            </p>
            <p className="text-xs text-slate-500">{state.university.address}</p>
          </div>
        </div>

        <div className="flex justify-between text-xs text-slate-600 mb-8">
          <div>
            <p className="font-bold text-slate-900 text-sm">{state.student.name}</p>
            <p>{state.student.address}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-slate-800">{state.dates.issueDate}</p>
            <p className="font-mono mt-1">Student ID: {state.student.studentId}</p>
            <p className="font-mono">Passport No: {state.records.passportNo}</p>
          </div>
        </div>

        <h2 className="text-center text-lg font-doc-serif font-bold tracking-widest uppercase border-y border-slate-300 py-3 mb-8 text-slate-900">
          Letter of Admission
        </h2>

        <div className="space-y-4 text-sm leading-relaxed text-slate-800">
          <p>Dear {state.student.name},</p>
          <p>
            Congratulations! On behalf of the Admissions Committee and the faculty of{' '}
            <span className="font-semibold">{state.university.name}</span>, it is my
            distinct pleasure to inform you that you have been formally admitted to the
            university for the <span className="font-semibold">{state.student.term}</span>{' '}
            academic term.
          </p>

          <div className="my-6 border-y border-slate-300 py-4 grid grid-cols-2 gap-y-3 gap-x-6 text-xs">
            <div>
              <span className="text-slate-500 uppercase font-semibold block text-[10px]">
                Student ID
              </span>
              <span className="font-mono font-bold text-slate-900">
                {state.student.studentId}
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase font-semibold block text-[10px]">
                Passport Number
              </span>
              <span className="font-mono font-bold text-slate-900">
                {state.records.passportNo}
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase font-semibold block text-[10px]">
                Academic Program
              </span>
              <span className="font-semibold text-slate-900">{state.student.program}</span>
            </div>
            <div>
              <span className="text-slate-500 uppercase font-semibold block text-[10px]">
                Intended Major
              </span>
              <span className="font-semibold text-slate-900">{state.student.major}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 uppercase font-semibold block text-[10px]">
                Admitting College / School
              </span>
              <span className="font-semibold text-slate-900">{state.student.college}</span>
            </div>
          </div>

          <p>
            Your academic achievements and personal accomplishments stood out among a
            highly competitive applicant pool. Please review your student portal to
            complete course registration and orientation prior to the start of classes.
          </p>
          <p>We look forward to welcoming you to our campus community.</p>
        </div>
      </div>

      {/* Signature & Official Seal */}
      <div className="pt-8 border-t border-slate-200 flex items-end justify-between">
        <div>
          <p className="text-xs text-slate-600 mb-3">Sincerely,</p>
          <SignatureRender
            signatureUrl={state.deanSignatureUrl}
            fallbackName={state.records.deanName}
          />
          <p className="text-xs font-bold text-slate-900 mt-1">
            {state.records.deanName}
          </p>
          <p className="text-xs text-slate-600">Dean of Admissions</p>
          <p className="text-[11px] text-slate-500">{state.university.name}</p>
        </div>
        <OfficialSeal
          universityName={state.university.name}
          sealStyle={state.documentStyle.sealStyle}
          brandColor={accent}
          website={state.university.website}
          institutionCode={state.university.institutionCode}
          logoUrl={state.logoUrl}
          label="OFFICIAL SEAL"
          size={100}
        />
      </div>
    </div>
  );
};
