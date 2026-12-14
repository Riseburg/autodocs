import React from 'react';
import { ClipboardList } from 'lucide-react';

export const ExtraPlaceholder: React.FC = () => {
  return (
    <div className="w-[540px] rounded-2xl border border-slate-700/80 bg-[#181b23] text-slate-200 p-10 text-center shadow-lg">
      <div className="w-12 h-12 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mx-auto mb-4">
        <ClipboardList className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-white">
        Additional Teacher Documents
      </h3>
      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
        Coming soon: Performance reviews, teaching schedules, and sabbatical
        approvals. This panel is UI-only and excluded from PNG/ZIP exports.
      </p>
    </div>
  );
};
