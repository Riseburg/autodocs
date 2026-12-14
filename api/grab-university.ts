import {
  grabCurriculumFromUrl,
  grabFacultyFromUrl,
  grabUniversityInfo,
  isPrivateOrReservedHost,
} from '../src/server/uniExtractor.js';

async function verifyPublicHost(hostname: string): Promise<void> {
  if (isPrivateOrReservedHost(hostname)) {
    throw new Error('Private or loopback host blocked');
  }
}

export async function POST(request: Request): Promise<Response> {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return Response.json(
      { ok: false, warnings: [], error: 'Cross-origin requests are not allowed' },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as {
      url?: string;
      subject?: string;
      curriculumOnly?: boolean;
      facultyOnly?: boolean;
    };

    const llmCfg = {
      apiKey: process.env.LLM_API_KEY,
      baseUrl: process.env.LLM_BASE_URL,
      model: process.env.LLM_MODEL,
    };

    const result = body.facultyOnly
      ? await grabFacultyFromUrl(
          body.url ?? '',
          body.subject ?? '',
          fetch,
          verifyPublicHost,
          llmCfg,
        )
      : body.curriculumOnly
        ? await grabCurriculumFromUrl(
            body.url ?? '',
            body.subject ?? '',
            fetch,
            verifyPublicHost,
            llmCfg,
          )
        : await grabUniversityInfo(
            body.url ?? '',
            body.subject ?? '',
            fetch,
            verifyPublicHost,
            llmCfg,
          );

    return Response.json(result, { status: result.ok ? 200 : 400 });
  } catch {
    return Response.json(
      { ok: false, warnings: [], error: 'Invalid JSON request body' },
      { status: 400 },
    );
  }
}
