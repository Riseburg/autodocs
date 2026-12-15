import React from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type {
  DocumentId,
  DocumentMakerState,
  OfficeTab,
  StudentTab,
  TeacherTab,
} from '../types/document';
import { DocumentCard } from './DocumentCard';
import { TuitionStatement } from './templates/student/TuitionStatement';
import { Transcript } from './templates/student/Transcript';
import { CourseSchedule } from './templates/student/CourseSchedule';
import { AdmissionLetter } from './templates/student/AdmissionLetter';
import { EnrollmentCert } from './templates/student/EnrollmentCert';
import { StudentIdBack, StudentIdFront } from './templates/student/StudentIdCard';
import { TeachingCertificate } from './templates/teacher/TeachingCertificate';
import { EmploymentLetter } from './templates/teacher/EmploymentLetter';
import { SalaryStatement } from './templates/teacher/SalaryStatement';
import { ExtraPlaceholder } from './templates/teacher/ExtraPlaceholder';
import { FacultyIdBack, FacultyIdFront } from './templates/teacher/FacultyIdCard';
import { JobOfferLetter } from './templates/office/JobOfferLetter';
import { NocLetter } from './templates/office/NocLetter';
import { RecommendationLetter } from './templates/office/RecommendationLetter';
import { OfficeIdCardBack, OfficeIdCardFront } from './templates/office/OfficeIdCard';

export interface ExportableDocDescriptor {
  id: DocumentId;
  title: string;
  shortLabel: string;
  filename: string;
  isIdCard: boolean;
  baseWidth: number;
  baseHeight: number;
  render: () => React.ReactNode;
}

export function getActiveModeDocs(state: DocumentMakerState): ExportableDocDescriptor[] {
  if (state.mode === 'student') {
    return [
      {
        id: 'tuition',
        title: 'Tuition Statement',
        shortLabel: 'Tuition',
        filename: 'Tuition_Statement',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <TuitionStatement state={state} />,
      },
      {
        id: 'transcript',
        title: 'Transcript',
        shortLabel: 'Transcript',
        filename: 'Academic_Transcript',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <Transcript state={state} />,
      },
      {
        id: 'schedule',
        title: 'Course Schedule',
        shortLabel: 'Schedule',
        filename: 'Course_Schedule',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <CourseSchedule state={state} />,
      },
      {
        id: 'admission',
        title: 'Admission Letter',
        shortLabel: 'Admission',
        filename: 'Admission_Letter',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <AdmissionLetter state={state} />,
      },
      {
        id: 'enrollment',
        title: 'Enrollment Cert',
        shortLabel: 'Enrollment',
        filename: 'Enrollment_Certificate',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <EnrollmentCert state={state} />,
      },
      {
        id: 'student-id-front',
        title: 'Student ID (Front)',
        shortLabel: 'ID Front',
        filename: 'Student_ID_Front',
        isIdCard: true,
        baseWidth: 540,
        baseHeight: 340,
        render: () => <StudentIdFront state={state} />,
      },
      {
        id: 'student-id-back',
        title: 'Student ID (Back)',
        shortLabel: 'ID Back',
        filename: 'Student_ID_Back',
        isIdCard: true,
        baseWidth: 540,
        baseHeight: 340,
        render: () => <StudentIdBack state={state} />,
      },
    ];
  }

  if (state.mode === 'office') {
    return [
      {
        id: 'job-offer',
        title: 'Job Offer Letter',
        shortLabel: 'Job Offer',
        filename: 'Job_Offer_Letter',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <JobOfferLetter state={state} />,
      },
      {
        id: 'noc-letter',
        title: 'NOC Letter',
        shortLabel: 'NOC',
        filename: 'NOC_Letter',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <NocLetter state={state} />,
      },
      {
        id: 'recommendation',
        title: 'Recommendation Letter',
        shortLabel: 'Recommendation',
        filename: 'Recommendation_Letter',
        isIdCard: false,
        baseWidth: 816,
        baseHeight: 1056,
        render: () => <RecommendationLetter state={state} />,
      },
      {
        id: 'office-id-front',
        title: 'Office ID (Front)',
        shortLabel: 'ID Front',
        filename: 'Office_ID_Front',
        isIdCard: true,
        baseWidth: 340,
        baseHeight: 540,
        render: () => <OfficeIdCardFront state={state} />,
      },
      {
        id: 'office-id-back',
        title: 'Office ID (Back)',
        shortLabel: 'ID Back',
        filename: 'Office_ID_Back',
        isIdCard: true,
        baseWidth: 340,
        baseHeight: 540,
        render: () => <OfficeIdCardBack state={state} />,
      },
    ];
  }

  return [
    {
      id: 'certificate',
      title: 'Teaching Certificate',
      shortLabel: 'Certificate',
      filename: 'Teaching_Certificate',
      isIdCard: false,
      baseWidth: 816,
      baseHeight: 1056,
      render: () => <TeachingCertificate state={state} />,
    },
    {
      id: 'employment',
      title: 'Employment Letter',
      shortLabel: 'Employment',
      filename: 'Employment_Letter',
      isIdCard: false,
      baseWidth: 816,
      baseHeight: 1056,
      render: () => <EmploymentLetter state={state} />,
    },
    {
      id: 'salary',
      title: 'Salary Statement',
      shortLabel: 'Salary',
      filename: 'Salary_Statement',
      isIdCard: false,
      baseWidth: 816,
      baseHeight: 1056,
      render: () => <SalaryStatement state={state} />,
    },
    {
      id: 'faculty-id-front',
      title: 'Faculty ID (Front)',
      shortLabel: 'ID Front',
      filename: 'Faculty_ID_Front',
      isIdCard: true,
      baseWidth: 540,
      baseHeight: 340,
      render: () => <FacultyIdFront state={state} />,
    },
    {
      id: 'faculty-id-back',
      title: 'Faculty ID (Back)',
      shortLabel: 'ID Back',
      filename: 'Faculty_ID_Back',
      isIdCard: true,
      baseWidth: 540,
      baseHeight: 340,
      render: () => <FacultyIdBack state={state} />,
    },
  ];
}

interface CanvasWorkspaceProps {
  state: DocumentMakerState;
  allDocs: ExportableDocDescriptor[];
  isExporting: boolean;
  registerExportRef: (id: DocumentId, el: HTMLDivElement | null) => void;
  onStudentTabChange: (tab: StudentTab) => void;
  onTeacherTabChange: (tab: TeacherTab) => void;
  onOfficeTabChange: (tab: OfficeTab) => void;
  onZoomChange: (nextZoom: number) => void;
  onDownloadSingle: (id: DocumentId, filename: string) => void;
  onDownloadSinglePdf: (id: DocumentId, filename: string) => void;
}

export const CanvasWorkspace: React.FC<CanvasWorkspaceProps> = ({
  state,
  allDocs,
  isExporting,
  registerExportRef,
  onStudentTabChange,
  onTeacherTabChange,
  onOfficeTabChange,
  onZoomChange,
  onDownloadSingle,
  onDownloadSinglePdf,
}) => {
  const isStudent = state.mode === 'student';
  const isOffice = state.mode === 'office';

  const visibleDocs = allDocs.filter((doc) => {
    if (isStudent) {
      if (state.studentTab === 'standard') {
        return doc.id === 'tuition' || doc.id === 'transcript' || doc.id === 'schedule';
      }
      if (state.studentTab === 'extra') {
        return doc.id === 'admission' || doc.id === 'enrollment';
      }
      return doc.id === 'student-id-front' || doc.id === 'student-id-back';
    }
    if (isOffice) {
      if (state.officeTab === 'letters') {
        return (
          doc.id === 'job-offer' ||
          doc.id === 'noc-letter' ||
          doc.id === 'recommendation'
        );
      }
      return doc.id === 'office-id-front' || doc.id === 'office-id-back';
    }
    if (state.teacherTab === 'core') {
      return doc.id === 'certificate' || doc.id === 'employment' || doc.id === 'salary';
    }
    if (state.teacherTab === 'extra') {
      return false;
    }
    return doc.id === 'faculty-id-front' || doc.id === 'faculty-id-back';
  });

  const studentTabs: { id: StudentTab; label: string }[] = [
    { id: 'standard', label: 'Standard Documents (3)' },
    { id: 'extra', label: 'Extra Documents (2)' },
    { id: 'id', label: 'Student ID Card' },
  ];

  const teacherTabs: { id: TeacherTab; label: string }[] = [
    { id: 'core', label: 'Core Documents (3)' },
    { id: 'extra', label: 'Extra Documents' },
    { id: 'id', label: 'Faculty ID Card' },
  ];

  const officeTabs: { id: OfficeTab; label: string }[] = [
    { id: 'letters', label: 'Office Letters (3)' },
    { id: 'id', label: 'Office ID Card' },
  ];

  return (
    <main className="flex-1 relative canvas-dot-grid overflow-auto flex flex-col">
      {/* Floating Frosted Tab Bar */}
      <div className="sticky top-4 z-20 flex justify-center pointer-events-none px-4">
        <div
          role="tablist"
          aria-label="Canvas Selection"
          className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/80 shadow-xl"
        >
          {isStudent
            ? studentTabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={state.studentTab === t.id}
                  onClick={() => onStudentTabChange(t.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    state.studentTab === t.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  {t.label}
                </button>
              ))
            : isOffice
              ? officeTabs.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    type="button"
                    aria-selected={state.officeTab === t.id}
                    onClick={() => onOfficeTabChange(t.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      state.officeTab === t.id
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                    }`}
                  >
                    {t.label}
                  </button>
                ))
              : teacherTabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={state.teacherTab === t.id}
                  onClick={() => onTeacherTabChange(t.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    state.teacherTab === t.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  {t.label}
                </button>
              ))}
        </div>
      </div>

      {/* Document Previews */}
      <div className="flex-1 p-8 pt-10 pb-24 flex flex-wrap items-start justify-center gap-8">
        {!isStudent && state.teacherTab === 'extra' ? (
          <ExtraPlaceholder />
        ) : (
          visibleDocs.map((doc) => (
            <DocumentCard
              key={doc.id}
              id={doc.id}
              title={doc.title}
              filename={doc.filename}
              zoom={state.zoom}
              baseWidth={doc.baseWidth}
              baseHeight={doc.baseHeight}
              isExporting={isExporting}
              onDownload={onDownloadSingle}
              onDownloadPdf={onDownloadSinglePdf}
            >
              {doc.render()}
            </DocumentCard>
          ))
        )}
      </div>

      {/* Floating Bottom-Right Zoom Bar */}
      <div className="fixed bottom-5 right-5 z-20 flex items-center gap-1 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-1.5 shadow-xl">
        <button
          type="button"
          aria-label="Zoom Out"
          disabled={state.zoom <= 20}
          onClick={() => onZoomChange(Math.max(20, state.zoom - 10))}
          className="p-1.5 rounded-lg bg-purple-600/80 hover:bg-purple-500 text-white disabled:opacity-40 transition cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span
          data-testid="zoom-value"
          className="px-2.5 text-xs font-mono font-bold text-slate-200 min-w-[48px] text-center"
        >
          {state.zoom}%
        </span>
        <button
          type="button"
          aria-label="Zoom In"
          disabled={state.zoom >= 190}
          onClick={() => onZoomChange(Math.min(190, state.zoom + 10))}
          className="p-1.5 rounded-lg bg-purple-600/80 hover:bg-purple-500 text-white disabled:opacity-40 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          aria-label="Reset Zoom"
          onClick={() => onZoomChange(55)}
          title="Reset to 55%"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer ml-0.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Hidden 1:1 Unscaled Offscreen Nodes for Crisp Exports */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-20000px',
          top: 0,
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        {allDocs.map((doc) => (
          <div
            key={`export-${doc.id}`}
            ref={(el) => registerExportRef(doc.id, el)}
            style={{ width: doc.baseWidth, height: doc.baseHeight }}
          >
            {doc.render()}
          </div>
        ))}
      </div>
    </main>
  );
};
