import React from 'react';
import type { DocumentMakerState } from '../../../types/document';
import {
  BarcodeSvg,
  IdPhotoBox,
  QrCodeSvg,
  SignatureRender,
  getSignatureFontClass,
} from '../shared/IdCardElements';
import { UniversityLogo } from '../shared/OfficialSeal';

function buildHeaderBg(state: DocumentMakerState): React.CSSProperties {
  const { primaryColor, secondaryColor, useGradient, layout } = state.idCardStyle;
  if (layout === 'minimal') {
    return { background: '#0f172a' };
  }
  if (useGradient) {
    return {
      background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
    };
  }
  return { backgroundColor: primaryColor };
}

export const StudentIdFront: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const { idCardStyle, student, university, idCard } = state;
  const isModern = idCardStyle.layout === 'modern';
  const isMinimal = idCardStyle.layout === 'minimal';

  return (
    <div
      className={`w-[540px] h-[340px] rounded-2xl overflow-hidden shadow-md relative flex flex-col justify-between border ${
        isMinimal
          ? 'bg-slate-900 text-slate-100 border-slate-700'
          : 'bg-white text-slate-900 border-slate-300'
      }`}
    >
      {/* Hologram Watermark Overlay */}
      {idCardStyle.showHologram && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #38bdf8 0px, #38bdf8 2px, transparent 2px, transparent 14px)',
          }}
        />
      )}

      {/* Header */}
      <div
        style={buildHeaderBg(state)}
        className={`px-5 py-3.5 text-white flex items-center justify-between relative z-10 ${
          isMinimal ? 'border-b border-slate-700' : ''
        }`}
      >
        <div className="flex items-center gap-3">
          <UniversityLogo
            logoUrl={state.logoUrl}
            universityName={university.name}
            accentColor={idCardStyle.primaryColor}
            size={42}
            logoShape={state.documentStyle.logoShape}
          />
          <div>
            <p className="text-sm font-bold leading-tight tracking-wide">
              {university.name}
            </p>
            <p className="text-[10px] uppercase tracking-widest opacity-90">
              {idCard.subtitle || 'STUDENT IDENTIFICATION CARD'}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-white/20">
          STUDENT
        </span>
      </div>

      {/* Body */}
      <div
        className={`flex-1 px-5 py-4 flex items-center gap-5 relative z-10 ${
          isModern ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <IdPhotoBox
          photoUrl={state.studentPhotoUrl}
          name={student.name}
          shape={idCardStyle.photoShape}
          position={idCardStyle.photoPosition}
        />

        <div className="flex-1 min-w-0 space-y-1.5 text-xs">
          <div>
            <p
              className={`text-[9px] uppercase font-bold tracking-wider ${
                isMinimal ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Cardholder Name
            </p>
            <p className="text-base font-bold truncate">{student.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p
                className={`text-[9px] uppercase font-bold ${
                  isMinimal ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Student ID
              </p>
              <p className="font-mono font-bold text-xs">{student.studentId}</p>
            </div>
            <div>
              <p
                className={`text-[9px] uppercase font-bold ${
                  isMinimal ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Major
              </p>
              <p className="font-semibold truncate">{student.major}</p>
            </div>
          </div>

          <div>
            <p
              className={`text-[9px] uppercase font-bold ${
                isMinimal ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Faculty / College
            </p>
            <p className="font-medium truncate">{student.college}</p>
          </div>

          <div className="flex items-center gap-5 pt-1 text-[11px]">
            <div>
              <span className={isMinimal ? 'text-slate-400' : 'text-slate-500'}>
                Issued:{' '}
              </span>
              <span className="font-semibold">{idCard.issueDate}</span>
            </div>
            <div>
              <span className={isMinimal ? 'text-slate-400' : 'text-slate-500'}>
                Valid Until:{' '}
              </span>
              <span className="font-semibold">{idCard.validUntil}</span>
            </div>
          </div>
        </div>

        {idCardStyle.showQrCode && (
          <div className="self-end shrink-0">
            <QrCodeSvg value={`${university.website}/id/${student.studentId}`} size={52} />
          </div>
        )}
      </div>

      {/* Bottom Accent Strip */}
      <div
        style={{ backgroundColor: idCardStyle.primaryColor }}
        className="h-2.5 w-full relative z-10"
      />
    </div>
  );
};

export const StudentIdBack: React.FC<{ state: DocumentMakerState }> = ({
  state,
}) => {
  const { idCardStyle, student, university } = state;
  const isMinimal = idCardStyle.layout === 'minimal';

  return (
    <div
      className={`w-[540px] h-[340px] rounded-2xl overflow-hidden shadow-md relative flex flex-col justify-between border ${
        isMinimal
          ? 'bg-slate-900 text-slate-100 border-slate-700'
          : 'bg-white text-slate-900 border-slate-300'
      }`}
    >
      {/* Magnetic Stripe */}
      <div className="w-full h-11 bg-slate-950 mt-4" />

      <div className="px-6 py-3 flex-1 flex flex-col justify-between text-[11px]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div>
              <p
                className={`text-[9px] uppercase font-bold tracking-wider ${
                  isMinimal ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Cardholder Address
              </p>
              <p className="font-medium">{student.address}</p>
            </div>
            <p className={isMinimal ? 'text-slate-400 text-[10px]' : 'text-slate-600 text-[10px]'}>
              This card is the property of {university.name}. If found, please return to
              the Registrar or Campus Security at {university.address}.
            </p>
          </div>
          {idCardStyle.showSealOnId && (
            <UniversityLogo
              logoUrl={state.logoUrl}
              universityName={university.name}
              accentColor={idCardStyle.primaryColor}
              size={44}
              logoShape={state.documentStyle.logoShape}
            />
          )}
        </div>

        <div className="flex items-end justify-between gap-4 pt-2 border-t border-slate-200/60">
          <div>
            <SignatureRender
              signatureUrl={state.personSignatureUrl}
              fallbackName={student.name}
              className={getSignatureFontClass(idCardStyle.signatureFont)}
              imgHeightClass="h-8"
            />
            <p
              className={`text-[9px] uppercase tracking-wider border-t pt-0.5 ${
                isMinimal
                  ? 'border-slate-600 text-slate-400'
                  : 'border-slate-400 text-slate-500'
              }`}
            >
              Cardholder Signature
            </p>
          </div>

          {idCardStyle.showBarcode && (
            <div className="bg-white px-2 py-1 rounded">
              <BarcodeSvg value={student.studentId} height={26} />
            </div>
          )}
        </div>
      </div>

      <div
        style={{ backgroundColor: idCardStyle.secondaryColor }}
        className="h-2 w-full"
      />
    </div>
  );
};
