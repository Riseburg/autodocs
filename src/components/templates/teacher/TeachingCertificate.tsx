import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

export const TeachingCertificate: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const accent = state.idCardStyle.primaryColor;

  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-12 flex flex-col justify-between shadow-sm relative overflow-hidden">
      <SecurityWatermark
        universityName={state.university.name}
        website={state.university.website}
        logoUrl={state.logoUrl}
        brandColor={accent}
        show={state.documentStyle.showWatermark}
      />
      <div
        style={{ borderColor: accent }}
        className="border-4 border-double p-10 flex-1 flex flex-col justify-between relative z-10"
      >
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={state.university.name}
              accentColor={state.idCardStyle.primaryColor}
              size={68}
              logoShape={state.documentStyle.logoShape}
            />
          </div>
          <h1 className="text-2xl font-doc-serif font-bold tracking-wide uppercase">
            {state.university.name}
          </h1>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-600 font-semibold">
            {state.teacher.college}
          </p>
          <div className="w-28 h-0.5 bg-slate-800 mx-auto my-3" />
          <h2 className="text-3xl font-doc-serif font-bold text-slate-900 pt-2">
            Certificate of Academic Teaching Appointment
          </h2>
        </div>

        {/* Body */}
        <div className="text-center space-y-6 my-8">
          <p className="text-sm text-slate-600 uppercase tracking-widest">
            This is to certify that
          </p>
          <p className="text-3xl font-doc-serif font-bold text-slate-900 border-b border-slate-300 pb-3 inline-block px-10">
            {state.teacher.name}
          </p>
          <p className="text-sm leading-relaxed text-slate-700 max-w-xl mx-auto">
            has been duly appointed and certified by the Academic Senate and Faculty Board
            of <span className="font-semibold">{state.university.name}</span> to serve in
            the capacity of <span className="font-semibold">{state.teacher.position}</span>{' '}
            within the <span className="font-semibold">{state.teacher.department}</span>.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded p-5 max-w-lg mx-auto text-xs grid grid-cols-2 gap-4 text-left">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Areas of Specialization
              </span>
              <span className="font-semibold text-slate-900">
                {state.records.specialization}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Academic Rank / Position
              </span>
              <span className="font-semibold text-slate-900">{state.teacher.position}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Date of Certification
              </span>
              <span className="font-semibold text-slate-900">{state.dates.issueDate}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Certificate No.
              </span>
              <span className="font-mono font-bold text-slate-900">
                {state.records.certificateNo}
              </span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="flex items-end justify-between pt-6 border-t border-slate-200">
          <div className="text-center w-52">
            <div className="flex justify-center">
              <SignatureRender
                signatureUrl={state.deanSignatureUrl}
                fallbackName={state.records.deanName}
                className="font-signature-cursive text-2xl text-slate-900"
              />
            </div>
            <p className="text-xs font-bold border-t border-slate-400 pt-1">
              {state.records.deanName}
            </p>
            <p className="text-[11px] text-slate-500">Dean of Faculty</p>
          </div>

          <OfficialSeal
            universityName={state.university.name}
            sealStyle={state.documentStyle.sealStyle}
            brandColor={accent}
            website={state.university.website}
            institutionCode={state.university.institutionCode}
            logoUrl={state.logoUrl}
            label="FACULTY SEAL"
            size={92}
          />

          <div className="text-center w-52">
            <p className="font-signature-cursive text-2xl text-slate-900">
              {state.records.principalName}
            </p>
            <p className="text-xs font-bold border-t border-slate-400 pt-1">
              {state.records.principalName}
            </p>
            <p className="text-[11px] text-slate-500">Provost & Principal</p>
          </div>
        </div>
      </div>
    </div>
  );
};
