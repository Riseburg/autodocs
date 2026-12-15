import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DocumentId, DocumentMakerState } from './types/document';
import type {
  GrabFacultyResponse,
  GrabUniversityResponse,
} from './server/uniExtractor';
import {
  createInitialState,
  generateContextualId,
  generateCurriculumRecords,
  randomizeState,
} from './data/usCurriculum';
import {
  exportBundleAsPdf,
  exportElementAsPdf,
  exportElementAsPng,
  exportStitchedPng,
  exportZipBundle,
} from './utils/export';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import {
  CanvasWorkspace,
  getActiveModeDocs,
} from './components/CanvasWorkspace';

const STORAGE_KEY = 'doc_maker_state_v1';

function loadSavedState(): DocumentMakerState {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<DocumentMakerState>;
    return {
      ...base,
      ...parsed,
      university: { ...base.university, ...parsed.university },
      student: { ...base.student, ...parsed.student },
      teacher: { ...base.teacher, ...parsed.teacher },
      dates: { ...base.dates, ...parsed.dates },
      idCard: { ...base.idCard, ...parsed.idCard },
      idCardStyle: { ...base.idCardStyle, ...parsed.idCardStyle },
      documentStyle: { ...base.documentStyle, ...parsed.documentStyle },
      academicOptions: {
        programs:
          parsed.academicOptions?.programs ?? base.academicOptions.programs,
        majors: parsed.academicOptions?.majors ?? base.academicOptions.majors,
        faculties:
          parsed.academicOptions?.faculties ?? base.academicOptions.faculties,
      },
      studentIdPattern: parsed.studentIdPattern ?? null,
      employeeIdPattern: parsed.employeeIdPattern ?? null,
      isStudentIdManual: parsed.isStudentIdManual ?? false,
      isEmployeeIdManual: parsed.isEmployeeIdManual ?? false,
      records: { ...base.records, ...parsed.records },
    };
  } catch {
    return base;
  }
}

export const App: React.FC = () => {
  const [state, setState] = useState<DocumentMakerState>(loadSavedState);
  const [isExporting, setIsExporting] = useState(false);
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [needsCurriculumUrl, setNeedsCurriculumUrl] = useState(false);
  const [grabStatus, setGrabStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const exportRefs = useRef<Partial<Record<DocumentId, HTMLDivElement | null>>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const registerExportRef = useCallback(
    (id: DocumentId, el: HTMLDivElement | null) => {
      exportRefs.current[id] = el;
    },
    [],
  );

  const updateState = useCallback(
    (updater: (prev: DocumentMakerState) => DocumentMakerState) => {
      setState((prev) => {
        const next = updater(prev);
        if (next.records !== prev.records) {
          return next;
        }
        const prevMajorOrDept =
          prev.mode === 'student' ? prev.student.major : prev.teacher.department;
        const nextMajorOrDept =
          next.mode === 'student' ? next.student.major : next.teacher.department;
        const countsChanged =
          prev.documentStyle.courseCount !== next.documentStyle.courseCount ||
          prev.documentStyle.feeCount !== next.documentStyle.feeCount ||
          prev.documentStyle.salaryRowCount !== next.documentStyle.salaryRowCount;

        if (prevMajorOrDept !== nextMajorOrDept || countsChanged) {
          const resetGrabbed = prevMajorOrDept !== nextMajorOrDept;
          const generated = generateCurriculumRecords(nextMajorOrDept, {
            courses: next.documentStyle.courseCount,
            fees: next.documentStyle.feeCount,
            salaryRows: next.documentStyle.salaryRowCount,
          });
          const preserved = {
            ...generated,
            deanName: next.records.deanName,
            registrarName: next.records.registrarName,
            passportNo: next.records.passportNo,
          };

          const termChanged = prev.student.term !== next.student.term;
          const collegeChanged =
            prev.student.college !== next.student.college ||
            prev.teacher.college !== next.teacher.college;
          const shouldSyncStudentId =
            !next.isStudentIdManual &&
            (resetGrabbed || termChanged || collegeChanged);
          const shouldSyncEmployeeId =
            !next.isEmployeeIdManual && (resetGrabbed || collegeChanged);

          const nextStudent = shouldSyncStudentId
            ? {
                ...next.student,
                studentId: generateContextualId({
                  pattern: next.studentIdPattern,
                  termOrDate: next.student.term,
                  majorOrDept: next.student.major,
                  isStudent: true,
                }),
              }
            : next.student;
          const nextTeacher = shouldSyncEmployeeId
            ? {
                ...next.teacher,
                employeeId: generateContextualId({
                  pattern: next.employeeIdPattern,
                  termOrDate: next.teacher.hireDate,
                  majorOrDept: next.teacher.department,
                  isStudent: false,
                }),
              }
            : next.teacher;

          const activeGrabbed = resetGrabbed ? null : next.grabbedCourses;
          if (activeGrabbed && activeGrabbed.length >= 2) {
            const count = next.documentStyle.courseCount;
            const mergedCourses =
              activeGrabbed.length >= count
                ? activeGrabbed.slice(0, count)
                : [
                    ...activeGrabbed,
                    ...generated.currentTermCourses.slice(
                      0,
                      count - activeGrabbed.length,
                    ),
                  ];
            return {
              ...next,
              student: nextStudent,
              teacher: nextTeacher,
              grabbedCourses: activeGrabbed,
              records: {
                ...preserved,
                currentTermCourses: mergedCourses,
              },
            };
          }
          return {
            ...next,
            student: nextStudent,
            teacher: nextTeacher,
            grabbedCourses: null,
            records: preserved,
          };
        }

        // Also sync ID if only Term or College changed without Major changing
        const termChanged = prev.student.term !== next.student.term;
        const collegeChanged =
          prev.student.college !== next.student.college ||
          prev.teacher.college !== next.teacher.college;
        if (
          !next.isStudentIdManual &&
          (termChanged || collegeChanged)
        ) {
          return {
            ...next,
            student: {
              ...next.student,
              studentId: generateContextualId({
                pattern: next.studentIdPattern,
                termOrDate: next.student.term,
                majorOrDept: next.student.major,
                isStudent: true,
              }),
            },
          };
        }
        return next;
      });
    },
    [],
  );

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  };

  const allDocs = useMemo(() => getActiveModeDocs(state), [state]);

  const singleItems = useMemo(
    () =>
      allDocs.map((d) => ({
        id: d.id,
        shortLabel: d.shortLabel,
        filename: d.filename,
      })),
    [allDocs],
  );

  const handleDownloadSingle = async (id: DocumentId, filename: string) => {
    const el = exportRefs.current[id];
    if (!el) return;
    const isIdCard = allDocs.find((d) => d.id === id)?.isIdCard ?? false;
    setIsExporting(true);
    try {
      await exportElementAsPng(el, filename, {
        transparentBackground: isIdCard,
      });
      showToast(`Exported ${filename}.png`);
    } catch (err) {
      console.error(err);
      showToast('Failed to export PNG');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSinglePdf = async (id: DocumentId, filename: string) => {
    const el = exportRefs.current[id];
    if (!el) return;
    const isIdCard = allDocs.find((d) => d.id === id)?.isIdCard ?? false;
    setIsExporting(true);
    try {
      await exportElementAsPdf(el, filename, { isIdCard });
      showToast(`Exported ${filename}.pdf`);
    } catch (err) {
      console.error(err);
      showToast('Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadBundlePdf = async () => {
    const targets = allDocs
      .filter((d) => state.includeIdInBundle || !d.isIdCard)
      .map((d) => ({ el: exportRefs.current[d.id], isIdCard: d.isIdCard }))
      .filter(
        (item): item is { el: HTMLDivElement; isIdCard: boolean } =>
          Boolean(item.el),
      );

    if (targets.length === 0) return;
    setIsExporting(true);
    try {
      const prefix = state.mode === 'student' ? 'Student' : 'Faculty';
      const suffix = state.includeIdInBundle ? 'WithID' : 'DocsOnly';
      await exportBundleAsPdf(targets, `${prefix}_Documents_${suffix}`);
      showToast(`Exported ${targets.length}-page PDF`);
    } catch (err) {
      console.error(err);
      showToast('Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleStitch = async (layout: 'grid' | 'horizontal') => {
    const targets = allDocs
      .filter((d) => state.includeIdInBundle || !d.isIdCard)
      .map((d) => ({ el: exportRefs.current[d.id], label: d.title }))
      .filter((item): item is { el: HTMLDivElement; label: string } => Boolean(item.el));

    if (targets.length === 0) return;
    setIsExporting(true);
    try {
      const prefix = state.mode === 'student' ? 'Student' : 'Faculty';
      await exportStitchedPng(
        targets,
        layout,
        `${prefix}_Documents_${layout === 'grid' ? 'Grid' : 'Horizontal'}`,
      );
      showToast(`Exported stitched ${layout} PNG`);
    } catch (err) {
      console.error(err);
      showToast('Failed to stitch PNGs');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadZip = async () => {
    const targets = allDocs
      .filter((d) => state.includeIdInBundle || !d.isIdCard)
      .map((d) => ({ el: exportRefs.current[d.id], filename: d.filename }))
      .filter(
        (item): item is { el: HTMLDivElement; filename: string } => Boolean(item.el),
      );

    if (targets.length === 0) return;
    setIsExporting(true);
    try {
      const prefix = state.mode === 'student' ? 'Student' : 'Faculty';
      const suffix = state.includeIdInBundle ? 'WithID' : 'DocsOnly';
      await exportZipBundle(targets, `${prefix}_Documents_${suffix}`);
      showToast(`Downloaded ZIP (${targets.length} PNGs)`);
    } catch (err) {
      console.error(err);
      showToast('Failed to create ZIP');
    } finally {
      setIsExporting(false);
    }
  };

  const handleGrabUniversity = async (rawUrl: string) => {
    setIsGrabbing(true);
    setGrabStatus(null);
    const subject =
      state.mode === 'student' ? state.student.major : state.teacher.department;
    try {
      const res = await fetch('/api/grab-university', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: rawUrl, subject }),
      });
      const payload = (await res.json()) as GrabUniversityResponse;
      if (!payload.ok || !payload.data) {
        setGrabStatus({
          type: 'error',
          message: payload.error ?? 'Failed to grab university info.',
        });
        return;
      }

      const grabbed = payload.data;
      setState((prev) => {
        const activeSubject =
          prev.mode === 'student'
            ? prev.student.major
            : prev.teacher.department;
        const fresh = generateCurriculumRecords(activeSubject, {
          courses: prev.documentStyle.courseCount,
          fees: prev.documentStyle.feeCount,
          salaryRows: prev.documentStyle.salaryRowCount,
        });

        const hasGrabbedCourses = grabbed.courses.length >= 2;
        const count = prev.documentStyle.courseCount;
        const currentTermCourses = hasGrabbedCourses
          ? grabbed.courses.length >= count
            ? grabbed.courses.slice(0, count)
            : [
                ...grabbed.courses,
                ...fresh.currentTermCourses.slice(
                  0,
                  count - grabbed.courses.length,
                ),
              ]
          : fresh.currentTermCourses;

        const nextLogoUrl =
          prev.logoSource === 'manual'
            ? prev.logoUrl
            : grabbed.logoDataUrl ?? null;
        const nextLogoSource =
          prev.logoSource === 'manual'
            ? 'manual'
            : grabbed.logoDataUrl
              ? 'grabbed'
              : 'default';

        const mergeOpts = (fetched: string[] | undefined, defaults: string[]) =>
          Array.from(new Set([...(fetched ?? []), ...defaults]));

        return {
          ...prev,
          logoUrl: nextLogoUrl,
          logoSource: nextLogoSource,
          grabbedCourses: hasGrabbedCourses ? grabbed.courses : null,
          academicOptions: {
            programs: mergeOpts(
              grabbed.academicOptions?.programs,
              prev.academicOptions.programs,
            ),
            majors: mergeOpts(
              grabbed.academicOptions?.majors,
              prev.academicOptions.majors,
            ),
            faculties: mergeOpts(
              grabbed.academicOptions?.faculties,
              prev.academicOptions.faculties,
            ),
          },
          university: {
            name: grabbed.name ?? prev.university.name,
            address: grabbed.address ?? prev.university.address,
            phone: grabbed.phone ?? prev.university.phone,
            website: grabbed.website,
            institutionCode:
              grabbed.institutionCode ?? prev.university.institutionCode,
          },
          office:
            prev.mode === 'office'
              ? {
                  ...prev.office,
                  companyName: grabbed.name ?? prev.office.companyName,
                  companyAddress: grabbed.address ?? prev.office.companyAddress,
                  companyPhone: grabbed.phone ?? prev.office.companyPhone,
                  companyWebsite: grabbed.website ?? prev.office.companyWebsite,
                }
              : prev.office,
          studentIdPattern:
            grabbed.studentIdExample ?? prev.studentIdPattern,
          employeeIdPattern:
            grabbed.employeeIdExample ?? prev.employeeIdPattern,
          isStudentIdManual: false,
          isEmployeeIdManual: false,
          student: {
            ...prev.student,
            studentId: grabbed.studentIdExample
              ? generateContextualId({
                  pattern: grabbed.studentIdExample,
                  termOrDate: prev.student.term,
                  majorOrDept: prev.student.major,
                  isStudent: true,
                })
              : prev.student.studentId.trim()
                ? prev.student.studentId
                : generateContextualId({
                    pattern: prev.studentIdPattern,
                    termOrDate: prev.student.term,
                    majorOrDept: prev.student.major,
                    isStudent: true,
                  }),
          },
          teacher: {
            ...prev.teacher,
            employeeId: grabbed.employeeIdExample
              ? generateContextualId({
                  pattern: grabbed.employeeIdExample,
                  termOrDate: prev.teacher.hireDate,
                  majorOrDept: prev.teacher.department,
                  isStudent: false,
                })
              : prev.teacher.employeeId.trim()
                ? prev.teacher.employeeId
                : generateContextualId({
                    pattern: prev.employeeIdPattern,
                    termOrDate: prev.teacher.hireDate,
                    majorOrDept: prev.teacher.department,
                    isStudent: false,
                  }),
          },
          idCard: {
            ...prev.idCard,
            subtitle:
              grabbed.styleHints?.idCardSubtitle ?? prev.idCard.subtitle,
          },
          idCardStyle: {
            ...prev.idCardStyle,
            layout: grabbed.styleHints?.idLayout ?? prev.idCardStyle.layout,
            useGradient:
              grabbed.styleHints?.useGradient ?? prev.idCardStyle.useGradient,
            photoShape:
              grabbed.styleHints?.photoShape ?? prev.idCardStyle.photoShape,
            signatureFont:
              grabbed.styleHints?.signatureFont ??
              prev.idCardStyle.signatureFont,
            primaryColor: grabbed.primaryColor ?? prev.idCardStyle.primaryColor,
            secondaryColor:
              grabbed.secondaryColor ?? prev.idCardStyle.secondaryColor,
          },
          documentStyle: {
            ...prev.documentStyle,
            sealStyle:
              grabbed.styleHints?.sealStyle ?? prev.documentStyle.sealStyle,
            headingFont:
              grabbed.styleHints?.headingFont ?? prev.documentStyle.headingFont,
          },
          records: {
            ...fresh,
            currentTermCourses,
            deanName: grabbed.authorities.deanName ?? fresh.deanName,
            registrarName:
              grabbed.authorities.registrarName ?? fresh.registrarName,
          },
        };
      });

      const summaryParts = [
        grabbed.name ?? grabbed.website,
        grabbed.logoDataUrl ? 'logo' : null,
        grabbed.primaryColor ? 'brand colors' : null,
        grabbed.courses.length >= 2
          ? `${grabbed.courses.length} courses`
          : 'curriculum fallback',
      ].filter(Boolean);
      setNeedsCurriculumUrl(grabbed.courses.length < 2);
      setGrabStatus({
        type: 'success',
        message: `Loaded: ${summaryParts.join(' • ')}`,
      });
      showToast(`Loaded ${grabbed.name ?? grabbed.website}`);
    } catch {
      setGrabStatus({
        type: 'error',
        message: 'Network error reaching /api/grab-university.',
      });
    } finally {
      setIsGrabbing(false);
    }
  };

  const handleGrabCurriculum = async (curriculumUrl: string) => {
    setIsGrabbing(true);
    const subject =
      state.mode === 'student' ? state.student.major : state.teacher.department;
    try {
      const res = await fetch('/api/grab-university', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: curriculumUrl,
          subject,
          curriculumOnly: true,
        }),
      });
      const payload = (await res.json()) as {
        ok: boolean;
        courses?: DocumentMakerState['records']['currentTermCourses'];
        error?: string;
      };
      if (!payload.ok || !payload.courses || payload.courses.length === 0) {
        setState((prev) => {
          const activeSubject =
            prev.mode === 'student'
              ? prev.student.major
              : prev.teacher.department;
          return {
            ...prev,
            grabbedCourses: null,
            records: generateCurriculumRecords(activeSubject, {
              courses: prev.documentStyle.courseCount,
              fees: prev.documentStyle.feeCount,
              salaryRows: prev.documentStyle.salaryRowCount,
            }),
          };
        });
        setNeedsCurriculumUrl(false);
        setGrabStatus({
          type: 'error',
          message:
            payload.error ??
            'No courses found on that page — applied US university curriculum fallback.',
        });
        return;
      }

      const grabbedList = payload.courses;
      setState((prev) => {
        const activeSubject =
          prev.mode === 'student'
            ? prev.student.major
            : prev.teacher.department;
        const fresh = generateCurriculumRecords(activeSubject, {
          courses: prev.documentStyle.courseCount,
          fees: prev.documentStyle.feeCount,
          salaryRows: prev.documentStyle.salaryRowCount,
        });
        const count = prev.documentStyle.courseCount;
        const currentTermCourses =
          grabbedList.length >= count
            ? grabbedList.slice(0, count)
            : [
                ...grabbedList,
                ...fresh.currentTermCourses.slice(0, count - grabbedList.length),
              ];
        return {
          ...prev,
          grabbedCourses: grabbedList,
          records: {
            ...prev.records,
            currentTermCourses,
          },
        };
      });

      setNeedsCurriculumUrl(false);
      setGrabStatus({
        type: 'success',
        message: `Grabbed ${grabbedList.length} courses from curriculum page`,
      });
      showToast(`Grabbed ${grabbedList.length} courses`);
    } catch {
      setGrabStatus({
        type: 'error',
        message: 'Network error reaching /api/grab-university.',
      });
    } finally {
      setIsGrabbing(false);
    }
  };

  const handleGrabFaculty = async (facultyUrl: string) => {
    setIsGrabbing(true);
    const subject =
      state.mode === 'student' ? state.student.major : state.teacher.department;
    try {
      const res = await fetch('/api/grab-university', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: facultyUrl,
          subject,
          facultyOnly: true,
        }),
      });
      const payload = (await res.json()) as GrabFacultyResponse;
      if (!payload.ok) {
        setGrabStatus({
          type: 'error',
          message: payload.error ?? 'Failed to fetch faculty/school info.',
        });
        return;
      }

      setState((prev) => {
        const mergeOpts = (fetched: string[] | undefined, defaults: string[]) =>
          Array.from(new Set([...(fetched ?? []), ...defaults]));
        const nextFaculty =
          payload.facultyName ??
          (prev.mode === 'student' ? prev.student.college : prev.teacher.college);
        const nextProgram =
          payload.academicOptions?.programs?.[0] ?? prev.student.program;
        const nextMajor =
          payload.academicOptions?.majors?.[0] ?? prev.student.major;
        const nextDepartment = payload.academicOptions?.majors?.[0]
          ? `Department of ${payload.academicOptions.majors[0]}`
          : prev.teacher.department;

        const activeSubject =
          prev.mode === 'student' ? nextMajor : nextDepartment;
        const fresh = generateCurriculumRecords(activeSubject, {
          courses: prev.documentStyle.courseCount,
          fees: prev.documentStyle.feeCount,
          salaryRows: prev.documentStyle.salaryRowCount,
        });

        const hasCourses = payload.courses.length >= 2;
        const count = prev.documentStyle.courseCount;
        const nextCourses = hasCourses
          ? payload.courses.length >= count
            ? payload.courses.slice(0, count)
            : [
                ...payload.courses,
                ...fresh.currentTermCourses.slice(0, count - payload.courses.length),
              ]
          : fresh.currentTermCourses;

        const nextStudentId = prev.isStudentIdManual
          ? prev.student.studentId
          : generateContextualId({
              pattern: prev.studentIdPattern,
              termOrDate: prev.student.term,
              majorOrDept: nextMajor,
              isStudent: true,
            });
        const nextEmployeeId = prev.isEmployeeIdManual
          ? prev.teacher.employeeId
          : generateContextualId({
              pattern: prev.employeeIdPattern,
              termOrDate: prev.teacher.hireDate,
              majorOrDept: nextDepartment,
              isStudent: false,
            });

        return {
          ...prev,
          student: {
            ...prev.student,
            college: nextFaculty,
            program: nextProgram,
            major: nextMajor,
            studentId: nextStudentId,
          },
          teacher: {
            ...prev.teacher,
            college: nextFaculty,
            department: nextDepartment,
            employeeId: nextEmployeeId,
          },
          academicOptions: {
            programs: mergeOpts(
              payload.academicOptions?.programs,
              prev.academicOptions.programs,
            ),
            majors: mergeOpts(
              payload.academicOptions?.majors,
              prev.academicOptions.majors,
            ),
            faculties: mergeOpts(
              payload.academicOptions?.faculties,
              prev.academicOptions.faculties,
            ),
          },
          grabbedCourses: hasCourses ? payload.courses : null,
          records: {
            ...prev.records,
            deanName: payload.deanName ?? prev.records.deanName,
            currentTermCourses: nextCourses,
            priorTermCourses: fresh.priorTermCourses,
          },
        };
      });

      const label = payload.facultyName ?? 'Faculty/School';
      setGrabStatus({
        type: 'success',
        message: `Fetched ${label}${payload.deanName ? ` • Dean: ${payload.deanName}` : ''}`,
      });
      showToast(`Fetched ${label}`);
    } catch {
      setGrabStatus({
        type: 'error',
        message: 'Network error reaching /api/grab-university.',
      });
    } finally {
      setIsGrabbing(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0f1117] text-slate-100 overflow-hidden">
      <TopBar
        mode={state.mode}
        includeIdInBundle={state.includeIdInBundle}
        isExporting={isExporting}
        singleItems={singleItems}
        onModeChange={(mode) => updateState((p) => ({ ...p, mode }))}
        onToggleIncludeId={(val) =>
          updateState((p) => ({ ...p, includeIdInBundle: val }))
        }
        onStitch={handleStitch}
        onDownloadZip={handleDownloadZip}
        onDownloadBundlePdf={handleDownloadBundlePdf}
        onDownloadSingle={handleDownloadSingle}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar
          state={state}
          isGrabbing={isGrabbing}
          needsCurriculumUrl={needsCurriculumUrl}
          grabStatus={grabStatus}
          onChange={updateState}
          onRandomize={() => updateState((p) => randomizeState(p))}
          onRegenerateRecords={() =>
            updateState((p) => ({
              ...p,
              grabbedCourses: null,
              records: generateCurriculumRecords(
                p.mode === 'student' ? p.student.major : p.teacher.department,
                {
                  courses: p.documentStyle.courseCount,
                  fees: p.documentStyle.feeCount,
                  salaryRows: p.documentStyle.salaryRowCount,
                },
              ),
            }))
          }
          onGrabUniversity={handleGrabUniversity}
          onGrabCurriculum={handleGrabCurriculum}
          onGrabFaculty={handleGrabFaculty}
        />

        <CanvasWorkspace
          state={state}
          allDocs={allDocs}
          isExporting={isExporting}
          registerExportRef={registerExportRef}
          onStudentTabChange={(studentTab) =>
            updateState((p) => ({ ...p, studentTab }))
          }
          onTeacherTabChange={(teacherTab) =>
            updateState((p) => ({ ...p, teacherTab }))
          }
          onOfficeTabChange={(officeTab) =>
            updateState((p) => ({ ...p, officeTab }))
          }
          onZoomChange={(zoom) => updateState((p) => ({ ...p, zoom }))}
          onDownloadSingle={handleDownloadSingle}
          onDownloadSinglePdf={handleDownloadSinglePdf}
        />
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
