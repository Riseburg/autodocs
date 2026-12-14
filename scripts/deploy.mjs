import { execSync } from 'node:child_process';

const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
if (!token) {
  console.error(
    'Error: CLOUDFLARE_API_TOKEN is empty in .env. Paste your Cloudflare API token into .env first.',
  );
  process.exit(1);
}

execSync('npm run build', { stdio: 'inherit', env: process.env });
execSync('npx wrangler deploy', { stdio: 'inherit', env: process.env });

const llmKey = process.env.LLM_API_KEY?.trim();
if (llmKey) {
  console.log('Syncing LLM_API_KEY secret to Cloudflare Worker...');
  execSync('npx wrangler secret put LLM_API_KEY', {
    input: `${llmKey}\n`,
    stdio: ['pipe', 'inherit', 'inherit'],
    env: process.env,
  });
}
