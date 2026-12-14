import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { OfficialSeal } from '../templates/shared/OfficialSeal';

describe('Document Maker App', () => {
  beforeEach(() => {
    window.localStorage?.clear?.();
  });
  it('switches between Student and Teacher modes and updates tabs & cards', () => {
    render(<App />);

    // Student mode default shows Tuition Statement, Transcript, Course Schedule
    expect(screen.getAllByText('Tuition Statement').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Transcript').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /^Teacher$/i }));
    expect(screen.getAllByText('Teaching Certificate').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Employment Letter').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Salary Statement').length).toBeGreaterThan(0);
  });

  it('updates live previews immediately when Student Name changes', () => {
    render(<App />);
    const nameInput = screen.getByLabelText(/Student Name/i);
    fireEvent.change(nameInput, { target: { value: 'Jane Doe Test' } });

    expect(screen.getAllByText('Jane Doe Test').length).toBeGreaterThan(0);
  });

  it('renders a Download PNG button on every exportable card, but not on Teacher Extra placeholder', () => {
    render(<App />);

    // Student Standard Documents (3 exportable cards -> 3 Download PNG & 3 Download PDF buttons in visible canvas)
    const downloadButtons = screen.getAllByRole('button', {
      name: /Download PNG/i,
    });
    expect(downloadButtons.length).toBe(3);
    expect(
      screen.getAllByRole('button', { name: /Download PDF/i }).length,
    ).toBeGreaterThanOrEqual(4);

    // Switch to Teacher -> Extra Documents tab (UI-only placeholder -> 0 Download PNG buttons)
    fireEvent.click(screen.getByRole('button', { name: /^Teacher$/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Extra Documents/i }));
    expect(
      screen.getByText(/Additional Teacher Documents/i),
    ).toBeInTheDocument();
    expect(
      screen.queryAllByRole('button', { name: /Download PNG/i }),
    ).toHaveLength(0);
  });

  it('applies ID Card Look customization (layout, photo shape, barcode/QR)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /Student ID Card/i }));

    // Switch photo shape to Circle
    fireEvent.click(screen.getAllByRole('button', { name: /^Circle$/i })[0]);
    expect(screen.getByRole('button', { name: /^Wide$/i })).toBeInTheDocument();
    // Toggle Barcode off
    const barcodeToggle = screen.getByLabelText(/Show Barcode/i);
    fireEvent.click(barcodeToggle);
    expect(barcodeToggle).not.toBeChecked();
  });

  it('steps zoom in 10% increments between 20% and 190% from 55% default', () => {
    render(<App />);
    expect(screen.getByTestId('zoom-value')).toHaveTextContent('55%');

    fireEvent.click(screen.getByRole('button', { name: /Zoom In/i }));
    expect(screen.getByTestId('zoom-value')).toHaveTextContent('65%');

    fireEvent.click(screen.getByRole('button', { name: /Zoom Out/i }));
    expect(screen.getByTestId('zoom-value')).toHaveTextContent('55%');
  });

  it('regenerates US curriculum courses when Major changes and supports Randomize', () => {
    render(<App />);
    const majorInput = screen.getByLabelText(/^Major$/i);
    fireEvent.change(majorInput, { target: { value: 'Biology' } });
    expect(screen.getAllByText(/BIO 311C/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /^Randomize$/i }));
    expect(screen.getAllByText('Tuition Statement').length).toBeGreaterThan(0);
  });

  it('includes AACRAO Grading Scale Key and FERPA notice on Transcript', () => {
    render(<App />);
    expect(screen.getAllByText(/Grading Scale Key:/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/FERPA Notice:/i).length).toBeGreaterThan(0);
  });

  it('provides manual signature uploaders for Cardholder, Dean, and Registrar signatures', () => {
    render(<App />);
    expect(screen.getAllByText('Cardholder Signature').length).toBeGreaterThan(0);
    expect(screen.getByText('Dean Signature')).toBeInTheDocument();
    expect(screen.getByText('Registrar Signature')).toBeInTheDocument();
  });

  it('auto-grabs university public info from URL and updates previews', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          warnings: [],
          data: {
            name: 'Stanford University',
            address: '450 Jane Stanford Way, Stanford, CA 94305',
            phone: '(650) 723-2300',
            website: 'stanford.edu',
            primaryColor: '#8c1515',
            secondaryColor: '#2e2d29',
            courses: [
              {
                code: 'CS 106A',
                title: 'Programming Methodology',
                grade: 'A',
                credits: 5,
                qualityPoints: 20,
                days: 'MWF',
                time: '10:30 AM - 11:20 AM',
                location: 'NVIDIA Aud',
                instructor: 'Prof. Mehran Sahami',
              },
              {
                code: 'CS 106B',
                title: 'Programming Abstractions',
                grade: 'A',
                credits: 5,
                qualityPoints: 20,
                days: 'MWF',
                time: '01:30 PM - 02:20 PM',
                location: 'Hewlett 200',
                instructor: 'Dr. Keith Schwarz',
              },
            ],
            authorities: {
              registrarName: 'Thomas Black',
              deanName: 'Richard Shaw',
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<App />);
    const urlInput = screen.getByLabelText(/Auto-Grab University URL/i);
    fireEvent.change(urlInput, { target: { value: 'https://www.stanford.edu' } });
    fireEvent.click(screen.getByRole('button', { name: /Grab Info/i }));

    await waitFor(() => {
      expect(screen.getAllByText('Stanford University').length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText('CS 106A').length).toBeGreaterThan(0);
    fetchSpy.mockRestore();
  });

  it('prompts for curriculum URL when main site has no courses and grabs courses from it', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            warnings: [],
            data: {
              name: 'MIT',
              website: 'mit.edu',
              courses: [],
              authorities: {},
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            courses: [
              {
                code: '6.006',
                title: 'Introduction to Algorithms',
                grade: 'A',
                credits: 4,
                qualityPoints: 16,
                days: 'MWF',
                time: '10:00 AM - 10:50 AM',
                location: '32-123',
                instructor: 'Prof. Erik Demaine',
              },
              {
                code: '6.034',
                title: 'Artificial Intelligence',
                grade: 'A',
                credits: 4,
                qualityPoints: 16,
                days: 'TTh',
                time: '11:00 AM - 12:15 PM',
                location: '34-101',
                instructor: 'Prof. Patrick Winston',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(<App />);
    fireEvent.change(screen.getByLabelText(/Auto-Grab University URL/i), {
      target: { value: 'https://www.mit.edu' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Grab Info/i }));

    const curriculumInput = await screen.findByLabelText(
      /Curriculum not found on main site/i,
    );
    fireEvent.change(curriculumInput, {
      target: { value: 'https://catalog.mit.edu/subjects/6/' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Grab Courses/i }));

    await waitFor(() => {
      expect(screen.getAllByText('6.006').length).toBeGreaterThan(0);
    });
    fetchSpy.mockRestore();
  });

  it('provides dropdown menus beside custom inputs for Major, Program, and College / Faculty', () => {
    render(<App />);
    const majorSelect = screen.getByLabelText('Major options');
    fireEvent.change(majorSelect, { target: { value: 'Economics' } });
    expect(screen.getAllByText(/ECO 304K/i).length).toBeGreaterThan(0);

    expect(screen.getByLabelText('Program options')).toBeInTheDocument();
    expect(screen.getByLabelText('College / Faculty options')).toBeInTheDocument();
  });

  it('allows manual editing of Passport No., Dean Name, and Registrar Name', () => {
    render(<App />);
    const passportInput = screen.getByLabelText(/Passport No\./i);
    const deanInput = screen.getByLabelText(/Dean Name/i);
    const registrarInput = screen.getByLabelText(/Registrar Name/i);

    fireEvent.change(passportInput, { target: { value: 'A99887766' } });
    fireEvent.change(deanInput, { target: { value: 'Dr. Custom Dean' } });
    fireEvent.change(registrarInput, {
      target: { value: 'Custom Registrar' },
    });

    expect(screen.getAllByText(/A99887766/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Dr\. Custom Dean/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Custom Registrar/i).length).toBeGreaterThan(0);
  });

  it('auto-updates Student ID when parent Major or Term changes unless manually edited', () => {
    render(<App />);
    const majorInput = screen.getByLabelText(/^Major$/i);
    fireEvent.change(majorInput, { target: { value: 'Biology' } });
    const idInput = screen.getByLabelText(/^Student ID$/i) as HTMLInputElement;
    expect(idInput.value).toMatch(/^BIO-2026-\d{5}$/);

    // Manual override is preserved when Term changes
    fireEvent.change(idInput, { target: { value: 'CUSTOM-999' } });
    fireEvent.change(screen.getByLabelText(/Term \/ Year/i), {
      target: { value: 'Spring 2028' },
    });
    expect(idInput.value).toBe('CUSTOM-999');
  });

  it('renders university-specific seal with logo emblem and institution code when available', () => {
    render(
      <OfficialSeal
        universityName="Massachusetts Institute of Technology"
        sealStyle="brand"
        brandColor="#a31f34"
        website="mit.edu"
        institutionCode="002178"
        logoUrl="data:image/png;base64,iVBORw0KGgo="
        label="OFFICIAL SEAL"
        size={100}
      />,
    );

    const emblem = screen.getByAltText(/Massachusetts Institute of Technology seal emblem/i);
    expect(emblem).toHaveAttribute('src', 'data:image/png;base64,iVBORw0KGgo=');
    expect(screen.getByText(/CODE 002178 • MIT\.EDU/i)).toBeInTheDocument();
  });
});
