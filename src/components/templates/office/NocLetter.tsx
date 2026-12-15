import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

export const NocLetter: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const accent = state.idCardStyle.primaryColor;
  const { office, dates, records } = state;

  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-14 flex flex-col justify-between shadow-sm relative overflow-hidden">
      <SecurityWatermark
        universityName={office.companyName}
        website={office.companyWebsite}
        logoUrl={state.logoUrl}
        brandColor={accent}
        show={state.documentStyle.showWatermark}
      />

      <div className="relative z-10">
        {/* Company Letterhead */}
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-center justify-between border-b-2 pb-5 mb-8"
        >
          <div className="flex items-center gap-4">
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={office.companyName}
              accentColor={accent}
              size={52}
              logoShape={state.documentStyle.logoShape}
            />
            <div>
              <h1
                style={{ color: accent }}
                className="font-doc-serif text-xl font-bold tracking-wide uppercase"
              >
                {office.companyName}
              </h1>
              <p className="text-xs text-slate-600">{office.companyAddress}</p>
              <p className="text-[11px] text-slate-500">
                {office.companyPhone} • {office.companyWebsite}
              </p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-mono font-semibold text-slate-800">
              Ref: HR/NOC/{records.referenceNo}
            </p>
            <p>Date: {dates.issueDate}</p>
          </div>
        </div>

        <div className="text-center mb-8">
          <h2 className="font-doc-serif text-xl font-bold uppercase tracking-wider text-slate-900">
            No Objection Certificate
          </h2>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mt-1">
            To Whomsoever It May Concern
          </p>
        </div>

        <div className="space-y-4 text-[13.5px] leading-relaxed text-slate-800">
          <p>
            This is to certify that <span className="font-bold">{office.employeeName}</span>{' '}
            (Employee ID: <span className="font-mono font-semibold">{office.employeeId}</span>,
            Passport No: <span className="font-mono font-semibold">{records.passportNo}</span>) is a
            confirmed full-time employee of{' '}
            <span className="font-semibold">{office.companyName}</span>.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded p-4 text-xs space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <span className="font-semibold text-slate-600">Designation</span>
              <span className="col-span-2 font-semibold text-slate-900">
                {office.jobTitle}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-semibold text-slate-600">Department</span>
              <span className="col-span-2 text-slate-900">{office.department}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-semibold text-slate-600">Date of Joining</span>
              <span className="col-span-2 text-slate-900">{office.joiningDate}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-semibold text-slate-600">Purpose of NOC</span>
              <span className="col-span-2 font-semibold text-slate-900">
                {office.nocPurpose}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-semibold text-slate-600">Approved Period</span>
              <span className="col-span-2 text-slate-900">{office.nocDates}</span>
            </div>
          </div>

          <p>
            <span className="font-semibold">{office.companyName}</span> has{' '}
            <span className="font-bold">no objection</span> to {office.employeeName} undertaking
            the stated activity during the approved period ({office.nocDates}). Their leave has been
            duly approved by management, and they are expected to resume regular duties upon
            completion.
          </p>
          <p>
            Should you require any further verification regarding this certificate, please contact
            our Human Resources office at {office.companyPhone}.
          </p>
        </div>
      </div>

      {/* Signatory & Seal */}
      <div className="pt-8 border-t border-slate-200 flex items-end justify-between relative z-10">
        <div>
          <SignatureRender
            signatureUrl={state.registrarSignatureUrl}
            fallbackName={records.hrDirectorName}
          />
          <p className="text-xs font-bold text-slate-900 mt-1">
            {records.hrDirectorName}
          </p>
          <p className="text-xs text-slate-600">Director of Human Resources</p>
          <p className="text-[11px] text-slate-500">{office.companyName}</p>
        </div>
        <OfficialSeal
          universityName={office.companyName}
          sealStyle={state.documentStyle.sealStyle}
          sealMode={state.documentStyle.sealMode}
          sealCropEmblem={state.documentStyle.sealCropEmblem}
          sealRing={state.documentStyle.sealRing}
          brandColor={accent}
          website={office.companyWebsite}
          logoUrl={state.logoUrl}
          label="HUMAN RESOURCES"
          size={96}
        />
      </div>
    </div>
  );
};
