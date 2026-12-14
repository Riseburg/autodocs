import {
  grabCurriculumFromUrl,
  grabFacultyFromUrl,
  grabUniversityInfo,
  isPrivateOrReservedHost,
} from '../src/server/uniExtractor';

interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  LLM_API_KEY?: string;
  LLM_BASE_URL?: string;
  LLM_MODEL?: string;
}

async function verifyWorkerPublicHost(hostname: string): Promise<void> {
  if (isPrivateOrReservedHost(hostname)) {
    throw new Error('Private or loopback host blocked');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    for (const type of ['A', 'AAAA']) {
      const dohUrl = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(hostname)}&type=${type}`;
      const res = await fetch(dohUrl, {
        signal: controller.signal,
        headers: { Accept: 'application/dns-json' },
      });
      if (!res.ok) continue;
      const json = (await res.json()) as {
        Answer?: { data?: string }[];
      };
      for (const ans of json.Answer ?? []) {
        if (ans.data && isPrivateOrReservedHost(ans.data)) {
          throw new Error('Resolved IP is private or loopback');
        }
      }
    }
  } finally {
    clearTimeout(timer);
  }
}

interface ExecutionContext {
  waitUntil: (promise: Promise<unknown>) => void;
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/grab-university' && request.method === 'POST') {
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

        const cacheKeyUrl = new URL('/api/grab-university-cache', url.origin);
        cacheKeyUrl.searchParams.set('u', (body.url ?? '').trim().toLowerCase());
        cacheKeyUrl.searchParams.set('s', (body.subject ?? '').trim().toLowerCase());
        cacheKeyUrl.searchParams.set(
          'm',
          body.facultyOnly ? 'faculty' : body.curriculumOnly ? 'curriculum' : 'uni',
        );
        const cacheKey = new Request(cacheKeyUrl.toString(), { method: 'GET' });
        const cache = (caches as unknown as { default?: Cache }).default;
        if (cache) {
          const cached = await cache.match(cacheKey);
          if (cached) {
            const hitHeaders = new Headers(cached.headers);
            hitHeaders.set('X-Cache', 'HIT');
            return new Response(cached.body, {
              status: cached.status,
              headers: hitHeaders,
            });
          }
        }

        const llmCfg = {
          apiKey: env.LLM_API_KEY,
          baseUrl: env.LLM_BASE_URL,
          model: env.LLM_MODEL,
        };
        const result = body.facultyOnly
          ? await grabFacultyFromUrl(
              body.url ?? '',
              body.subject ?? '',
              fetch,
              verifyWorkerPublicHost,
              llmCfg,
            )
          : body.curriculumOnly
            ? await grabCurriculumFromUrl(
                body.url ?? '',
                body.subject ?? '',
                fetch,
                verifyWorkerPublicHost,
                llmCfg,
              )
            : await grabUniversityInfo(
                body.url ?? '',
                body.subject ?? '',
                fetch,
                verifyWorkerPublicHost,
                llmCfg,
              );

        const response = Response.json(result, {
          status: result.ok ? 200 : 400,
          headers: result.ok
            ? {
                'Cache-Control': 'public, max-age=600',
                'X-Cache': 'MISS',
              }
            : { 'X-Cache': 'BYPASS' },
        });
        if (result.ok && cache) {
          ctx.waitUntil(cache.put(cacheKey, response.clone()));
        }
        return response;
      } catch (err) {
        return Response.json(
          {
            ok: false,
            warnings: [],
            error: err instanceof Error ? err.message : 'Invalid request body',
          },
          { status: 400 },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
