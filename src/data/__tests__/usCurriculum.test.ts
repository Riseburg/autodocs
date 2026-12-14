import { describe, expect, it } from 'vitest';
import {
  calculateGpa,
  createInitialState,
  generateContextualId,
  generateCurriculumRecords,
  randomizeIdByPattern,
  randomizeState,
} from '../usCurriculum';

describe('usCurriculum', () => {
  it('computes 4.00 GPA for all-A courses and 0.00 for empty courses', () => {
    expect(calculateGpa([])).toEqual({
      totalCredits: 0,
      totalQualityPoints: 0,
      gpa: '0.00',
    });

    const result = calculateGpa([
      {
        code: 'CS 314',
        title: 'Data Structures',
        grade: 'A',
        credits: 3,
        qualityPoints: 12,
        days: 'MWF',
        time: '10:00 AM - 10:50 AM',
        location: 'GDC 2.216',
        instructor: 'Dr. Alan Turing',
      },
      {
        code: 'M 408C',
        title: 'Differential & Integral Calculus',
        grade: 'A',
        credits: 4,
        qualityPoints: 16,
        days: 'TTh',
        time: '11:00 AM - 12:15 PM',
        location: 'RLM 4.102',
        instructor: 'Prof. Emmy Noether',
      },
    ]);

    expect(result.totalCredits).toBe(7);
    expect(result.totalQualityPoints).toBe(28);
    expect(result.gpa).toBe('4.00');
  });

  it('generates major-matched US courses, balanced tuition fees, and positive net pay', () => {
    const records = generateCurriculumRecords(
      'Computer Science',
      { courses: 5, fees: 4, salaryRows: 4 },
      42,
    );

    expect(records.currentTermCourses).toHaveLength(5);
    expect(records.priorTermCourses).toHaveLength(5);
    expect(records.feeItems).toHaveLength(4);
    expect(records.earnings).toHaveLength(4);

    const totalFees = records.feeItems.reduce((sum, item) => sum + item.amount, 0);
    expect(totalFees).toBeGreaterThan(0);

    const gross = records.earnings.reduce((sum, item) => sum + item.amount, 0);
    const ded = records.deductions.reduce((sum, item) => sum + item.amount, 0);
    expect(gross - ded).toBeGreaterThan(0);
  });

  it('falls back gracefully for unknown majors and clamps extreme row counts', () => {
    const records = generateCurriculumRecords(
      'Underwater Basket Weaving',
      { courses: 0, fees: 99, salaryRows: -3 },
      7,
    );

    expect(records.currentTermCourses).toHaveLength(1);
    expect(records.feeItems).toHaveLength(8);
    expect(records.earnings).toHaveLength(1);
    const gpa = calculateGpa(records.currentTermCourses);
    expect(Number.isNaN(Number(gpa.gpa))).toBe(false);
  });

  it('randomizes state while preserving mode and zoom', () => {
    const initial = createInitialState();
    initial.mode = 'teacher';
    initial.zoom = 75;
    const next = randomizeState(initial);

    expect(next.mode).toBe('teacher');
    expect(next.zoom).toBe(75);
    expect(next.records.currentTermCourses.length).toBeGreaterThan(0);
  });

  it('randomizes Student and Employee IDs preserving detected university format', () => {
    const mitId = randomizeIdByPattern('928471023');
    expect(mitId).toMatch(/^9\d{8}$/);

    const eid = randomizeIdByPattern('ab12345');
    expect(eid).toMatch(/^[a-z]{2}\d{5}$/);

    const initial = createInitialState();
    initial.studentIdPattern = '928471023';
    const next = randomizeState(initial);
    expect(next.student.studentId).toMatch(/^9\d{8}$/);

    const ctxId = generateContextualId({
      termOrDate: 'Spring 2027',
      majorOrDept: 'Biology',
      isStudent: true,
    });
    expect(ctxId).toMatch(/^BIO-2027-\d{5}$/);
  });

  it('varies fallback deanName and registrarName across seeds', () => {
    const r1 = generateCurriculumRecords('Computer Science', { courses: 3, fees: 3, salaryRows: 3 }, 101);
    const r2 = generateCurriculumRecords('Computer Science', { courses: 3, fees: 3, salaryRows: 3 }, 202);
    const r3 = generateCurriculumRecords('Computer Science', { courses: 3, fees: 3, salaryRows: 3 }, 303);

    expect(r1.deanName).not.toBe(r1.registrarName);
    const distinctDeans = new Set([r1.deanName, r2.deanName, r3.deanName]);
    const distinctRegistrars = new Set([r1.registrarName, r2.registrarName, r3.registrarName]);
    expect(distinctDeans.size).toBeGreaterThan(1);
    expect(distinctRegistrars.size).toBeGreaterThan(1);
  });
});
