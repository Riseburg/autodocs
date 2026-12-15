import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  OfficialSeal,
  SecurityWatermark,
  UniversityLogo,
} from '../shared/OfficialSeal';
import { SignatureRender } from '../shared/IdCardElements';

export const EmploymentLetter: React.FC<{ state: DocumentMakerState }> = ({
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
        <div
          style={{ borderBottomColor: accent }}
          className="flex items-center justify-between border-b-2 pb-6 mb-8"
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
              <h1 className="text-xl font-doc-serif font-bold">{state.university.name}</h1>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">
                Office of Human Resources
              </p>
              <p className="text-xs text-slate-500">{state.university.address}</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-mono font-semibold">Ref: {state.records.referenceNo}</p>
            <p>Date: {state.dates.issueDate}</p>
          </div>
        </div>

        <h2 className="text-center text-lg font-doc-serif font-bold tracking-widest uppercase border-y border-slate-300 py-2.5 mb-8">
          Employment Verification Letter
        </h2>

        <div className="space-y-5 text-sm leading-relaxed text-slate-800">
          <p className="font-semibold">To Whom It May Concern:</p>
          <p>
            This letter serves as official verification that{' '}
            <span className="font-bold">{state.teacher.name}</span> is currently employed
            on a full-time basis with{' '}
            <span className="font-semibold">{state.university.name}</span>.
          </p>

          <div className="border border-slate-300 rounded overflow-hidden text-xs my-6">
            <div className="bg-slate-800 text-white px-4 py-2 font-bold uppercase tracking-wider">
              Employment Details
            </div>
            <div className="divide-y divide-slate-200">
              <div className="grid grid-cols-3 px-4 py-3">
                <span className="font-semibold text-slate-600">Employee Name</span>
                <span className="col-span-2 font-bold">{state.teacher.name}</span>
              </div>
              <div className="grid grid-cols-3 px-4 py-3 bg-slate-50">
                <span className="font-semibold text-slate-600">Employee ID</span>
                <span className="col-span-2 font-mono font-semibold">
                  {state.teacher.employeeId}
                </span>
              </div>
              <div className="grid grid-cols-3 px-4 py-3">
                <span className="font-semibold text-slate-600">Position / Title</span>
                <span className="col-span-2 font-semibold">{state.teacher.position}</span>
              </div>
              <div className="grid grid-cols-3 px-4 py-3 bg-slate-50">
                <span className="font-semibold text-slate-600">Department</span>
                <span className="col-span-2">{state.teacher.department}</span>
              </div>
              <div className="grid grid-cols-3 px-4 py-3">
                <span className="font-semibold text-slate-600">College / School</span>
                <span className="col-span-2">{state.teacher.college}</span>
              </div>
              <div className="grid grid-cols-3 px-4 py-3 bg-slate-50">
                <span className="font-semibold text-slate-600">Hire Date</span>
                <span className="col-span-2">{state.teacher.hireDate}</span>
              </div>
              <div className="grid grid-cols-3 px-4 py-3">
                <span className="font-semibold text-slate-600">Employment Status</span>
                <span className="col-span-2 font-semibold text-emerald-700">
                  Active — Full-Time Faculty
                </span>
              </div>
            </div>
          </div>

          <p>
            Should you require additional confirmation regarding this faculty member’s
            appointment, please contact the Office of Human Resources at{' '}
            {state.university.phone}.
          </p>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-200 flex items-end justify-between">
        <div>
          <SignatureRender
            signatureUrl={state.registrarSignatureUrl}
            fallbackName={state.records.hrDirectorName}
          />
          <p className="text-xs font-bold text-slate-900 mt-1">
            {state.records.hrDirectorName}
          </p>
          <p className="text-xs text-slate-600">Director of Human Resources</p>
          <p className="text-[11px] text-slate-500">{state.university.website}</p>
        </div>
        <OfficialSeal
          universityName={state.university.name}
          sealStyle={state.documentStyle.sealStyle}
          brandColor={accent}
          website={state.university.website}
          institutionCode={state.university.institutionCode}
          logoUrl={state.logoUrl}
          label="HUMAN RESOURCES"
          size={94}
        />
      </div>
    </div>
  );
};
