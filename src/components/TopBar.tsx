import React from 'react';
import {
  Archive,
  Briefcase,
  Columns,
  Download,
  FileText,
  GraduationCap,
  LayoutGrid,
  Loader2,
  UserCheck,
} from 'lucide-react';
import type { AppMode, DocumentId } from '../types/document';

export interface SingleExportItem {
  id: DocumentId;
  shortLabel: string;
  filename: string;
}

interface TopBarProps {
  mode: AppMode;
  includeIdInBundle: boolean;
  isExporting: boolean;
  singleItems: SingleExportItem[];
  onModeChange: (mode: AppMode) => void;
  onToggleIncludeId: (value: boolean) => void;
  onStitch: (layout: 'grid' | 'horizontal') => void;
  onDownloadZip: () => void;
  onDownloadBundlePdf: () => void;
  onDownloadSingle: (id: DocumentId, filename: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  includeIdInBundle,
  isExporting,
  singleItems,
  onModeChange,
  onToggleIncludeId,
  onStitch,
  onDownloadZip,
  onDownloadBundlePdf,
  onDownloadSingle,
}) => {
  return (
    <header className="w-full bg-[#151821] border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 shrink-0 z-30">
      {/* Mode */}
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
          Mode:
        </span>
        <button
          type="button"
          onClick={() => onModeChange('student')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
            mode === 'student'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Student
        </button>
        <button
          type="button"
          onClick={() => onModeChange('teacher')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
            mode === 'teacher'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          Teacher
        </button>
        <button
          type="button"
          onClick={() => onModeChange('office')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
            mode === 'office'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          Office
        </button>
      </div>

      <div className="h-5 w-px bg-slate-800 hidden sm:block" />

      {/* Stitch */}
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
          Stitch:
        </span>
        <button
          type="button"
          disabled={isExporting}
          onClick={() => onStitch('grid')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition disabled:opacity-50 cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-purple-400" />
          Grid
        </button>
        <button
          type="button"
          disabled={isExporting}
          onClick={() => onStitch('horizontal')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition disabled:opacity-50 cursor-pointer"
        >
          <Columns className="w-3.5 h-3.5 text-purple-400" />
          Horizontal
        </button>
      </div>

      <div className="h-5 w-px bg-slate-800 hidden sm:block" />

      {/* ZIP */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          ZIP:
        </span>
        <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeIdInBundle}
            onChange={(e) => onToggleIncludeId(e.target.checked)}
            className="rounded border-slate-600 bg-slate-800 text-blue-600 focus:ring-blue-500"
          />
          +ID Card
        </label>
        <button
          type="button"
          disabled={isExporting}
          onClick={onDownloadZip}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition disabled:opacity-50 cursor-pointer"
        >
          {isExporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Archive className="w-3.5 h-3.5" />
          )}
          Download ZIP
        </button>
        <button
          type="button"
          disabled={isExporting}
          onClick={onDownloadBundlePdf}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition disabled:opacity-50 cursor-pointer"
        >
          {isExporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FileText className="w-3.5 h-3.5" />
          )}
          Download PDF
        </button>
      </div>

      <div className="h-5 w-px bg-slate-800 hidden lg:block" />

      {/* Single Quick-Export Pills (wrap cleanly, never clip) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-0.5">
          Single:
        </span>
        {singleItems.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={isExporting}
            onClick={() => onDownloadSingle(item.id, item.filename)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3 h-3 text-sky-400" />
            {item.shortLabel}
          </button>
        ))}
      </div>
    </header>
  );
};
