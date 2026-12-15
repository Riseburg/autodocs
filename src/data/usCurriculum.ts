import type {
  CourseItem,
  DocumentMakerState,
  FeeItem,
  GeneratedRecords,
  SalaryLineItem,
} from '../types/document';

export interface UniversityPreset {
  name: string;
  address: string;
  phone: string;
  website: string;
  institutionCode: string;
  primaryColor: string;
  secondaryColor: string;
  college: string;
  major: string;
  department: string;
}

export const US_UNIVERSITIES: UniversityPreset[] = [
  {
    name: 'University of Texas at Austin',
    address: '110 Inner Campus Drive, Austin, TX 78712',
    phone: '(512) 471-3434',
    website: 'www.utexas.edu',
    institutionCode: '003658',
    primaryColor: '#bf5700',
    secondaryColor: '#333f48',
    college: 'College of Natural Sciences',
    major: 'Computer Science',
    department: 'Department of Computer Science',
  },
  {
    name: 'University of Michigan',
    address: '500 S State St, Ann Arbor, MI 48109',
    phone: '(734) 764-1817',
    website: 'www.umich.edu',
    institutionCode: '002325',
    primaryColor: '#00274c',
    secondaryColor: '#ffcb05',
    college: 'College of Engineering',
    major: 'Mechanical Engineering',
    department: 'Department of Mechanical Engineering',
  },
  {
    name: 'Georgia Institute of Technology',
    address: 'North Ave NW, Atlanta, GA 30332',
    phone: '(404) 894-2000',
    website: 'www.gatech.edu',
    institutionCode: '001569',
    primaryColor: '#003057',
    secondaryColor: '#b3a369',
    college: 'College of Computing',
    major: 'Computer Science',
    department: 'School of Computer Science',
  },
  {
    name: 'University of California, Berkeley',
    address: '200 California Hall, Berkeley, CA 94720',
    phone: '(510) 642-6000',
    website: 'www.berkeley.edu',
    institutionCode: '001312',
    primaryColor: '#003262',
    secondaryColor: '#fdb515',
    college: 'Haas School of Business',
    major: 'Business Administration',
    department: 'Department of Business & Finance',
  },
  {
    name: 'Pennsylvania State University',
    address: '201 Old Main, University Park, PA 16802',
    phone: '(814) 865-4700',
    website: 'www.psu.edu',
    institutionCode: '003329',
    primaryColor: '#041e42',
    secondaryColor: '#1e407c',
    college: 'Eberly College of Science',
    major: 'Biology',
    department: 'Department of Biology',
  },
  {
    name: 'Ohio State University',
    address: '281 W Lane Ave, Columbus, OH 43210',
    phone: '(614) 292-6446',
    website: 'www.osu.edu',
    institutionCode: '003090',
    primaryColor: '#bb0000',
    secondaryColor: '#4b5563',
    college: 'College of Arts and Sciences',
    major: 'Economics',
    department: 'Department of Economics',
  },
  {
    name: 'Massachusetts Institute of Technology',
    address: '77 Massachusetts Ave, Cambridge, MA 02139',
    phone: '(617) 253-1000',
    website: 'www.mit.edu',
    institutionCode: '002178',
    primaryColor: '#a31f34',
    secondaryColor: '#8a8b8c',
    college: 'School of Engineering',
    major: 'Computer Science',
    department: 'Department of Electrical Engineering & Computer Science',
  },
  {
    name: 'Stanford University',
    address: '450 Jane Stanford Way, Stanford, CA 94305',
    phone: '(650) 723-2300',
    website: 'www.stanford.edu',
    institutionCode: '001305',
    primaryColor: '#8c1515',
    secondaryColor: '#2e2d29',
    college: 'School of Engineering',
    major: 'Computer Science',
    department: 'Department of Computer Science',
  },
  {
    name: 'Harvard University',
    address: 'Massachusetts Hall, Cambridge, MA 02138',
    phone: '(617) 495-1000',
    website: 'www.harvard.edu',
    institutionCode: '002155',
    primaryColor: '#a51c30',
    secondaryColor: '#1e1e1e',
    college: 'Harvard John A. Paulson School of Engineering',
    major: 'Economics',
    department: 'Department of Economics',
  },
  {
    name: 'University of California, Los Angeles (UCLA)',
    address: '405 Hilgard Ave, Los Angeles, CA 90095',
    phone: '(310) 825-4321',
    website: 'www.ucla.edu',
    institutionCode: '001315',
    primaryColor: '#2774ae',
    secondaryColor: '#ffd100',
    college: 'Henry Samueli School of Engineering',
    major: 'Biology',
    department: 'Department of Molecular, Cell & Developmental Biology',
  },
];

const GRADE_POINTS: Record<string, number> = {
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
};

const SAMPLE_GRADES = ['A', 'A', 'A-', 'B+', 'A', 'B', 'A-'];

interface CourseSeed {
  code: string;
  title: string;
  credits: number;
  days: string;
  time: string;
  location: string;
  instructor: string;
}

const CATALOG_BY_MAJOR: Record<string, CourseSeed[]> = {
  'computer science': [
    { code: 'CS 314', title: 'Data Structures & Algorithms', credits: 3, days: 'MWF', time: '10:00 AM - 10:50 AM', location: 'GDC 2.216', instructor: 'Dr. Alan Vance' },
    { code: 'CS 429', title: 'Computer Organization & Architecture', credits: 4, days: 'TTh', time: '11:00 AM - 12:30 PM', location: 'GDC 1.304', instructor: 'Prof. Elena Rostova' },
    { code: 'M 408D', title: 'Sequences, Series & Multivariable Calculus', credits: 4, days: 'MWF', time: '09:00 AM - 09:50 AM', location: 'RLM 4.102', instructor: 'Dr. Marcus Chen' },
    { code: 'CS 331', title: 'Algorithms & Complexity', credits: 3, days: 'TTh', time: '02:00 PM - 03:15 PM', location: 'GDC 4.302', instructor: 'Dr. Priya Nair' },
    { code: 'SDS 321', title: 'Introduction to Probability & Statistics', credits: 3, days: 'MW', time: '01:00 PM - 02:15 PM', location: 'PAI 3.02', instructor: 'Prof. David Miller' },
    { code: 'CS 343', title: 'Artificial Intelligence', credits: 3, days: 'TTh', time: '03:30 PM - 04:45 PM', location: 'GDC 2.410', instructor: 'Dr. Sarah Jenkins' },
    { code: 'CS 439', title: 'Principles of Computer Systems', credits: 4, days: 'MWF', time: '11:00 AM - 11:50 AM', location: 'GDC 1.406', instructor: 'Prof. Robert King' },
    { code: 'RHE 306', title: 'Rhetoric & Writing in STEM', credits: 3, days: 'TTh', time: '09:30 AM - 10:45 AM', location: 'PAR 201', instructor: 'Dr. Claire Bennett' },
  ],
  'business administration': [
    { code: 'ACC 311', title: 'Fundamentals of Financial Accounting', credits: 3, days: 'MWF', time: '09:00 AM - 09:50 AM', location: 'CBA 4.304', instructor: 'Prof. Jonathan Hayes' },
    { code: 'FIN 357', title: 'Business Finance', credits: 3, days: 'TTh', time: '11:00 AM - 12:15 PM', location: 'CBA 3.202', instructor: 'Dr. Rebecca Lin' },
    { code: 'MKT 337', title: 'Principles of Marketing', credits: 3, days: 'MW', time: '01:00 PM - 02:15 PM', location: 'GSB 2.124', instructor: 'Prof. Laura Gomez' },
    { code: 'MAN 336', title: 'Organizational Behavior', credits: 3, days: 'TTh', time: '02:00 PM - 03:15 PM', location: 'CBA 4.328', instructor: 'Dr. Thomas Wright' },
    { code: 'STA 309', title: 'Elementary Business Statistics', credits: 3, days: 'MWF', time: '10:00 AM - 10:50 AM', location: 'UTC 3.112', instructor: 'Dr. Kevin Patel' },
    { code: 'LEB 323', title: 'Business Law & Ethics', credits: 3, days: 'TTh', time: '09:30 AM - 10:45 AM', location: 'CBA 5.302', instructor: 'Prof. Angela Brooks' },
    { code: 'ECO 304K', title: 'Introduction to Microeconomics', credits: 3, days: 'MWF', time: '11:00 AM - 11:50 AM', location: 'BRB 1.118', instructor: 'Dr. Steven Ross' },
    { code: 'OM 335', title: 'Operations Management', credits: 3, days: 'TTh', time: '03:30 PM - 04:45 PM', location: 'CBA 4.344', instructor: 'Prof. Daniel Cho' },
  ],
  'mechanical engineering': [
    { code: 'ME 310T', title: 'Applied Thermodynamics', credits: 3, days: 'MWF', time: '09:00 AM - 09:50 AM', location: 'ETC 2.108', instructor: 'Dr. Henrik Lindqvist' },
    { code: 'ME 330', title: 'Fluid Mechanics', credits: 3, days: 'TTh', time: '11:00 AM - 12:15 PM', location: 'ETC 3.112', instructor: 'Prof. Nadia Al-Mansoor' },
    { code: 'EM 306', title: 'Statics', credits: 3, days: 'MWF', time: '10:00 AM - 10:50 AM', location: 'ECJ 1.202', instructor: 'Dr. Gregory Vance' },
    { code: 'M 427J', title: 'Differential Equations & Linear Algebra', credits: 4, days: 'TTh', time: '09:30 AM - 10:45 AM', location: 'RLM 5.104', instructor: 'Dr. Emily Watson' },
    { code: 'ME 334', title: 'Materials Engineering', credits: 3, days: 'MW', time: '01:00 PM - 02:15 PM', location: 'ETC 4.150', instructor: 'Prof. Victor Alvarez' },
    { code: 'ME 344', title: 'Dynamic Systems & Controls', credits: 3, days: 'TTh', time: '02:00 PM - 03:15 PM', location: 'ETC 2.136', instructor: 'Dr. Samuel Park' },
    { code: 'PHY 303L', title: 'Engineering Physics II', credits: 3, days: 'MWF', time: '11:00 AM - 11:50 AM', location: 'PAI 2.48', instructor: 'Dr. Olivia Grant' },
    { code: 'ME 366J', title: 'Mechanical Engineering Design Methodology', credits: 4, days: 'TTh', time: '03:30 PM - 04:45 PM', location: 'EER 1.516', instructor: 'Prof. Brian Foster' },
  ],
  biology: [
    { code: 'BIO 311C', title: 'Introductory Biology I: Cellular & Molecular', credits: 3, days: 'MWF', time: '09:00 AM - 09:50 AM', location: 'WEL 2.224', instructor: 'Dr. Rachel Carson' },
    { code: 'CH 301', title: 'Principles of Chemistry I', credits: 3, days: 'TTh', time: '11:00 AM - 12:15 PM', location: 'WEL 1.308', instructor: 'Dr. Anthony Morales' },
    { code: 'BIO 325', title: 'Genetics', credits: 3, days: 'MWF', time: '10:00 AM - 10:50 AM', location: 'BIO 214', instructor: 'Prof. Hannah Reed' },
    { code: 'CH 320M', title: 'Organic Chemistry I', credits: 3, days: 'TTh', time: '09:30 AM - 10:45 AM', location: 'WEL 2.122', instructor: 'Dr. Julian Scott' },
    { code: 'BIO 320', title: 'Cell Biology', credits: 3, days: 'MW', time: '01:00 PM - 02:15 PM', location: 'NMS 2.104', instructor: 'Dr. Mei-Ling Zhou' },
    { code: 'SDS 328M', title: 'Biostatistics', credits: 3, days: 'TTh', time: '02:00 PM - 03:15 PM', location: 'PAI 4.42', instructor: 'Prof. Nathan Cole' },
    { code: 'BCH 369', title: 'Fundamentals of Biochemistry', credits: 3, days: 'MWF', time: '11:00 AM - 11:50 AM', location: 'NHB 1.720', instructor: 'Dr. Lisa Feldman' },
    { code: 'BIO 206L', title: 'Introductory Laboratory Experiments in Biology', credits: 2, days: 'W', time: '02:00 PM - 04:50 PM', location: 'BIO 102', instructor: 'Dr. Aaron Kim' },
  ],
  economics: [
    { code: 'ECO 304K', title: 'Introduction to Microeconomics', credits: 3, days: 'MWF', time: '09:00 AM - 09:50 AM', location: 'BRB 1.118', instructor: 'Dr. Steven Ross' },
    { code: 'ECO 304L', title: 'Introduction to Macroeconomics', credits: 3, days: 'TTh', time: '11:00 AM - 12:15 PM', location: 'BRB 2.136', instructor: 'Prof. Miriam Goldberg' },
    { code: 'ECO 420K', title: 'Microeconomic Theory', credits: 4, days: 'MWF', time: '10:00 AM - 10:50 AM', location: 'GAR 0.102', instructor: 'Dr. Richard Vance' },
    { code: 'ECO 341K', title: 'Introduction to Econometrics', credits: 3, days: 'TTh', time: '02:00 PM - 03:15 PM', location: 'CLA 1.302B', instructor: 'Dr. Sophia Alvarez' },
    { code: 'M 408C', title: 'Differential & Integral Calculus', credits: 4, days: 'MWF', time: '11:00 AM - 11:50 AM', location: 'RLM 4.102', instructor: 'Prof. Emmy Noether' },
    { code: 'ECO 329', title: 'Economic Statistics', credits: 3, days: 'TTh', time: '09:30 AM - 10:45 AM', location: 'UTC 4.112', instructor: 'Dr. Peter Evans' },
    { code: 'ECO 339K', title: 'International Trade & Finance', credits: 3, days: 'MW', time: '01:00 PM - 02:15 PM', location: 'MEZ 1.306', instructor: 'Prof. Helen Cho' },
    { code: 'HIS 315K', title: 'United States Economic History', credits: 3, days: 'TTh', time: '03:30 PM - 04:45 PM', location: 'GAR 1.126', instructor: 'Dr. Arthur Pendelton' },
  ],
};

const GENERAL_COURSES: CourseSeed[] = [
  { code: 'ENG 101', title: 'College Composition & Rhetoric', credits: 3, days: 'MWF', time: '09:00 AM - 09:50 AM', location: 'HUM 204', instructor: 'Dr. Claire Bennett' },
  { code: 'MATH 151', title: 'Calculus I', credits: 4, days: 'TTh', time: '10:00 AM - 11:40 AM', location: 'SCI 118', instructor: 'Dr. Marcus Chen' },
  { code: 'HIST 1301', title: 'U.S. History to 1877', credits: 3, days: 'MWF', time: '11:00 AM - 11:50 AM', location: 'SOC 310', instructor: 'Prof. Arthur Pendelton' },
  { code: 'PHYS 201', title: 'General Physics I', credits: 4, days: 'TTh', time: '01:00 PM - 02:40 PM', location: 'PHY 105', instructor: 'Dr. Olivia Grant' },
  { code: 'PSYC 101', title: 'Introduction to Psychology', credits: 3, days: 'MW', time: '02:00 PM - 03:15 PM', location: 'PSY 220', instructor: 'Dr. Hannah Reed' },
  { code: 'ECON 202', title: 'Principles of Macroeconomics', credits: 3, days: 'TTh', time: '09:30 AM - 10:45 AM', location: 'BUS 112', instructor: 'Prof. Miriam Goldberg' },
  { code: 'CS 110', title: 'Introduction to Computing', credits: 3, days: 'MWF', time: '01:00 PM - 01:50 PM', location: 'ENG 302', instructor: 'Dr. Alan Vance' },
  { code: 'GOV 310L', title: 'American & State Government', credits: 3, days: 'TTh', time: '03:30 PM - 04:45 PM', location: 'HAL 101', instructor: 'Prof. Thomas Wright' },
];

const FEE_TEMPLATES: { description: string; baseAmount: number }[] = [
  { description: 'Undergraduate Resident Tuition (15 Credit Hours)', baseAmount: 5840.0 },
  { description: 'Academic & Instructional Technology Fee', baseAmount: 485.0 },
  { description: 'University Health & Wellness Services Fee', baseAmount: 310.0 },
  { description: 'Student Union & Recreation Center Fee', baseAmount: 265.0 },
  { description: 'Campus Library & Digital Resources Fee', baseAmount: 195.0 },
  { description: 'Laboratory & Studio Materials Fee', baseAmount: 240.0 },
  { description: 'Student Government & Activities Fee', baseAmount: 115.0 },
  { description: 'Campus Transit & Safety Assessment', baseAmount: 140.0 },
];

const EARNINGS_TEMPLATES: { label: string; baseAmount: number }[] = [
  { label: 'Base Academic Salary (Monthly)', baseAmount: 6850.0 },
  { label: 'Research & Lab Supervision Stipend', baseAmount: 750.0 },
  { label: 'Departmental Committee Supplement', baseAmount: 325.0 },
  { label: 'Summer / Overload Course Instruction', baseAmount: 600.0 },
  { label: 'Curriculum Development Grant', baseAmount: 450.0 },
  { label: 'Faculty Housing & Transit Allowance', baseAmount: 280.0 },
  { label: 'Graduate Advising Stipend', baseAmount: 350.0 },
  { label: 'Academic Excellence Merit Award', baseAmount: 400.0 },
];

const DEDUCTIONS_TEMPLATES: { label: string; rate: number }[] = [
  { label: 'Federal Income Tax Withholding', rate: 0.145 },
  { label: 'Social Security (OASDI) & Medicare', rate: 0.0765 },
  { label: 'State Retirement System (TRS / ORP)', rate: 0.068 },
  { label: 'University Medical & Dental Insurance', rate: 0.032 },
];

const STUDENT_NAMES = [
  'Emily Carter',
  'Liam O’Connor',
  'Sophia Patel',
  'Noah Ramirez',
  'Ava Thompson',
  'Ethan Brooks',
  'Maya Nguyen',
  'Lucas Bennett',
];

const TEACHER_NAMES = [
  'Dr. Margaret Thornton',
  'Prof. Jonathan Mercer',
  'Dr. Priya Subramanian',
  'Prof. David Callahan',
  'Dr. Catherine Brooks',
  'Prof. Samuel Goldstein',
];

const STREET_ADDRESSES = [
  '2415 Guadalupe St, Apt 408, Austin, TX 78705',
  '1420 Packard St, Apt 12, Ann Arbor, MI 48104',
  '790 Spring St NW, Apt 914, Atlanta, GA 30308',
  '2550 Telegraph Ave, Suite 3B, Berkeley, CA 94704',
  '412 E Calder Way, State College, PA 16801',
  '1890 N High St, Columbus, OH 43201',
];

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length) % arr.length];
}

function resolveCatalog(majorOrDept: string): CourseSeed[] {
  const normalized = majorOrDept.toLowerCase();
  for (const [key, list] of Object.entries(CATALOG_BY_MAJOR)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return list;
    }
  }
  if (normalized.includes('comput') || normalized.includes('software')) {
    return CATALOG_BY_MAJOR['computer science'];
  }
  if (normalized.includes('bus') || normalized.includes('financ') || normalized.includes('market')) {
    return CATALOG_BY_MAJOR['business administration'];
  }
  if (normalized.includes('mech') || normalized.includes('eng')) {
    return CATALOG_BY_MAJOR['mechanical engineering'];
  }
  if (normalized.includes('bio') || normalized.includes('chem') || normalized.includes('med')) {
    return CATALOG_BY_MAJOR['biology'];
  }
  if (normalized.includes('econ')) {
    return CATALOG_BY_MAJOR['economics'];
  }
  return GENERAL_COURSES;
}

export function calculateGpa(courses: CourseItem[]): {
  totalCredits: number;
  totalQualityPoints: number;
  gpa: string;
} {
  if (courses.length === 0) {
    return { totalCredits: 0, totalQualityPoints: 0, gpa: '0.00' };
  }
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
  const totalQualityPoints = courses.reduce((sum, c) => sum + c.qualityPoints, 0);
  if (totalCredits === 0) {
    return { totalCredits: 0, totalQualityPoints: 0, gpa: '0.00' };
  }
  return {
    totalCredits,
    totalQualityPoints: Number(totalQualityPoints.toFixed(2)),
    gpa: (totalQualityPoints / totalCredits).toFixed(2),
  };
}

function buildCourses(catalog: CourseSeed[], count: number, rand: () => number, offset: number): CourseItem[] {
  const result: CourseItem[] = [];
  for (let i = 0; i < count; i++) {
    const seed = catalog[(i + offset) % catalog.length];
    const grade = SAMPLE_GRADES[Math.floor(rand() * SAMPLE_GRADES.length) % SAMPLE_GRADES.length];
    const pts = GRADE_POINTS[grade] ?? 4.0;
    result.push({
      ...seed,
      grade,
      qualityPoints: Number((pts * seed.credits).toFixed(2)),
    });
  }
  return result;
}

const DEAN_NAMES = [
  'Dr. Jonathan R. Vance',
  'Dr. Evelyn M. Hawthorne',
  'Dr. Samuel K. Cho',
  'Dr. Patricia A. Delgado',
  'Dr. Richard H. Caldwell',
  'Dr. Nadia F. Al-Mansoor',
];

const REGISTRAR_NAMES = [
  'Margaret H. Sterling',
  'Thomas R. Blackwood',
  'Elena M. Rostova',
  'Marcus V. Reed',
  'Catherine L. Mercer',
  'David P. Gallagher',
];

export function generateCurriculumRecords(
  majorOrDept: string,
  counts: { courses: number; fees: number; salaryRows: number },
  seed = Date.now(),
): GeneratedRecords {
  const rand = createRng(seed);
  const courseCount = clamp(counts.courses, 1, 8);
  const feeCount = clamp(counts.fees, 1, 8);
  const salaryCount = clamp(counts.salaryRows, 1, 8);

  const catalog = resolveCatalog(majorOrDept);
  const currentTermCourses = buildCourses(catalog, courseCount, rand, 0);
  const priorTermCourses = buildCourses(catalog, courseCount, rand, 3);

  const feeItems: FeeItem[] = FEE_TEMPLATES.slice(0, feeCount).map((tpl, idx) => ({
    description: tpl.description,
    term: 'Fall 2026',
    amount: idx === 0 ? tpl.baseAmount : Math.round(tpl.baseAmount + (rand() * 40 - 20)),
  }));

  const earnings: SalaryLineItem[] = EARNINGS_TEMPLATES.slice(0, salaryCount).map((tpl, idx) => ({
    label: tpl.label,
    amount: idx === 0 ? tpl.baseAmount : Math.round(tpl.baseAmount + (rand() * 60 - 30)),
  }));

  const gross = earnings.reduce((sum, item) => sum + item.amount, 0);
  const deductions: SalaryLineItem[] = DEDUCTIONS_TEMPLATES.map((d) => ({
    label: d.label,
    amount: Number((gross * d.rate).toFixed(2)),
  }));

  const num = (digits: number) =>
    Math.floor(10 ** (digits - 1) + rand() * (9 * 10 ** (digits - 1))).toString();

  const deanName = pick(DEAN_NAMES, rand);
  const registrarName = pick(REGISTRAR_NAMES, rand);

  return {
    passportNo: `P${num(8)}`,
    anticipatedGraduation: 'May 2028',
    academicStanding: 'Good Standing — Dean’s List',
    deanName,
    registrarName,
    principalName: 'Dr. Robert E. Callahan',
    hrDirectorName: 'Patricia L. Morrison',
    certificateNo: `CERT-${new Date().getFullYear()}-${num(5)}`,
    referenceNo: `HR-VER-${new Date().getFullYear()}-${num(4)}`,
    payPeriod: 'November 1, 2026 – November 30, 2026',
    emergencySecurityPhone: '(512) 471-4441',
    emergencyHrPhone: '(512) 471-4772',
    specialization: majorOrDept || 'Computer Science & Applied Systems',
    priorTermName: 'Spring 2026',
    currentTermCourses,
    priorTermCourses,
    feeItems,
    earnings,
    deductions,
  };
}

export function randomizeIdByPattern(
  sample: string,
  rand: () => number = Math.random,
): string {
  const trimmed = sample.trim();
  if (!trimmed) {
    return `STU-2026-${Math.floor(10000 + rand() * 89999)}`;
  }

  // Preserve known hyphenated prefix like "UT-2026-" or "FAC-2026-"
  const prefixMatch = /^([A-Z]{2,5}-\d{4}-)(.+)$/.exec(trimmed);
  if (prefixMatch) {
    const tail = prefixMatch[2].replace(/\d/g, () =>
      Math.floor(rand() * 10).toString(),
    );
    return `${prefixMatch[1]}${tail}`;
  }

  // Purely numeric IDs (e.g. MIT 9########, Stanford 06######, NSU 241XXXX042)
  if (/^\d+$/.test(trimmed)) {
    const keepHead = trimmed.length >= 8 ? 1 : 0;
    return trimmed
      .split('')
      .map((ch, idx) =>
        idx < keepHead ? ch : Math.floor(rand() * 10).toString(),
      )
      .join('');
  }

  // Mixed alphanumeric (e.g. UT EID ab12345 or A99887766)
  return trimmed.replace(/[0-9a-z]/g, (ch) => {
    if (ch >= '0' && ch <= '9') return Math.floor(rand() * 10).toString();
    return String.fromCharCode(97 + Math.floor(rand() * 26));
  });
}

function extractYearAndTermDigit(termOrDate: string): {
  year4: string;
  year2: string;
  semDigit: string;
} {
  const yearMatch = /\b(20\d{2})\b/.exec(termOrDate);
  const year4 = yearMatch ? yearMatch[1] : '2026';
  const year2 = year4.slice(-2);
  const lower = termOrDate.toLowerCase();
  const semDigit = lower.includes('spring')
    ? '1'
    : lower.includes('summer')
      ? '2'
      : '3';
  return { year4, year2, semDigit };
}

function deriveSubjectCode(majorOrDept: string): {
  alpha: string;
  numeric: string;
} {
  const lower = majorOrDept.toLowerCase();
  if (lower.includes('comput') || lower.includes('software')) {
    return { alpha: 'CS', numeric: '042' };
  }
  if (lower.includes('bus') || lower.includes('financ') || lower.includes('market')) {
    return { alpha: 'BUS', numeric: '030' };
  }
  if (lower.includes('mech') || lower.includes('eng')) {
    return { alpha: 'ENG', numeric: '043' };
  }
  if (lower.includes('bio') || lower.includes('med')) {
    return { alpha: 'BIO', numeric: '012' };
  }
  if (lower.includes('econ')) {
    return { alpha: 'ECO', numeric: '035' };
  }
  const letters = majorOrDept
    .replace(/department of|school of|college of/gi, '')
    .replace(/[^a-zA-Z\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const alpha =
    letters.length >= 2
      ? `${letters[0][0]}${letters[1][0]}`.toUpperCase()
      : (letters[0]?.slice(0, 3).toUpperCase() || 'GEN');
  return { alpha, numeric: '040' };
}

export function generateContextualId(options: {
  pattern?: string | null;
  termOrDate: string;
  majorOrDept: string;
  isStudent: boolean;
  rand?: () => number;
}): string {
  const rand = options.rand ?? Math.random;
  const { year4, year2, semDigit } = extractYearAndTermDigit(options.termOrDate);
  const { alpha, numeric } = deriveSubjectCode(options.majorOrDept);
  const randDigits = (len: number) =>
    Array.from({ length: len }, () => Math.floor(rand() * 10)).join('');

  if (options.pattern && options.pattern.trim()) {
    const trimmed = options.pattern.trim();
    // 10-digit NSU-style YY + semDigit + 4 random + 3-digit dept code
    if (/^\d{10}$/.test(trimmed)) {
      return `${year2}${semDigit}${randDigits(4)}${numeric}`;
    }
    return randomizeIdByPattern(trimmed, rand);
  }

  return options.isStudent
    ? `${alpha}-${year4}-${randDigits(5)}`
    : `FAC-${alpha}-${year4}-${randDigits(4)}`;
}

export function createInitialState(): DocumentMakerState {
  const preset = US_UNIVERSITIES[0];
  const counts = { courses: 5, fees: 5, salaryRows: 4 };
  return {
    mode: 'student',
    studentTab: 'standard',
    teacherTab: 'core',
    officeTab: 'letters',
    zoom: 55,
    includeIdInBundle: true,
    logoUrl: null,
    logoSource: 'default',
    studentPhotoUrl: null,
    teacherPhotoUrl: null,
    personSignatureUrl: null,
    deanSignatureUrl: null,
    registrarSignatureUrl: null,
    university: {
      name: preset.name,
      address: preset.address,
      phone: preset.phone,
      website: preset.website,
      institutionCode: preset.institutionCode,
    },
    student: {
      name: 'Emily Carter',
      studentId: 'UT-2026-84921',
      address: STREET_ADDRESSES[0],
      term: 'Fall 2026',
      major: preset.major,
      program: 'Bachelor of Science (B.S.)',
      college: preset.college,
    },
    teacher: {
      name: 'Dr. Margaret Thornton',
      employeeId: 'FAC-2026-30418',
      address: STREET_ADDRESSES[0],
      department: preset.department,
      position: 'Associate Professor',
      college: preset.college,
      hireDate: 'August 15, 2021',
    },
    office: {
      companyName: 'Apex Systems Corporation',
      companyAddress: '450 Lexington Avenue, Suite 1800, New York, NY 10017',
      companyPhone: '(212) 555-0148',
      companyWebsite: 'www.apexsystems.com',
      employeeName: 'Daniel K. Brooks',
      employeeId: 'EMP-2026-4190',
      employeeAddress: STREET_ADDRESSES[0],
      jobTitle: 'Senior Software Engineer',
      department: 'Platform Engineering',
      managerName: 'Rachel M. Bennett',
      managerTitle: 'Director of Engineering',
      joiningDate: 'March 10, 2023',
      salary: '$128,000',
      nocPurpose: 'International Business & Tourist Travel (Schengen Visa)',
      nocDates: 'November 15, 2026 – November 28, 2026',
    },
    dates: {
      statementDate: 'September 1, 2026',
      dueDate: 'September 15, 2026',
      issueDate: 'September 3, 2026',
    },
    idCard: {
      subtitle: 'OFFICIAL UNIVERSITY CARD',
      issueDate: '08/20/2026',
      validUntil: '08/20/2030',
    },
    idCardStyle: {
      layout: 'classic',
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
      useGradient: true,
      photoShape: 'rounded',
      photoPosition: 'top',
      showBarcode: true,
      showQrCode: true,
      showHologram: true,
      showSealOnId: true,
      signatureFont: 'cursive',
    },
    documentStyle: {
      sealStyle: 'brand',
      sealMode: 'stamp',
      sealCropEmblem: true,
      sealRing: true,
      logoShape: 'auto',
      showWatermark: true,
      courseCount: counts.courses,
      feeCount: counts.fees,
      salaryRowCount: counts.salaryRows,
    },
    academicOptions: {
      programs: [
        'Bachelor of Science (B.S.)',
        'Bachelor of Arts (B.A.)',
        'Master of Science (M.S.)',
        'Master of Business Administration (MBA)',
        'Doctor of Philosophy (Ph.D.)',
      ],
      majors: [
        'Computer Science',
        'Business Administration',
        'Mechanical Engineering',
        'Biology',
        'Economics',
        'Data Science',
        'Electrical Engineering',
        'Psychology',
      ],
      faculties: [
        'College of Natural Sciences',
        'College of Engineering',
        'School of Business',
        'College of Arts and Sciences',
        'College of Computing',
      ],
    },
    grabbedCourses: null,
    studentIdPattern: null,
    employeeIdPattern: null,
    isStudentIdManual: false,
    isEmployeeIdManual: false,
    records: generateCurriculumRecords(preset.major, counts, 202609),
  };
}

export function randomizeState(prev: DocumentMakerState): DocumentMakerState {
  const seed = Math.floor(Math.random() * 1_000_000) + 1;
  const rand = createRng(seed);
  const preset = pick(US_UNIVERSITIES, rand);
  const studentName = pick(STUDENT_NAMES, rand);
  const teacherName = pick(TEACHER_NAMES, rand);
  const address = pick(STREET_ADDRESSES, rand);

  const majorOrDept = prev.mode === 'student' ? preset.major : preset.department;

  const studentId = generateContextualId({
    pattern: prev.studentIdPattern,
    termOrDate: prev.student.term,
    majorOrDept: preset.major,
    isStudent: true,
    rand,
  });
  const employeeId = generateContextualId({
    pattern: prev.employeeIdPattern,
    termOrDate: prev.teacher.hireDate,
    majorOrDept: preset.department,
    isStudent: false,
    rand,
  });

  return {
    ...prev,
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
      name: studentName,
      studentId,
      address,
      major: preset.major,
      college: preset.college,
    },
    teacher: {
      ...prev.teacher,
      name: teacherName,
      employeeId,
      address,
      department: preset.department,
      college: preset.college,
    },
    office: {
      ...prev.office,
      employeeName: studentName,
      employeeId: `EMP-2026-${Math.floor(1000 + rand() * 8999)}`,
      employeeAddress: address,
    },
    idCardStyle: {
      ...prev.idCardStyle,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
    },
    grabbedCourses: null,
    records: generateCurriculumRecords(
      majorOrDept,
      {
        courses: prev.documentStyle.courseCount,
        fees: prev.documentStyle.feeCount,
        salaryRows: prev.documentStyle.salaryRowCount,
      },
      seed,
    ),
  };
}
