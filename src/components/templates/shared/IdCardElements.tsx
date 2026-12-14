import React from 'react';
import type { PhotoPosition, PhotoShape, SignatureFont } from '../../../types/document';
import { generateBarcodeBars, generateQrMatrix } from '../../../utils/svgHelpers';

export const BarcodeSvg: React.FC<{ value: string; height?: number }> = ({
  value,
  height = 30,
}) => {
  const bars = generateBarcodeBars(value);
  let x = 0;
  const rects: { x: number; w: number; dark: boolean }[] = [];
  bars.forEach((w, idx) => {
    rects.push({ x, w, dark: idx % 2 === 0 });
    x += w;
  });

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${x} ${height}`}
        className="w-full max-w-[190px]"
        style={{ height }}
        preserveAspectRatio="none"
        aria-label={`Barcode ${value}`}
      >
        <rect x={0} y={0} width={x} height={height} fill="#ffffff" />
        {rects
          .filter((r) => r.dark)
          .map((r, idx) => (
            <rect key={idx} x={r.x} y={0} width={r.w} height={height} fill="#0f172a" />
          ))}
      </svg>
      <span className="text-[9px] font-mono tracking-widest text-slate-600 mt-0.5">
        {value}
      </span>
    </div>
  );
};

export const QrCodeSvg: React.FC<{ value: string; size?: number }> = ({
  value,
  size = 54,
}) => {
  const matrix = generateQrMatrix(value, 21);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 21 21"
      className="bg-white p-1 rounded border border-slate-200"
      aria-label="Verification QR code"
    >
      {matrix.map((row, r) =>
        row.map((cell, c) =>
          cell ? (
            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" />
          ) : null,
        ),
      )}
    </svg>
  );
};

export function getPhotoShapeClass(shape: PhotoShape): string {
  switch (shape) {
    case 'square':
      return 'rounded-none';
    case 'rounded':
      return 'rounded-xl';
    case 'circle':
      return 'rounded-full';
  }
}

export function getSignatureFontClass(font: SignatureFont): string {
  switch (font) {
    case 'cursive':
      return 'font-signature-cursive text-2xl';
    case 'serif':
      return 'font-signature-serif text-base';
    case 'sans':
      return 'font-signature-sans text-sm uppercase';
  }
}

export const SignatureRender: React.FC<{
  signatureUrl: string | null;
  fallbackName: string;
  className?: string;
  imgHeightClass?: string;
}> = ({
  signatureUrl,
  fallbackName,
  className = 'font-signature-cursive text-3xl text-slate-900',
  imgHeightClass = 'h-10',
}) => {
  if (signatureUrl) {
    return (
      <img
        src={signatureUrl}
        alt={`${fallbackName} signature`}
        className={`${imgHeightClass} max-w-[180px] object-contain object-left`}
      />
    );
  }
  return <p className={className}>{fallbackName}</p>;
};

export const IdPhotoBox: React.FC<{
  photoUrl: string | null;
  name: string;
  shape: PhotoShape;
  position?: PhotoPosition;
  className?: string;
}> = ({ photoUrl, name, shape, position = 'top', className = '' }) => {
  const shapeClass = getPhotoShapeClass(shape);
  const objPosClass = position === 'top' ? 'object-top' : 'object-center';
  return (
    <div
      className={`w-[108px] h-[136px] bg-slate-100 border-2 border-slate-300 overflow-hidden flex flex-col items-center justify-center shrink-0 ${shapeClass} ${className}`}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={name}
          className={`w-full h-full object-cover ${objPosClass}`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-slate-400 text-center px-2">
          <div className="w-11 h-11 rounded-full bg-slate-300/80 mb-1.5" />
          <div className="w-16 h-6 rounded-t-full bg-slate-300/80" />
          <span className="text-[9px] font-semibold tracking-wider text-slate-500 mt-1">
            3×4 PHOTO
          </span>
        </div>
      )}
    </div>
  );
};
