import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

export const RecommendationLetter: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const accent = state.idCardStyle.primaryColor;
  const { office, dates } = state;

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
            <p className="font-bold uppercase tracking-wider text-slate-800">
              Letter of Recommendation
            </p>
            <p>Date: {dates.issueDate}</p>
          </div>
        </div>

        <p className="text-sm font-bold text-slate-900 mb-5">
          Subject: Professional Recommendation for {office.employeeName}
        </p>

        <div className="space-y-4 text-[13.5px] leading-relaxed text-slate-800">
          <p>Dear Hiring Manager,</p>

          <p>
            It is my pleasure to strongly recommend{' '}
            <span className="font-semibold">{office.employeeName}</span>. In my capacity as{' '}
            <span className="font-semibold">{office.managerTitle}</span> at{' '}
            <span className="font-semibold">{office.companyName}</span>, I have directly
            supervised {office.employeeName} since {office.joiningDate} in their role as{' '}
            <span className="font-semibold">{office.jobTitle}</span> within the{' '}
            {office.department} department.
          </p>

          <p>
            Throughout their tenure with us, {office.employeeName} has consistently demonstrated
            exceptional technical proficiency, analytical rigor, and ownership over complex
            deliverables. They played a pivotal role in streamlining core team workflows,
            mentoring junior colleagues, and maintaining high standards of quality under tight
            project timelines.
          </p>

          <p>
            Beyond their functional expertise, {office.employeeName} brings remarkable
            collaboration, clear cross-functional communication, and steady judgment. They are
            proactive, dependable, and adapt quickly to evolving business priorities.
          </p>

          <p>
            I am confident that {office.employeeName} will be an immediate and lasting asset to
            your organization. Please feel free to contact me at {office.companyPhone} if you
            would like any additional information regarding their work and accomplishments.
          </p>
        </div>
      </div>

      {/* Recommender Signatory & Seal */}
      <div className="pt-8 border-t border-slate-200 flex items-end justify-between relative z-10">
        <div>
          <p className="text-xs text-slate-600 mb-2">Sincerely,</p>
          <SignatureRender
            signatureUrl={state.deanSignatureUrl}
            fallbackName={office.managerName}
          />
          <p className="text-xs font-bold text-slate-900 mt-1">
            {office.managerName}
          </p>
          <p className="text-xs text-slate-600">{office.managerTitle}</p>
          <p className="text-[11px] text-slate-500">
            {office.companyName} • {office.companyPhone}
          </p>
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
          label="ENDORSED"
          size={94}
        />
      </div>
    </div>
  );
};
