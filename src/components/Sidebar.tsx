import React, { useState } from 'react';
import { Globe, Loader2, RefreshCw, Shuffle, Sparkles, Upload, X } from 'lucide-react';
import type {
  DocumentMakerState,
  IdCardLayout,
  LogoShape,
  PhotoPosition,
  PhotoShape,
  SealStyle,
  SignatureFont,
} from '../types/document';
import { US_UNIVERSITIES, generateContextualId } from '../data/usCurriculum';
import { processUploadedImage } from '../utils/imageProcessing';

interface SidebarProps {
  state: DocumentMakerState;
  isGrabbing: boolean;
  needsCurriculumUrl: boolean;
  grabStatus: { type: 'success' | 'error'; message: string } | null;
  onChange: (updater: (prev: DocumentMakerState) => DocumentMakerState) => void;
  onRandomize: () => void;
  onRegenerateRecords: () => void;
  onGrabUniversity: (url: string) => void;
  onGrabCurriculum: (curriculumUrl: string) => void;
  onGrabFaculty: (facultyUrl: string) => void;
}

const COLOR_SWATCHES = [
  '#bf5700',
  '#00274c',
  '#003057',
  '#0f766e',
  '#7c3aed',
  '#be123c',
  '#1d4ed8',
  '#111827',
];

const InputField: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  onQuickRandomize?: () => void;
}> = ({ id, label, value, onChange, onQuickRandomize }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-[11px] font-medium text-slate-400 mb-1"
    >
      {label}
    </label>
    <div className="flex gap-1.5">
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-blue-500 transition"
      />
      {onQuickRandomize && (
        <button
          type="button"
          onClick={onQuickRandomize}
          title={`Randomize ${label}`}
          aria-label={`Randomize ${label}`}
          className="px-2 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer shrink-0"
        >
          <Shuffle className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  </div>
);

const ComboField: React.FC<{
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}> = ({ id, label, value, options, onChange }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-[11px] font-medium text-slate-400 mb-1"
    >
      {label}
    </label>
    <div className="grid grid-cols-2 gap-1.5">
      <select
        aria-label={`${label} options`}
        value={options.includes(value) ? value : '__custom__'}
        onChange={(e) => {
          if (e.target.value !== '__custom__') {
            onChange(e.target.value);
          }
        }}
        className="w-full rounded-md bg-[#0f1117] border border-slate-700/80 px-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value="__custom__">Custom…</option>
      </select>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Custom ${label.toLowerCase()}`}
        className="w-full rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-blue-500 transition"
      />
    </div>
  </div>
);

const ImageUploadField: React.FC<{
  label: string;
  value: string | null;
  maxDimension?: number;
  stripWhiteBackground?: boolean;
  onUpload: (dataUrl: string) => void;
  onClear: () => void;
}> = ({
  label,
  value,
  maxDimension = 512,
  stripWhiteBackground = false,
  onUpload,
  onClear,
}) => {
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const processed = await processUploadedImage(file, {
      maxDimension,
      stripWhiteBackground,
    });
    onUpload(processed);
    e.target.value = '';
  };

  return (
    <div className="flex items-center justify-between gap-2 bg-[#0f1117] border border-slate-700/80 rounded-md p-2">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium text-slate-300 truncate">{label}</p>
        <p className="text-[10px] text-slate-500">
          {value ? 'Custom image loaded' : 'Using default'}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {value && (
          <button
            type="button"
            onClick={onClear}
            title={`Clear ${label}`}
            className="p-1 rounded bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-slate-200 cursor-pointer border border-slate-700">
          <Upload className="w-3 h-3" />
          Upload
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  state,
  isGrabbing,
  needsCurriculumUrl,
  grabStatus,
  onChange,
  onRandomize,
  onRegenerateRecords,
  onGrabUniversity,
  onGrabCurriculum,
  onGrabFaculty,
}) => {
  const isStudent = state.mode === 'student';
  const isOffice = state.mode === 'office';
  const [uniUrlInput, setUniUrlInput] = useState('');
  const [curriculumUrlInput, setCurriculumUrlInput] = useState('');
  const [facultyUrlInput, setFacultyUrlInput] = useState('');

  return (
    <aside className="w-[340px] shrink-0 bg-[#181b23] border-r border-slate-800 h-full overflow-y-auto p-4 space-y-5">
      {/* Header + Randomize */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-white tracking-wide">Input Data</h2>
        <button
          type="button"
          onClick={onRandomize}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Randomize
        </button>
      </div>

      {/* Auto-Grab from University URL */}
      <div className="rounded-lg bg-[#0f1117] border border-slate-700/80 p-3 space-y-2">
        <label
          htmlFor="auto-grab-url"
          className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-300"
        >
          <Globe className="w-3.5 h-3.5" />
          Auto-Grab University URL
        </label>
        <div className="flex gap-1.5">
          <input
            id="auto-grab-url"
            type="text"
            placeholder="https://www.utexas.edu"
            value={uniUrlInput}
            onChange={(e) => setUniUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && uniUrlInput.trim() && !isGrabbing) {
                onGrabUniversity(uniUrlInput);
              }
            }}
            className="flex-1 min-w-0 rounded-md bg-[#181b23] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
          />
          <button
            type="button"
            disabled={isGrabbing || !uniUrlInput.trim()}
            onClick={() => onGrabUniversity(uniUrlInput)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-50 transition cursor-pointer shrink-0"
          >
            {isGrabbing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              'Grab Info'
            )}
          </button>
        </div>
        {grabStatus && (
          <p
            className={`text-[11px] leading-snug ${
              grabStatus.type === 'error' ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {grabStatus.message}
          </p>
        )}
        {needsCurriculumUrl && (
          <div className="pt-2 mt-2 border-t border-slate-800 space-y-1.5">
            <label
              htmlFor="curriculum-grab-url"
              className="block text-[11px] font-medium text-amber-300 leading-snug"
            >
              Curriculum not found on main site. Paste the curriculum/catalog page URL:
            </label>
            <div className="flex gap-1.5">
              <input
                id="curriculum-grab-url"
                type="text"
                placeholder="https://catalog.utexas.edu/..."
                value={curriculumUrlInput}
                onChange={(e) => setCurriculumUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && curriculumUrlInput.trim() && !isGrabbing) {
                    onGrabCurriculum(curriculumUrlInput);
                  }
                }}
                className="flex-1 min-w-0 rounded-md bg-[#181b23] border border-amber-500/40 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                disabled={isGrabbing || !curriculumUrlInput.trim()}
                onClick={() => onGrabCurriculum(curriculumUrlInput)}
                className="px-2.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold disabled:opacity-50 transition cursor-pointer shrink-0"
              >
                Grab Courses
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 1. University (Parent) */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          1. University Info
        </h3>
        <div>
          <label
            htmlFor="us-preset-select"
            className="block text-[11px] font-medium text-slate-400 mb-1"
          >
            US University Preset
          </label>
          <select
            id="us-preset-select"
            value={
              US_UNIVERSITIES.find((u) => u.name === state.university.name)?.name ??
              'custom'
            }
            onChange={(e) => {
              const preset = US_UNIVERSITIES.find((u) => u.name === e.target.value);
              if (!preset) return;
              onChange((prev) => ({
                ...prev,
                studentIdPattern: null,
                employeeIdPattern: null,
                isStudentIdManual: false,
                isEmployeeIdManual: false,
                university: {
                  name: preset.name,
                  address: preset.address,
                  phone: preset.phone,
                  website: preset.website,
                  institutionCode: preset.institutionCode,
                },
                student: {
                  ...prev.student,
                  college: preset.college,
                  major: preset.major,
                },
                teacher: {
                  ...prev.teacher,
                  college: preset.college,
                  department: preset.department,
                },
                idCardStyle: {
                  ...prev.idCardStyle,
                  primaryColor: preset.primaryColor,
                  secondaryColor: preset.secondaryColor,
                },
              }));
            }}
            className="w-full rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
          >
            {US_UNIVERSITIES.map((u) => (
              <option key={u.name} value={u.name}>
                {u.name}
              </option>
            ))}
            <option value="custom">Custom University</option>
          </select>
        </div>
        <InputField
          id="univ-name"
          label="University Name"
          value={state.university.name}
          onChange={(v) =>
            onChange((p) => ({ ...p, university: { ...p.university, name: v } }))
          }
        />
        <InputField
          id="univ-addr"
          label="University Address"
          value={state.university.address}
          onChange={(v) =>
            onChange((p) => ({ ...p, university: { ...p.university, address: v } }))
          }
        />
        <InputField
          id="univ-code"
          label="Institution Code (CEEB / FAFSA)"
          value={state.university.institutionCode}
          onChange={(v) =>
            onChange((p) => ({
              ...p,
              university: { ...p.university, institutionCode: v },
            }))
          }
        />
      </section>

      <hr className="border-slate-800" />

      {/* 2. Academic / Employment Context (Child of University) */}
      {isOffice ? (
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            2. Office &amp; Employee Info
          </h3>
          <div>
            <label
              htmlFor="office-grab-url"
              className="block text-[11px] font-medium text-slate-400 mb-1"
            >
              Company Website (Auto-Grab)
            </label>
            <div className="flex gap-1.5">
              <input
                id="office-grab-url"
                type="url"
                value={uniUrlInput}
                onChange={(e) => setUniUrlInput(e.target.value)}
                placeholder="https://company.com"
                className="flex-1 min-w-0 rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                disabled={isGrabbing || !uniUrlInput.trim()}
                onClick={() => onGrabUniversity(uniUrlInput)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white shrink-0 cursor-pointer"
              >
                {isGrabbing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Globe className="w-3.5 h-3.5" />
                )}
                Grab
              </button>
            </div>
          </div>
          <InputField
            id="office-company"
            label="Company Name"
            value={state.office.companyName}
            onChange={(v) =>
              onChange((p) => ({ ...p, office: { ...p.office, companyName: v } }))
            }
          />
          <InputField
            id="office-addr"
            label="Company Address"
            value={state.office.companyAddress}
            onChange={(v) =>
              onChange((p) => ({ ...p, office: { ...p.office, companyAddress: v } }))
            }
          />
          <div className="grid grid-cols-2 gap-2">
            <InputField
              id="office-phone"
              label="Company Phone"
              value={state.office.companyPhone}
              onChange={(v) =>
                onChange((p) => ({ ...p, office: { ...p.office, companyPhone: v } }))
              }
            />
            <InputField
              id="office-web"
              label="Website"
              value={state.office.companyWebsite}
              onChange={(v) =>
                onChange((p) => ({ ...p, office: { ...p.office, companyWebsite: v } }))
              }
            />
          </div>
          <InputField
            id="office-emp-name"
            label="Employee Name"
            value={state.office.employeeName}
            onChange={(v) =>
              onChange((p) => ({ ...p, office: { ...p.office, employeeName: v } }))
            }
          />
          <div className="grid grid-cols-2 gap-2">
            <InputField
              id="office-emp-id"
              label="Employee ID"
              value={state.office.employeeId}
              onChange={(v) =>
                onChange((p) => ({ ...p, office: { ...p.office, employeeId: v } }))
              }
            />
            <InputField
              id="office-salary"
              label="Annual Salary"
              value={state.office.salary}
              onChange={(v) =>
                onChange((p) => ({ ...p, office: { ...p.office, salary: v } }))
              }
            />
          </div>
          <InputField
            id="office-title"
            label="Job Title"
            value={state.office.jobTitle}
            onChange={(v) =>
              onChange((p) => ({ ...p, office: { ...p.office, jobTitle: v } }))
            }
          />
          <InputField
            id="office-dept"
            label="Department"
            value={state.office.department}
            onChange={(v) =>
              onChange((p) => ({ ...p, office: { ...p.office, department: v } }))
            }
          />
          <div className="grid grid-cols-2 gap-2">
            <InputField
              id="office-mgr"
              label="Manager Name"
              value={state.office.managerName}
              onChange={(v) =>
                onChange((p) => ({ ...p, office: { ...p.office, managerName: v } }))
              }
            />
            <InputField
              id="office-join"
              label="Joining / Start Date"
              value={state.office.joiningDate}
              onChange={(v) =>
                onChange((p) => ({ ...p, office: { ...p.office, joiningDate: v } }))
              }
            />
          </div>
          <InputField
            id="office-noc-purpose"
            label="NOC Purpose"
            value={state.office.nocPurpose}
            onChange={(v) =>
              onChange((p) => ({ ...p, office: { ...p.office, nocPurpose: v } }))
            }
          />
          <InputField
            id="office-noc-dates"
            label="NOC Approved Dates"
            value={state.office.nocDates}
            onChange={(v) =>
              onChange((p) => ({ ...p, office: { ...p.office, nocDates: v } }))
            }
          />
        </section>
      ) : isStudent ? (
        <>
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              2. Academic Context
            </h3>
            <InputField
              id="student-term"
              label="Term / Year"
              value={state.student.term}
              onChange={(v) =>
                onChange((p) => ({ ...p, student: { ...p.student, term: v } }))
              }
            />
            <ComboField
              id="student-college"
              label="College / Faculty"
              value={state.student.college}
              options={state.academicOptions.faculties}
              onChange={(v) =>
                onChange((p) => ({ ...p, student: { ...p.student, college: v } }))
              }
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                aria-label="Faculty or School URL"
                placeholder="https://goizueta.emory.edu/..."
                value={facultyUrlInput}
                onChange={(e) => setFacultyUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && facultyUrlInput.trim() && !isGrabbing) {
                    onGrabFaculty(facultyUrlInput);
                  }
                }}
                className="flex-1 min-w-0 rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                disabled={isGrabbing || !facultyUrlInput.trim()}
                onClick={() => onGrabFaculty(facultyUrlInput)}
                className="px-2.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-50 transition cursor-pointer shrink-0"
              >
                Auto-Fetch
              </button>
            </div>
            <ComboField
              id="student-program"
              label="Program"
              value={state.student.program}
              options={state.academicOptions.programs}
              onChange={(v) =>
                onChange((p) => ({ ...p, student: { ...p.student, program: v } }))
              }
            />
            <ComboField
              id="student-major"
              label="Major"
              value={state.student.major}
              options={state.academicOptions.majors}
              onChange={(v) =>
                onChange((p) => ({ ...p, student: { ...p.student, major: v } }))
              }
            />
          </section>

          <hr className="border-slate-800" />

          {/* 3. Student Info & ID (Derived from Academic Context) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                3. Student Info & ID
              </h3>
              <span className="text-[10px] text-slate-400">
                {state.isStudentIdManual ? 'Custom ID' : 'Auto-synced'}
              </span>
            </div>
            <InputField
              id="student-name"
              label="Student Name"
              value={state.student.name}
              onChange={(v) =>
                onChange((p) => ({ ...p, student: { ...p.student, name: v } }))
              }
            />
            <InputField
              id="student-id"
              label="Student ID"
              value={state.student.studentId}
              onChange={(v) =>
                onChange((p) => ({
                  ...p,
                  isStudentIdManual: v.trim().length > 0,
                  student: { ...p.student, studentId: v },
                }))
              }
              onQuickRandomize={() =>
                onChange((p) => ({
                  ...p,
                  isStudentIdManual: false,
                  student: {
                    ...p.student,
                    studentId: generateContextualId({
                      pattern: p.studentIdPattern,
                      termOrDate: p.student.term,
                      majorOrDept: p.student.major,
                      isStudent: true,
                    }),
                  },
                }))
              }
            />
            <InputField
              id="student-passport"
              label="Passport No."
              value={state.records.passportNo}
              onChange={(v) =>
                onChange((p) => ({
                  ...p,
                  records: { ...p.records, passportNo: v },
                }))
              }
            />
            <InputField
              id="student-addr"
              label="Address"
              value={state.student.address}
              onChange={(v) =>
                onChange((p) => ({ ...p, student: { ...p.student, address: v } }))
              }
            />
          </section>
        </>
      ) : (
        <>
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              2. Employment Context
            </h3>
            <ComboField
              id="teacher-college"
              label="College / Faculty"
              value={state.teacher.college}
              options={state.academicOptions.faculties}
              onChange={(v) =>
                onChange((p) => ({ ...p, teacher: { ...p.teacher, college: v } }))
              }
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                aria-label="Faculty or School URL"
                placeholder="https://goizueta.emory.edu/..."
                value={facultyUrlInput}
                onChange={(e) => setFacultyUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && facultyUrlInput.trim() && !isGrabbing) {
                    onGrabFaculty(facultyUrlInput);
                  }
                }}
                className="flex-1 min-w-0 rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                disabled={isGrabbing || !facultyUrlInput.trim()}
                onClick={() => onGrabFaculty(facultyUrlInput)}
                className="px-2.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-50 transition cursor-pointer shrink-0"
              >
                Auto-Fetch
              </button>
            </div>
            <ComboField
              id="teacher-dept"
              label="Department"
              value={state.teacher.department}
              options={state.academicOptions.majors.map((m) =>
                m.startsWith('Department') ? m : `Department of ${m}`,
              )}
              onChange={(v) =>
                onChange((p) => ({ ...p, teacher: { ...p.teacher, department: v } }))
              }
            />
            <InputField
              id="teacher-pos"
              label="Position"
              value={state.teacher.position}
              onChange={(v) =>
                onChange((p) => ({ ...p, teacher: { ...p.teacher, position: v } }))
              }
            />
            <InputField
              id="teacher-hire"
              label="Hire Date"
              value={state.teacher.hireDate}
              onChange={(v) =>
                onChange((p) => ({ ...p, teacher: { ...p.teacher, hireDate: v } }))
              }
            />
          </section>

          <hr className="border-slate-800" />

          {/* 3. Teacher Info & ID */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                3. Teacher Info & ID
              </h3>
              <span className="text-[10px] text-slate-400">
                {state.isEmployeeIdManual ? 'Custom ID' : 'Auto-synced'}
              </span>
            </div>
            <InputField
              id="teacher-name"
              label="Teacher Name"
              value={state.teacher.name}
              onChange={(v) =>
                onChange((p) => ({ ...p, teacher: { ...p.teacher, name: v } }))
              }
            />
            <InputField
              id="teacher-id"
              label="Employee ID"
              value={state.teacher.employeeId}
              onChange={(v) =>
                onChange((p) => ({
                  ...p,
                  isEmployeeIdManual: v.trim().length > 0,
                  teacher: { ...p.teacher, employeeId: v },
                }))
              }
              onQuickRandomize={() =>
                onChange((p) => ({
                  ...p,
                  isEmployeeIdManual: false,
                  teacher: {
                    ...p.teacher,
                    employeeId: generateContextualId({
                      pattern: p.employeeIdPattern,
                      termOrDate: p.teacher.hireDate,
                      majorOrDept: p.teacher.department,
                      isStudent: false,
                    }),
                  },
                }))
              }
            />
            <InputField
              id="teacher-addr"
              label="Address"
              value={state.teacher.address}
              onChange={(v) =>
                onChange((p) => ({ ...p, teacher: { ...p.teacher, address: v } }))
              }
            />
          </section>
        </>
      )}

      <hr className="border-slate-800" />

      {/* 4. Media & Signature Uploads */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          4. Media & Signatures
        </h3>
        <ImageUploadField
          label={isOffice ? 'Company Logo' : 'University Logo'}
          value={state.logoUrl}
          maxDimension={512}
          onUpload={(url) =>
            onChange((p) => ({ ...p, logoUrl: url, logoSource: 'manual' }))
          }
          onClear={() =>
            onChange((p) => ({ ...p, logoUrl: null, logoSource: 'default' }))
          }
        />
        <ImageUploadField
          label={
            isStudent
              ? 'Student Photo'
              : isOffice
                ? 'Employee Photo'
                : 'Teacher Photo'
          }
          value={isStudent ? state.studentPhotoUrl : state.teacherPhotoUrl}
          maxDimension={800}
          onUpload={(url) =>
            onChange((p) =>
              isStudent ? { ...p, studentPhotoUrl: url } : { ...p, teacherPhotoUrl: url },
            )
          }
          onClear={() =>
            onChange((p) =>
              isStudent ? { ...p, studentPhotoUrl: null } : { ...p, teacherPhotoUrl: null },
            )
          }
        />
        <ImageUploadField
          label="Cardholder Signature"
          value={state.personSignatureUrl}
          maxDimension={512}
          stripWhiteBackground
          onUpload={(url) => onChange((p) => ({ ...p, personSignatureUrl: url }))}
          onClear={() => onChange((p) => ({ ...p, personSignatureUrl: null }))}
        />
        <ImageUploadField
          label={isOffice ? 'Manager Signature' : 'Dean Signature'}
          value={state.deanSignatureUrl}
          maxDimension={512}
          stripWhiteBackground
          onUpload={(url) => onChange((p) => ({ ...p, deanSignatureUrl: url }))}
          onClear={() => onChange((p) => ({ ...p, deanSignatureUrl: null }))}
        />
        <ImageUploadField
          label={isOffice ? 'HR Director Signature' : 'Registrar Signature'}
          value={state.registrarSignatureUrl}
          maxDimension={512}
          stripWhiteBackground
          onUpload={(url) =>
            onChange((p) => ({ ...p, registrarSignatureUrl: url }))
          }
          onClear={() =>
            onChange((p) => ({ ...p, registrarSignatureUrl: null }))
          }
        />
      </section>

      <hr className="border-slate-800" />

      {/* Dates */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Dates
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <InputField
            id="date-statement"
            label="Statement Date"
            value={state.dates.statementDate}
            onChange={(v) =>
              onChange((p) => ({ ...p, dates: { ...p.dates, statementDate: v } }))
            }
          />
          <InputField
            id="date-due"
            label="Due Date"
            value={state.dates.dueDate}
            onChange={(v) =>
              onChange((p) => ({ ...p, dates: { ...p.dates, dueDate: v } }))
            }
          />
        </div>
        <InputField
          id="date-issue"
          label="Document Issue Date"
          value={state.dates.issueDate}
          onChange={(v) =>
            onChange((p) => ({ ...p, dates: { ...p.dates, issueDate: v } }))
          }
        />
      </section>

      <hr className="border-slate-800" />

      {/* Authority Names (Custom Fallback / Override) */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          {isOffice ? 'HR & Manager Signatories' : 'Authorities (Dean & Registrar)'}
        </h3>
        {isOffice ? (
          <>
            <InputField
              id="auth-hr"
              label="HR Director Name"
              value={state.records.hrDirectorName}
              onChange={(v) =>
                onChange((p) => ({
                  ...p,
                  records: { ...p.records, hrDirectorName: v },
                }))
              }
            />
            <InputField
              id="auth-mgr-title"
              label="Manager Title"
              value={state.office.managerTitle}
              onChange={(v) =>
                onChange((p) => ({
                  ...p,
                  office: { ...p.office, managerTitle: v },
                }))
              }
            />
          </>
        ) : (
          <>
            <InputField
              id="auth-dean"
              label="Dean Name"
              value={state.records.deanName}
              onChange={(v) =>
                onChange((p) => ({ ...p, records: { ...p.records, deanName: v } }))
              }
            />
            <InputField
              id="auth-registrar"
              label="Registrar Name"
              value={state.records.registrarName}
              onChange={(v) =>
                onChange((p) => ({
                  ...p,
                  records: { ...p.records, registrarName: v },
                }))
              }
            />
          </>
        )}
      </section>

      <hr className="border-slate-800" />

      {/* ID Card Details */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          ID Card Details
        </h3>
        <InputField
          id="id-subtitle"
          label="Card Subtitle"
          value={state.idCard.subtitle}
          onChange={(v) =>
            onChange((p) => ({ ...p, idCard: { ...p.idCard, subtitle: v } }))
          }
        />
        <div className="grid grid-cols-2 gap-2">
          <InputField
            id="id-issue"
            label="Card Issue Date"
            value={state.idCard.issueDate}
            onChange={(v) =>
              onChange((p) => ({ ...p, idCard: { ...p.idCard, issueDate: v } }))
            }
          />
          <InputField
            id="id-valid"
            label="Card Valid Until"
            value={state.idCard.validUntil}
            onChange={(v) =>
              onChange((p) => ({ ...p, idCard: { ...p.idCard, validUntil: v } }))
            }
          />
        </div>
      </section>

      <hr className="border-slate-800" />

      {/* ID Card Look Customization */}
      <section className="space-y-3">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
            ID Card Look
          </h3>
        </div>

        {/* Layout Style */}
        <div>
          <span className="block text-[11px] font-medium text-slate-400 mb-1.5">
            Layout Template
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['classic', 'modern', 'minimal'] as IdCardLayout[]).map((layout) => (
              <button
                key={layout}
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    idCardStyle: { ...p.idCardStyle, layout },
                  }))
                }
                className={`py-1.5 rounded text-[11px] font-semibold capitalize border transition cursor-pointer ${
                  state.idCardStyle.layout === layout
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-[#0f1117] text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {layout}
              </button>
            ))}
          </div>
        </div>

        {/* Color Swatches & Pickers */}
        <div>
          <span className="block text-[11px] font-medium text-slate-400 mb-1.5">
            Accent Colors
          </span>
          <div className="flex items-center gap-1.5 flex-wrap mb-2">
            {COLOR_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Color ${hex}`}
                style={{ backgroundColor: hex }}
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    idCardStyle: { ...p.idCardStyle, primaryColor: hex },
                  }))
                }
                className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                  state.idCardStyle.primaryColor.toLowerCase() === hex
                    ? 'border-white scale-110'
                    : 'border-slate-700'
                }`}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between bg-[#0f1117] border border-slate-700/80 rounded px-2 py-1 text-[11px] text-slate-300">
              Primary
              <input
                type="color"
                value={state.idCardStyle.primaryColor}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    idCardStyle: { ...p.idCardStyle, primaryColor: e.target.value },
                  }))
                }
                className="w-6 h-5 bg-transparent border-0 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between bg-[#0f1117] border border-slate-700/80 rounded px-2 py-1 text-[11px] text-slate-300">
              Secondary
              <input
                type="color"
                value={state.idCardStyle.secondaryColor}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    idCardStyle: { ...p.idCardStyle, secondaryColor: e.target.value },
                  }))
                }
                className="w-6 h-5 bg-transparent border-0 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Photo Shape & Framing */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Photo Shape
            </span>
            <div className="grid grid-cols-3 gap-1">
              {(['square', 'rounded', 'circle'] as PhotoShape[]).map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      idCardStyle: { ...p.idCardStyle, photoShape: shape },
                    }))
                  }
                  className={`py-1.5 rounded text-[10px] font-semibold capitalize border transition cursor-pointer ${
                    state.idCardStyle.photoShape === shape
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-[#0f1117] text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Photo Framing
            </span>
            <div className="grid grid-cols-2 gap-1">
              {(['top', 'center'] as PhotoPosition[]).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      idCardStyle: { ...p.idCardStyle, photoPosition: pos },
                    }))
                  }
                  className={`py-1.5 rounded text-[10px] font-semibold capitalize border transition cursor-pointer ${
                    state.idCardStyle.photoPosition === pos
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-[#0f1117] text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Signature Font */}
        <div>
          <label
            htmlFor="sig-font"
            className="block text-[11px] font-medium text-slate-400 mb-1"
          >
            Signature Style
          </label>
          <select
            id="sig-font"
            value={state.idCardStyle.signatureFont}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                idCardStyle: {
                  ...p.idCardStyle,
                  signatureFont: e.target.value as SignatureFont,
                },
              }))
            }
            className="w-full rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100"
          >
            <option value="cursive">Cursive Script</option>
            <option value="serif">Formal Serif</option>
            <option value="sans">Clean Sans</option>
          </select>
        </div>

        {/* Security & Visual Toggles */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={state.idCardStyle.useGradient}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  idCardStyle: { ...p.idCardStyle, useGradient: e.target.checked },
                }))
              }
            />
            Gradient Header
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={state.idCardStyle.showBarcode}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  idCardStyle: { ...p.idCardStyle, showBarcode: e.target.checked },
                }))
              }
            />
            Show Barcode
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={state.idCardStyle.showQrCode}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  idCardStyle: { ...p.idCardStyle, showQrCode: e.target.checked },
                }))
              }
            />
            Show QR Code
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={state.idCardStyle.showHologram}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  idCardStyle: { ...p.idCardStyle, showHologram: e.target.checked },
                }))
              }
            />
            Hologram Overlay
          </label>
        </div>
      </section>

      <hr className="border-slate-800" />

      {/* Document Style & US Curriculum Controls */}
      <section className="space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Curriculum & Seal
          </h3>
          <button
            type="button"
            onClick={onRegenerateRecords}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-sky-300 border border-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Regenerate Items
          </button>
        </div>

        <div>
          <label
            htmlFor="seal-style"
            className="block text-[11px] font-medium text-slate-400 mb-1"
          >
            Official Seal Style
          </label>
          <select
            id="seal-style"
            value={state.documentStyle.sealStyle}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                documentStyle: {
                  ...p.documentStyle,
                  sealStyle: e.target.value as SealStyle,
                },
              }))
            }
            className="w-full rounded-md bg-[#0f1117] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100"
          >
            <option value="brand">Brand Color (Auto)</option>
            <option value="red">Red Official</option>
            <option value="navy">Navy Classic</option>
            <option value="gold">Gold Seal</option>
            <option value="none">No Seal</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
          <div>
            <label
              htmlFor="seal-mode"
              className="block text-[11px] font-medium text-slate-400 mb-1"
            >
              Seal Mode
            </label>
            <select
              id="seal-mode"
              value={state.documentStyle.sealMode ?? 'stamp'}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  documentStyle: {
                    ...p.documentStyle,
                    sealMode: e.target.value as 'stamp' | 'outline',
                  },
                }))
              }
              className="w-full rounded-md bg-[#0f1117] border border-slate-700/80 px-2 py-1 text-xs text-slate-100"
            >
              <option value="stamp">Stamp (Ink)</option>
              <option value="outline">Outline (Line Art)</option>
            </select>
          </div>
          <div className="flex flex-col justify-end gap-1 pb-0.5">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={state.documentStyle.sealCropEmblem ?? true}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    documentStyle: {
                      ...p.documentStyle,
                      sealCropEmblem: e.target.checked,
                    },
                  }))
                }
              />
              Smart Emblem Crop
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={state.documentStyle.sealRing ?? true}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    documentStyle: {
                      ...p.documentStyle,
                      sealRing: e.target.checked,
                    },
                  }))
                }
              />
              Double-Ring Border
            </label>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={state.documentStyle.showWatermark}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                documentStyle: {
                  ...p.documentStyle,
                  showWatermark: e.target.checked,
                },
              }))
            }
          />
          Security Watermark & Microtext
        </label>

        <div>
          <span className="block text-[11px] font-medium text-slate-400 mb-1.5">
            Logo Shape
          </span>
          <div className="grid grid-cols-4 gap-1">
            {(['auto', 'circle', 'square', 'wide'] as LogoShape[]).map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    documentStyle: { ...p.documentStyle, logoShape: shape },
                  }))
                }
                className={`py-1.5 rounded text-[10px] font-semibold capitalize border transition cursor-pointer ${
                  state.documentStyle.logoShape === shape
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-[#0f1117] text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {shape}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div>
            <label htmlFor="count-courses" className="text-slate-400 block mb-1">
              Courses ({state.documentStyle.courseCount})
            </label>
            <input
              id="count-courses"
              type="range"
              min={2}
              max={8}
              value={state.documentStyle.courseCount}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  documentStyle: {
                    ...p.documentStyle,
                    courseCount: Number(e.target.value),
                  },
                }))
              }
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="count-fees" className="text-slate-400 block mb-1">
              Fees ({state.documentStyle.feeCount})
            </label>
            <input
              id="count-fees"
              type="range"
              min={2}
              max={8}
              value={state.documentStyle.feeCount}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  documentStyle: {
                    ...p.documentStyle,
                    feeCount: Number(e.target.value),
                  },
                }))
              }
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="count-salary" className="text-slate-400 block mb-1">
              Salary ({state.documentStyle.salaryRowCount})
            </label>
            <input
              id="count-salary"
              type="range"
              min={2}
              max={8}
              value={state.documentStyle.salaryRowCount}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  documentStyle: {
                    ...p.documentStyle,
                    salaryRowCount: Number(e.target.value),
                  },
                }))
              }
              className="w-full"
            />
          </div>
        </div>
      </section>
    </aside>
  );
};
