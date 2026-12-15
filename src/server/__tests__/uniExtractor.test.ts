import { describe, expect, it } from 'vitest';
import {
  extractAcademicOptionsFromHtml,
  extractAuthoritiesFromHtml,
  extractCoursesFromHtml,
  extractInstitutionCodeFromHtml,
  extractSubpageLinks,
  extractUniversityMetadata,
  grabFacultyFromUrl,
  grabUniversityInfo,
  validatePublicUrl,
} from '../uniExtractor';

describe('uniExtractor', () => {
  it('blocks private/localhost/CGNAT/IPv6-mapped URLs and allows public domains like fdic.gov', () => {
    expect(() => validatePublicUrl('http://localhost:3000')).toThrow();
    expect(() => validatePublicUrl('http://127.0.0.1/admin')).toThrow();
    expect(() => validatePublicUrl('http://169.254.169.254/latest')).toThrow();
    expect(() => validatePublicUrl('http://192.168.1.1')).toThrow();
    expect(() => validatePublicUrl('http://100.64.0.1')).toThrow();
    expect(() => validatePublicUrl('http://[::ffff:7f00:1]/')).toThrow();
    expect(() => validatePublicUrl('http://[::]/')).toThrow();
    expect(() => validatePublicUrl('ftp://utexas.edu')).toThrow();

    expect(validatePublicUrl('fdic.gov').origin).toBe('https://fdic.gov');
    const parsed = validatePublicUrl('utexas.edu');
    expect(parsed.origin).toBe('https://utexas.edu');
  });

  it('extracts JSON-LD identity, theme colors, address, phone, and logo candidate', () => {
    const html = `
      <html>
        <head>
          <title>Home | Example State University</title>
          <meta property="og:site_name" content="Example State University" />
          <meta name="theme-color" content="#00274c" />
          <link rel="apple-touch-icon" href="/assets/crest.png" />
          <style>:root { --primary: #00274c; --secondary: #ffcb05; }</style>
          <script type="application/ld+json">
            {
              "@type": "CollegeOrUniversity",
              "name": "Example State University",
              "telephone": "(734) 555-0199",
              "address": {
                "streetAddress": "500 State St",
                "addressLocality": "Ann Arbor",
                "addressRegion": "MI",
                "postalCode": "48109"
              }
            }
          </script>
        </head>
        <body></body>
      </html>
    `;

    const meta = extractUniversityMetadata(
      html,
      new URL('https://example.edu/'),
    );
    expect(meta.name).toBe('Example State University');
    expect(meta.address).toBe('500 State St, Ann Arbor, MI 48109');
    expect(meta.phone).toBe('(734) 555-0199');
    expect(meta.primaryColor).toBe('#00274c');
    expect(meta.secondaryColor).toBe('#ffcb05');
    expect(meta.logoCandidates[0]).toBe('https://example.edu/assets/crest.png');
  });

  it('extracts same-site academics/catalog subdomain and leadership subpage links', () => {
    const html = `
      <nav>
        <a href="https://catalog.example.edu/courses">Course Catalog</a>
        <a href="/about/leadership">Leadership</a>
        <a href="https://external.com/academics">External</a>
      </nav>
    `;
    const links = extractSubpageLinks(html, new URL('https://www.example.edu'));
    expect(links).toEqual([
      'https://catalog.example.edu/courses',
      'https://www.example.edu/about/leadership',
    ]);
  });

  it('extracts subject-matched courses (dash, period, and table formats) and authority names', () => {
    const html = `
      <section>
        <h2>Computer Science Curriculum</h2>
        <li>CS 314 - Data Structures and Algorithms</li>
        <p>CS 429. Computer Organization and Architecture.</p>
        <li>CSE 115 Programming Language I</li>
        <li>CSE115L Programming Language I Lab</li>
        <table><tr><td>CS 331</td><td>Algorithms and Complexity</td></tr></table>
        <li>HIST 101 - World History</li>
      </section>
      <section>
        <p>University Registrar: Margaret H. Sterling</p>
        <p>Dean of Admissions: Dr. Jonathan Vance</p>
      </section>
    `;
    const courses = extractCoursesFromHtml(html, 'Computer Science');
    expect(courses.length).toBeGreaterThanOrEqual(3);
    expect(courses.map((c) => c.code)).toContain('CS 314');
    expect(courses.map((c) => c.code)).toContain('CS 429');
    expect(courses.map((c) => c.code)).toContain('CSE 115');
    expect(courses.map((c) => c.code)).toContain('CSE 115L');
    expect(courses.map((c) => c.code)).toContain('CS 331');

    const auth = extractAuthoritiesFromHtml(html);
    expect(auth).toEqual({
      registrarName: 'Margaret H. Sterling',
      deanName: 'Dr. Jonathan Vance',
    });

    const reverseAuth = extractAuthoritiesFromHtml(`
      <div>
        <h3>Dr. Sarah Jenkins</h3>
        <p>Dean of Admissions</p>
        <p>Office of the Registrar: Registrar Portal</p>
        <p>Thomas R. Black, University Registrar</p>
      </div>
    `);
    expect(reverseAuth).toEqual({
      deanName: 'Dr. Sarah Jenkins',
      registrarName: 'Thomas R. Black',
    });

    const opts = extractAcademicOptionsFromHtml(`
      <div>
        <h2>College of Natural Sciences</h2>
        <p>Programs: Bachelor of Science, Master of Science</p>
        <p>Majors: Computer Science, Data Science, Biology</p>
      </div>
    `);
    expect(opts.faculties).toContain('College of Natural Sciences');
    expect(opts.programs).toContain('Bachelor of Science');
    expect(opts.majors).toContain('Data Science');
  });

  it('extracts US university addresses from JSON-LD @graph and footer text without <address> tags', () => {
    const graphHtml = `
      <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollegeOrUniversity",
              "name": "Graph Tech",
              "address": {
                "streetAddress": "225 North Ave",
                "addressLocality": "Atlanta",
                "addressRegion": "GA",
                "postalCode": "30332"
              }
            }
          ]
        }
      </script>
    `;
    const meta1 = extractUniversityMetadata(graphHtml, new URL('https://gatech.edu'));
    expect(meta1.address).toBe('225 North Ave, Atlanta, GA 30332');

    const footerHtml = `
      <footer>
        <p>Massachusetts Institute of Technology</p>
        <p>77 Massachusetts Ave<br/>Cambridge, MA 02139</p>
      </footer>
    `;
    const meta2 = extractUniversityMetadata(footerHtml, new URL('https://mit.edu'));
    expect(meta2.address).toBe('77 Massachusetts Ave, Cambridge, MA 02139');

    const intlHtml = `
      <div>
        <p>Address: Bashundhara, Dhaka-1229, Bangladesh</p>
      </div>
    `;
    const meta3 = extractUniversityMetadata(intlHtml, new URL('https://northsouth.edu'));
    expect(meta3.address).toBe('Bashundhara, Dhaka-1229, Bangladesh');

    const dateNoiseHtml = `
      <div>
        <p>Academic Calendar: Spring, Fall 2026</p>
      </div>
    `;
    const meta4 = extractUniversityMetadata(dateNoiseHtml, new URL('https://example.edu'));
    expect(meta4.address).toBeUndefined();
  });

  it('extracts brand primary/secondary colors from external stylesheet during grabUniversityInfo', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith('.css')) {
        return new Response(
          `:root { --brand-primary: #8c1515; --brand-secondary: rgb(46, 45, 41); }`,
          { status: 200, headers: { 'Content-Type': 'text/css' } },
        );
      }
      return new Response(
        `<html><head><title>Stanford University</title><link rel="stylesheet" href="/assets/theme.css" /></head><body></body></html>`,
        { status: 200, headers: { 'Content-Type': 'text/html' } },
      );
    };

    const res = await grabUniversityInfo(
      'https://stanford.edu',
      'Computer Science',
      mockFetch,
    );
    expect(res.ok).toBe(true);
    expect(res.data?.primaryColor).toBe('#8c1515');
    expect(res.data?.secondaryColor).toBe('#2e2d29');
  });

  it('rejects redirects to private IPs during grabUniversityInfo', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(null, {
        status: 302,
        headers: { location: 'http://127.0.0.1/secret' },
      });

    const result = await grabUniversityInfo(
      'https://example.edu',
      'Computer Science',
      mockFetch,
    );
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/private|blocked|redirect/i);
  });

  it('extracts institution code (FAFSA/CEEB) from HTML', () => {
    expect(
      extractInstitutionCodeFromHtml('<p>Federal School Code: 003658</p>'),
    ).toBe('003658');
    expect(
      extractInstitutionCodeFromHtml('<p>CEEB Code is 6882</p>'),
    ).toBe('6882');
  });

  it('extracts school/faculty info via grabFacultyFromUrl', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(
        `<html>
          <head><title>Undergraduate Business Degree | Goizueta Business School</title></head>
          <body>
            <h1>School of Business</h1>
            <p>Bachelor of Business Administration</p>
            <p>Gareth James, Dean</p>
          </body>
        </html>`,
        { status: 200, headers: { 'Content-Type': 'text/html' } },
      );

    const res = await grabFacultyFromUrl(
      'https://goizueta.emory.edu/undergraduate-business-degree',
      'Business',
      mockFetch,
    );
    expect(res.ok).toBe(true);
    expect(res.academicOptions?.programs).toContain(
      'Bachelor of Business Administration',
    );
    expect(res.deanName).toBe('Gareth James');
  });

  it('retries transient 503 responses and succeeds on retry', async () => {
    let homeCalls = 0;
    const mockFetch: typeof fetch = async (input) => {
      if (String(input) === 'https://retry-uni.edu/') {
        homeCalls++;
        if (homeCalls === 1) {
          return new Response('Service Unavailable', { status: 503 });
        }
      }
      return new Response(
        '<html><head><title>Retry University</title></head><body></body></html>',
        { status: 200, headers: { 'Content-Type': 'text/html' } },
      );
    };

    const res = await grabUniversityInfo(
      'https://retry-uni.edu',
      'Computer Science',
      mockFetch,
    );
    expect(homeCalls).toBe(2);
    expect(res.ok).toBe(true);
    expect(res.data?.name).toBe('Retry University');
  });

  it('applies valid LLM styleHints and ignores invalid enum values', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('/chat/completions')) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    name: 'MIT',
                    idLayout: 'modern',
                    useGradient: false,
                    photoShape: 'square',
                    signatureFont: 'sans',
                    sealStyle: 'brand',
                    idCardSubtitle: 'MIT CAMPUS ID',
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(
        '<html><head><title>MIT</title></head><body></body></html>',
        { status: 200, headers: { 'Content-Type': 'text/html' } },
      );
    };

    const res = await grabUniversityInfo(
      'https://mit.edu',
      'Computer Science',
      mockFetch,
      undefined,
      { apiKey: 'test-key' },
    );
    expect(res.ok).toBe(true);
    expect(res.data?.styleHints).toEqual({
      idLayout: 'modern',
      useGradient: false,
      photoShape: 'square',
      signatureFont: 'sans',
      sealStyle: 'brand',
      idCardSubtitle: 'MIT CAMPUS ID',
    });
  });

  it('prioritizes registrar and leadership links even when about/contact appear first', () => {
    const html = `
      <nav>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
        <a href="/admissions">Admissions</a>
        <a href="/academics/registrar">Office of the Registrar</a>
        <a href="/administration/leadership">University Leadership</a>
      </nav>
    `;
    const links = extractSubpageLinks(html, new URL('https://www.example.edu'));
    expect(links).toContain('https://www.example.edu/academics/registrar');
    expect(links).toContain('https://www.example.edu/administration/leadership');
  });

  it('extracts dean and registrar names from common university leadership layouts', () => {
    const html = `
      <section>
        <p>Office of the University Registrar — Dr. Elena M. Rostova</p>
        <p>Dr. Samuel K. Cho, Dean of the College</p>
      </section>
    `;
    const auth = extractAuthoritiesFromHtml(html);
    expect(auth).toEqual({
      registrarName: 'Dr. Elena M. Rostova',
      deanName: 'Dr. Samuel K. Cho',
    });
  });

  it('includes subpage text in LLM prompt even when homepage exceeds 9000 chars', async () => {
    const longFiller = 'University overview and campus news. '.repeat(400);
    let capturedPrompt = '';
    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      if (url.includes('/chat/completions')) {
        const body = JSON.parse(String(init?.body ?? '{}')) as {
          messages?: { content?: string }[];
        };
        capturedPrompt = body.messages?.[1]?.content ?? '';
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    deanName: 'Dr. Aria Patel',
                    registrarName: 'Marcus V. Reed',
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/registrar')) {
        return new Response(
          '<html><body><p>University Registrar: Marcus V. Reed</p><p>Dean: Dr. Aria Patel</p></body></html>',
          { status: 200, headers: { 'Content-Type': 'text/html' } },
        );
      }
      return new Response(
        `<html><head><title>Long Uni</title></head><body><a href="/registrar">Registrar</a><p>${longFiller}</p></body></html>`,
        { status: 200, headers: { 'Content-Type': 'text/html' } },
      );
    };

    const res = await grabUniversityInfo(
      'https://longuni.edu',
      'Computer Science',
      mockFetch,
      undefined,
      { apiKey: 'test-key' },
    );
    expect(res.ok).toBe(true);
    expect(capturedPrompt).toContain('Marcus V. Reed');
    expect(res.data?.authorities).toEqual({
      deanName: 'Dr. Aria Patel',
      registrarName: 'Marcus V. Reed',
    });
  });

  it('cleans "::" home prefixes and bilingual HTML-entity titles for university names', () => {
    const duMeta = extractUniversityMetadata(
      '<html><head><title>Home :: Dhaka University</title></head></html>',
      new URL('https://du.ac.bd'),
    );
    expect(duMeta.name).toBe('Dhaka University');

    const cuMeta = extractUniversityMetadata(
      '<html><head><title>University of Chittagong &#8211; চট্টগ্রাম বিশ্ববিদ্যালয়</title></head></html>',
      new URL('https://cu.ac.bd'),
    );
    expect(cuMeta.name).toBe('University of Chittagong');
  });
});
