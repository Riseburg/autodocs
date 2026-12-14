import React from 'react';
import { Download, FileText } from 'lucide-react';
import type { DocumentId } from '../types/document';

interface DocumentCardProps {
  id: DocumentId;
  title: string;
  filename: string;
  zoom: number;
  baseWidth: number;
  baseHeight: number;
  isExporting: boolean;
  onDownload: (id: DocumentId, filename: string) => void;
  onDownloadPdf: (id: DocumentId, filename: string) => void;
  children: React.ReactNode;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  id,
  title,
  filename,
  zoom,
  baseWidth,
  baseHeight,
  isExporting,
  onDownload,
  onDownloadPdf,
  children,
}) => {
  const scale = zoom / 100;
  const scaledWidth = Math.round(baseWidth * scale);
  const scaledHeight = Math.round(baseHeight * scale);

  return (
    <div className="flex flex-col items-start shrink-0">
      {/* Card Header Badge + Direct Download PNG / PDF Buttons */}
      <div className="flex items-center justify-between w-full mb-2 gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-800/90 border border-slate-700 text-[11px] font-semibold text-slate-200 shadow-sm">
          {title}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => onDownload(id, filename)}
            aria-label={`Download PNG ${title}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            Download PNG
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={() => onDownloadPdf(id, filename)}
            aria-label={`Download PDF ${title}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <FileText className="w-3 h-3" />
            PDF
          </button>
        </div>
      </div>

      {/* Scaled Preview Wrapper */}
      <div
        style={{ width: scaledWidth, height: scaledHeight }}
        className="relative overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10 bg-white"
      >
        <div
          style={{
            width: baseWidth,
            height: baseHeight,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
