import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

export const JobOfferLetter: React.FC<{ state: DocumentMakerState }> = ({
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
          className="flex items-center justify-between border-b-2 pb-5 mb-7"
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
            <p className="font-bold uppercase tracking-wider text-slate-800">
              Offer of Employment
            </p>
            <p>Date: {dates.issueDate}</p>
          </div>
        </div>

        {/* Candidate Block */}
        <div className="text-xs text-slate-700 mb-5 space-y-0.5">
          <p className="font-bold text-slate-900 text-sm">{office.employeeName}</p>
          <p>{office.employeeAddress}</p>
        </div>

        <p className="text-sm font-bold text-slate-900 mb-4">
          Subject: Formal Job Offer — {office.jobTitle}
        </p>

        <div className="space-y-3.5 text-[13px] leading-relaxed text-slate-800">
          <p>Dear {office.employeeName},</p>
          <p>
            On behalf of <span className="font-semibold">{office.companyName}</span>, we are pleased
            to offer you the full-time, exempt position of{' '}
            <span className="font-semibold">{office.jobTitle}</span> in our{' '}
            <span className="font-semibold">{office.department}</span> department, reporting
            directly to <span className="font-semibold">{office.managerName}</span> (
            {office.managerTitle}).
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 uppercase tracking-wider block text-[10px]">
                Anticipated Start Date
              </span>
              <span className="font-semibold text-slate-900">{office.joiningDate}</span>
            </div>
            <div>
              <span className="text-slate-500 uppercase tracking-wider block text-[10px]">
                Base Compensation
              </span>
              <span className="font-semibold text-slate-900">
                {office.salary} per year (bi-weekly payroll)
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase tracking-wider block text-[10px]">
                Classification &amp; Schedule
              </span>
              <span className="font-semibold text-slate-900">
                Full-Time • FLSA Exempt (Mon–Fri)
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase tracking-wider block text-[10px]">
                Benefits Eligibility
              </span>
              <span className="font-semibold text-slate-900">
                Health, Dental, Vision, 401(k) &amp; PTO
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-700">
            <span className="font-semibold text-slate-900">At-Will Employment &amp; Contingencies:</span>{' '}
            Employment with {office.companyName} is at-will, meaning either you or the company may
            terminate the relationship at any time, with or without cause or notice. This offer is
            contingent upon standard background verification, Form I-9 work authorization, and
            execution of the company’s Confidentiality &amp; Proprietary Rights Agreement.
          </p>
        </div>
      </div>

      {/* Employer & Candidate Acceptance Signatures */}
      <div className="pt-6 border-t border-slate-200 space-y-5 relative z-10">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-slate-600 mb-2">Sincerely,</p>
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
            size={92}
          />
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded p-3 text-[11px] text-slate-700">
          <p className="font-bold uppercase tracking-wider text-slate-900 mb-2">
            Acceptance of Offer
          </p>
          <p className="mb-3">
            I accept the offer of employment with {office.companyName} under the terms outlined above.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-2">
            <div>
              <div className="border-b border-slate-400 h-5" />
              <p className="text-[10px] text-slate-500 mt-1">
                Candidate Signature ({office.employeeName})
              </p>
            </div>
            <div>
              <div className="border-b border-slate-400 h-5" />
              <p className="text-[10px] text-slate-500 mt-1">Date</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
