import React, { useEffect, useId, useState } from 'react';
import type { LogoShape, SealMode, SealStyle } from '../../../types/document';
import { getSealPalette } from '../../../utils/svgHelpers';
import { processSealRgba } from '../../../utils/sealProcessor';

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return [30, 58, 138];
}

function getUniversityMonogram(universityName: string): string {
  return (
    universityName
      .split(/\s+/)
      .filter((w) => w.length > 2 && w.toLowerCase() !== 'of' && w.toLowerCase() !== 'at')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'U'
  );
}

interface OfficialSealProps {
  universityName: string;
  sealStyle: SealStyle;
  sealMode?: SealMode;
  sealCropEmblem?: boolean;
  sealRing?: boolean;
  brandColor?: string;
  website?: string;
  institutionCode?: string;
  logoUrl?: string | null;
  label?: string;
  size?: number;
}

export const OfficialSeal: React.FC<OfficialSealProps> = ({
  universityName,
  sealStyle,
  sealMode = 'stamp',
  sealCropEmblem = true,
  sealRing = true,
  brandColor = '#1e3a8a',
  website = '',
  institutionCode = '',
  logoUrl = null,
  label = 'REGISTRAR',
  size = 96,
}) => {
  const uid = useId().replace(/:/g, '');
  const palette = getSealPalette(sealStyle, brandColor);
  const [processedLogoUrl, setProcessedLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!logoUrl || !palette) {
      setProcessedLogoUrl(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth || 128;
      const h = img.naturalHeight || 128;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const result = processSealRgba(
        { data: imgData.data, width: w, height: h },
        {
          mode: sealMode,
          cropEmblem: sealCropEmblem,
          ring: false,
          transparent: true,
          inkColor: hexToRgbTuple(palette.stroke),
        },
      );
      const outCanvas = document.createElement('canvas');
      outCanvas.width = result.width;
      outCanvas.height = result.height;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) return;
      const outImg = outCtx.createImageData(result.width, result.height);
      outImg.data.set(result.data);
      outCtx.putImageData(outImg, 0, 0);
      if (!cancelled) {
        setProcessedLogoUrl(outCanvas.toDataURL('image/png'));
      }
    };
    img.src = logoUrl;
    return () => {
      cancelled = true;
    };
  }, [logoUrl, sealMode, sealCropEmblem, palette?.stroke]);

  if (!palette) return null;

  const upper = universityName.toUpperCase();
  const displayName = upper.length > 34 ? `${upper.slice(0, 32)}…` : upper;
  const cleanSite = website.replace(/^www\./i, '').toUpperCase().slice(0, 18);
  const cleanCode = institutionCode.trim().toUpperCase().slice(0, 8);
  const bottomText = cleanCode && cleanSite
    ? `CODE ${cleanCode} • ${cleanSite}`
    : cleanSite
      ? `REGISTRAR • ${cleanSite}`
      : cleanCode
        ? `INST CODE ${cleanCode} • REGISTRAR`
        : 'OFFICE OF THE REGISTRAR';
  const topArcId = `seal-top-${uid}`;
  const bottomArcId = `seal-bot-${uid}`;
  const monogram = getUniversityMonogram(universityName);

  return (
    <div
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center select-none pointer-events-none shrink-0"
      aria-label={label}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="block w-full h-full"
      >
        <defs>
          <path id={topArcId} d="M 18,60 A 42,42 0 1,1 102,60" fill="none" />
          <path id={bottomArcId} d="M 18,62 A 42,42 0 0,0 102,62" fill="none" />
        </defs>
        {/* 3 Concentric Rings */}
        <circle
          cx="60"
          cy="60"
          r="56"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.5"
        />
        <circle
          cx="60"
          cy="60"
          r="51"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.9"
          strokeDasharray="2 1.5"
        />
        <circle
          cx="60"
          cy="60"
          r="32"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.4"
        />
        {sealRing && (
          <circle
            cx="60"
            cy="60"
            r="28.5"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="0.6"
            strokeDasharray="1.2 1.6"
            opacity="0.7"
          />
        )}
        {/* Separator Stars */}
        <text x="14" y="63" textAnchor="middle" fill={palette.text} fontSize="6">
          ★
        </text>
        <text x="106" y="63" textAnchor="middle" fill={palette.text} fontSize="6">
          ★
        </text>
        {/* Top & Bottom Curved Serif Lettering */}
        <text
          fill={palette.text}
          fontSize={displayName.length > 26 ? '5.4' : '6.1'}
          fontWeight="700"
          fontFamily="Merriweather, Georgia, serif"
          letterSpacing="1"
        >
          <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
            {displayName}
          </textPath>
        </text>
        <text
          fill={palette.text}
          fontSize={bottomText.length > 24 ? '4.6' : '5.1'}
          fontWeight="700"
          fontFamily="Merriweather, Georgia, serif"
          letterSpacing="1"
        >
          <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
            {bottomText}
          </textPath>
        </text>
        {/* Engraved label inside inner ring when university logo emblem is shown */}
        {logoUrl ? (
          <text
            x="60"
            y="81"
            textAnchor="middle"
            fill={palette.text}
            fontSize="4.4"
            fontWeight="800"
            fontFamily="Merriweather, Georgia, serif"
            letterSpacing="0.8"
          >
            {label.slice(0, 14)}
          </text>
        ) : (
          <>
            <path
              d="M 46,42 L 74,42 L 74,58 C 74,70 60,79 60,79 C 60,79 46,70 46,58 Z"
              fill={palette.fill}
              stroke={palette.stroke}
              strokeWidth="1.2"
            />
            <text
              x="60"
              y="57"
              textAnchor="middle"
              fill={palette.text}
              fontSize="11"
              fontWeight="800"
              fontFamily="Merriweather, Georgia, serif"
            >
              {monogram}
            </text>
            <text
              x="60"
              y="68"
              textAnchor="middle"
              fill={palette.text}
              fontSize="4.6"
              fontWeight="800"
              letterSpacing="0.7"
            >
              {label.slice(0, 14)}
            </text>
          </>
        )}
      </svg>

      {logoUrl && (
        <div
          style={{
            width: Math.round(size * 0.36),
            height: Math.round(size * 0.36),
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -54%)',
          }}
          className="absolute flex items-center justify-center overflow-hidden"
        >
          <img
            src={processedLogoUrl ?? logoUrl}
            alt={`${universityName} seal emblem`}
            className="w-full h-full object-contain opacity-90 mix-blend-multiply"
          />
        </div>
      )}
    </div>
  );
};

interface SecurityWatermarkProps {
  universityName: string;
  website?: string;
  logoUrl?: string | null;
  brandColor?: string;
  show?: boolean;
}

export const SecurityWatermark: React.FC<SecurityWatermarkProps> = ({
  universityName,
  website = '',
  logoUrl = null,
  brandColor = '#1e3a8a',
  show = true,
}) => {
  if (!show) return null;
  const monogram = getUniversityMonogram(universityName);
  const microLine = `${universityName.toUpperCase()} • OFFICIAL ACADEMIC RECORD • ${
    website ? website.toUpperCase() : 'AUTHENTICATED'
  }`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden flex flex-col justify-between items-center z-0"
    >
      {/* Top Security Microtext Rule */}
      <div
        style={{ color: brandColor }}
        className="w-full text-center text-[6px] tracking-[0.22em] font-semibold opacity-[0.18] pt-3 px-8 truncate"
      >
        {microLine}
      </div>

      {/* Centered Archival Crest / Logo Watermark */}
      <div className="flex flex-col items-center justify-center opacity-[0.045]">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt=""
            className="w-72 h-72 object-contain grayscale"
          />
        ) : (
          <div
            style={{ borderColor: brandColor, color: brandColor }}
            className="w-72 h-72 rounded-full border-[6px] border-double flex flex-col items-center justify-center p-6 text-center"
          >
            <span className="font-doc-serif text-6xl font-bold tracking-wider">
              {monogram}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] mt-2">
              {universityName.slice(0, 28)}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Security Microtext Rule */}
      <div
        style={{ color: brandColor }}
        className="w-full text-center text-[6px] tracking-[0.22em] font-semibold opacity-[0.18] pb-3 px-8 truncate"
      >
        {microLine}
      </div>
    </div>
  );
};

interface UniversityLogoProps {
  logoUrl: string | null;
  universityName: string;
  accentColor?: string;
  size?: number;
  logoShape?: LogoShape;
}

export const UniversityLogo: React.FC<UniversityLogoProps> = ({
  logoUrl,
  universityName,
  accentColor = '#1e3a8a',
  size = 48,
  logoShape = 'auto',
}) => {
  const [autoShape, setAutoShape] = useState<'circle' | 'square' | 'wide'>('square');

  if (logoUrl) {
    const resolvedShape = logoShape === 'auto' ? autoShape : logoShape;

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      if (!img.naturalWidth || !img.naturalHeight) return;
      const ratio = img.naturalWidth / img.naturalHeight;
      if (ratio > 1.18) {
        setAutoShape('wide');
      } else if (ratio < 0.85) {
        setAutoShape('square');
      } else {
        setAutoShape('circle');
      }
    };

    if (resolvedShape === 'wide') {
      return (
        <img
          src={logoUrl}
          alt={`${universityName} logo`}
          onLoad={handleLoad}
          style={{ height: size, maxWidth: Math.round(size * 2.8) }}
          className="w-auto object-contain shrink-0 drop-shadow-[0_0_1.5px_rgba(15,23,42,0.5)]"
        />
      );
    }

    const boxClass =
      resolvedShape === 'circle'
        ? 'rounded-full bg-white p-0.5 border border-slate-200'
        : 'rounded-lg bg-white/90 p-0.5';

    return (
      <img
        src={logoUrl}
        alt={`${universityName} logo`}
        onLoad={handleLoad}
        style={{ width: size, height: size }}
        className={`object-contain shrink-0 drop-shadow-[0_0_1.5px_rgba(15,23,42,0.5)] ${boxClass}`}
      />
    );
  }

  const initials = universityName
    .split(/\s+/)
    .filter((w) => w.length > 2 && w.toLowerCase() !== 'of' && w.toLowerCase() !== 'at')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'U';

  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: accentColor,
      }}
      className="rounded-full flex items-center justify-center text-white font-serif font-bold border-2 border-white/80 shadow-sm shrink-0"
    >
      <span style={{ fontSize: Math.round(size * 0.36) }}>{initials}</span>
    </div>
  );
};
