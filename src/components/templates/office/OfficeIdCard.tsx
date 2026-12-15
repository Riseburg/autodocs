import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import { UniversityLogo } from '../shared/OfficialSeal';
import {
  BarcodeSvg,
  IdPhotoBox,
  QrCodeSvg,
  SignatureRender,
  getSignatureFontClass,
} from '../shared/IdCardElements';

export const OfficeIdCardFront: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const { office, idCard, idCardStyle } = state;
  const isMinimal = idCardStyle.layout === 'minimal';
  const isModern = idCardStyle.layout === 'modern';

  const cardBg = isMinimal
    ? '#0f172a'
    : idCardStyle.useGradient
      ? `linear-gradient(180deg, ${idCardStyle.primaryColor}12 0%, #ffffff 45%)`
      : '#ffffff';

  return (
    <div
      style={{ background: cardBg }}
      className={`w-[340px] h-[540px] rounded-2xl shadow-xl overflow-hidden flex flex-col justify-between relative ${
        isMinimal ? 'text-slate-100 border border-slate-700' : 'text-slate-900 border border-slate-200'
      }`}
    >
      {/* Top Header */}
      <div
        style={{
          backgroundColor: isMinimal ? 'transparent' : idCardStyle.primaryColor,
        }}
        className={`px-5 pt-4 pb-3 flex items-center justify-between ${
          isMinimal ? 'border-b border-slate-700/80' : 'text-white'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <UniversityLogo
            logoUrl={state.logoUrl}
            universityName={office.companyName}
            accentColor={idCardStyle.primaryColor}
            size={36}
            logoShape={state.documentStyle.logoShape}
          />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider leading-tight">
              {office.companyName}
            </p>
            <p className="text-[9px] opacity-85 uppercase tracking-widest">
              Employee Access Badge
            </p>
          </div>
        </div>
        {idCardStyle.showHologram && (
          <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-white/15 border border-white/25">
            VERIFIED
          </span>
        )}
      </div>

      {/* Photo & Identity */}
      <div className="px-6 py-4 flex flex-col items-center text-center flex-1 justify-center">
        <IdPhotoBox
          photoUrl={state.teacherPhotoUrl}
          name={office.employeeName}
          shape={idCardStyle.photoShape}
          position={idCardStyle.photoPosition}
          className={isModern ? 'w-32 h-32' : 'w-28 h-32'}
        />

        <h3 className="mt-3 text-base font-bold tracking-tight">
          {office.employeeName}
        </h3>
        <p
          style={{ color: isMinimal ? '#93c5fd' : idCardStyle.primaryColor }}
          className="text-xs font-semibold mt-0.5"
        >
          {office.jobTitle}
        </p>
        <p className={`text-[11px] mt-0.5 ${isMinimal ? 'text-slate-400' : 'text-slate-600'}`}>
          {office.department}
        </p>

        <div className="mt-3 w-full rounded-lg bg-slate-500/10 px-3 py-2 text-[11px] grid grid-cols-2 gap-1.5 text-left">
          <div>
            <span className="block text-[9px] uppercase opacity-65">Employee ID</span>
            <span className="font-mono font-bold">{office.employeeId}</span>
          </div>
          <div>
            <span className="block text-[9px] uppercase opacity-65">Valid Thru</span>
            <span className="font-mono font-semibold">{idCard.validUntil}</span>
          </div>
        </div>
      </div>

      {/* Bottom Barcode */}
      <div
        className={`px-5 py-3 flex items-center justify-between border-t ${
          isMinimal ? 'border-slate-700/80' : 'border-slate-200 bg-slate-50'
        }`}
      >
        {idCardStyle.showBarcode ? (
          <BarcodeSvg value={office.employeeId} />
        ) : (
          <span className="text-[10px] font-mono opacity-75">{office.employeeId}</span>
        )}
        <span className="text-[9px] font-bold uppercase tracking-widest opacity-70">
          STAFF
        </span>
      </div>
    </div>
  );
};

export const OfficeIdCardBack: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const { office, idCardStyle, records } = state;
  const isMinimal = idCardStyle.layout === 'minimal';

  return (
    <div
      style={{ background: isMinimal ? '#0f172a' : '#ffffff' }}
      className={`w-[340px] h-[540px] rounded-2xl shadow-xl overflow-hidden flex flex-col justify-between p-5 ${
        isMinimal ? 'text-slate-100 border border-slate-700' : 'text-slate-900 border border-slate-200'
      }`}
    >
      <div className="space-y-3">
        <div className="h-9 bg-slate-900 rounded-sm w-full" />
        <div className="text-[10px] space-y-1.5 leading-relaxed">
          <p className="font-bold uppercase tracking-wider opacity-75">
            Property &amp; Security Notice
          </p>
          <p>
            This badge is the property of {office.companyName}. If found, please return to
            Corporate Security or Human Resources at {office.companyAddress}.
          </p>
          <p className="font-mono text-[9.5px]">
            Security: {records.emergencySecurityPhone} • HR: {office.companyPhone}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        {idCardStyle.showQrCode && (
          <QrCodeSvg value={`https://${office.companyWebsite}/verify/${office.employeeId}`} />
        )}
        {idCardStyle.showSealOnId && (
          <UniversityLogo
            logoUrl={state.logoUrl}
            universityName={office.companyName}
            accentColor={idCardStyle.primaryColor}
            size={44}
            logoShape={state.documentStyle.logoShape}
          />
        )}
      </div>

      <div className="pt-2 border-t border-slate-300/60">
        <SignatureRender
          signatureUrl={state.personSignatureUrl}
          fallbackName={office.employeeName}
          className={getSignatureFontClass(idCardStyle.signatureFont)}
          imgHeightClass="h-8"
        />
        <p className="text-[9px] uppercase tracking-wider opacity-70 border-t border-slate-400/60 pt-0.5">
          Cardholder Signature
        </p>
      </div>
    </div>
  );
};
