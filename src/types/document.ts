export type AppMode = 'student' | 'teacher' | 'office';

export type StudentTab = 'standard' | 'extra' | 'id';
export type TeacherTab = 'core' | 'extra' | 'id';
export type OfficeTab = 'letters' | 'id';

export type StudentDocumentId =
  | 'tuition'
  | 'transcript'
  | 'schedule'
  | 'admission'
  | 'enrollment'
  | 'student-id-front'
  | 'student-id-back';

export type TeacherDocumentId =
  | 'certificate'
  | 'employment'
  | 'salary'
  | 'faculty-id-front'
  | 'faculty-id-back';

export type OfficeDocumentId =
  | 'job-offer'
  | 'noc-letter'
  | 'recommendation'
  | 'office-id-front'
  | 'office-id-back';

export type DocumentId = StudentDocumentId | TeacherDocumentId | OfficeDocumentId;

export type IdCardLayout = 'classic' | 'modern' | 'minimal';
export type PhotoShape = 'square' | 'rounded' | 'circle';
export type PhotoPosition = 'top' | 'center';
export type SignatureFont = 'cursive' | 'serif' | 'sans';
export type SealStyle = 'brand' | 'red' | 'navy' | 'gold' | 'none';
export type SealMode = 'stamp' | 'outline';
export type LogoShape = 'auto' | 'circle' | 'square' | 'wide';

export interface UniversityInfo {
  name: string;
  address: string;
  phone: string;
  website: string;
  institutionCode: string;
}

export interface StudentInfo {
  name: string;
  studentId: string;
  address: string;
  term: string;
  major: string;
  program: string;
  college: string;
}

export interface TeacherInfo {
  name: string;
  employeeId: string;
  address: string;
  department: string;
  position: string;
  college: string;
  hireDate: string;
}

export interface OfficeInfo {
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyWebsite: string;
  employeeName: string;
  employeeId: string;
  employeeAddress: string;
  jobTitle: string;
  department: string;
  managerName: string;
  managerTitle: string;
  joiningDate: string;
  salary: string;
  nocPurpose: string;
  nocDates: string;
}

export interface DateInfo {
  statementDate: string;
  dueDate: string;
  issueDate: string;
}

export interface IdCardDetails {
  subtitle: string;
  issueDate: string;
  validUntil: string;
}

export interface IdCardStyle {
  layout: IdCardLayout;
  primaryColor: string;
  secondaryColor: string;
  useGradient: boolean;
  photoShape: PhotoShape;
  photoPosition: PhotoPosition;
  showBarcode: boolean;
  showQrCode: boolean;
  showHologram: boolean;
  showSealOnId: boolean;
  signatureFont: SignatureFont;
}

export interface DocumentStyle {
  sealStyle: SealStyle;
  sealMode?: SealMode;
  sealCropEmblem?: boolean;
  sealRing?: boolean;
  headingFont?: 'serif' | 'sans';
  logoShape: LogoShape;
  showWatermark: boolean;
  courseCount: number;
  feeCount: number;
  salaryRowCount: number;
}

export interface CourseItem {
  code: string;
  title: string;
  grade: string;
  credits: number;
  qualityPoints: number;
  days: string;
  time: string;
  location: string;
  instructor: string;
}

export interface FeeItem {
  description: string;
  term: string;
  amount: number;
}

export interface SalaryLineItem {
  label: string;
  amount: number;
}

export interface AcademicOptions {
  programs: string[];
  majors: string[];
  faculties: string[];
}

export interface GeneratedRecords {
  passportNo: string;
  anticipatedGraduation: string;
  academicStanding: string;
  deanName: string;
  registrarName: string;
  principalName: string;
  hrDirectorName: string;
  certificateNo: string;
  referenceNo: string;
  payPeriod: string;
  emergencySecurityPhone: string;
  emergencyHrPhone: string;
  specialization: string;
  priorTermName: string;
  currentTermCourses: CourseItem[];
  priorTermCourses: CourseItem[];
  feeItems: FeeItem[];
  earnings: SalaryLineItem[];
  deductions: SalaryLineItem[];
}

export type LogoSource = 'default' | 'manual' | 'grabbed';

export interface DocumentMakerState {
  mode: AppMode;
  studentTab: StudentTab;
  teacherTab: TeacherTab;
  officeTab: OfficeTab;
  zoom: number;
  includeIdInBundle: boolean;
  logoUrl: string | null;
  logoSource: LogoSource;
  studentPhotoUrl: string | null;
  teacherPhotoUrl: string | null;
  personSignatureUrl: string | null;
  deanSignatureUrl: string | null;
  registrarSignatureUrl: string | null;
  university: UniversityInfo;
  student: StudentInfo;
  teacher: TeacherInfo;
  office: OfficeInfo;
  dates: DateInfo;
  idCard: IdCardDetails;
  idCardStyle: IdCardStyle;
  documentStyle: DocumentStyle;
  academicOptions: AcademicOptions;
  studentIdPattern: string | null;
  employeeIdPattern: string | null;
  isStudentIdManual: boolean;
  isEmployeeIdManual: boolean;
  grabbedCourses: CourseItem[] | null;
  records: GeneratedRecords;
}
