import content from '../../content/site.json';
import { makeCv } from '../../lib/pdf';
import { cvName } from '../../lib/content';

// Written again on every deploy, so the download always matches the website.
export const dynamic = 'force-static';
export function GET() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL, { bytes } = makeCv(content, { site: host ? `https://${host}` : '' });
  return new Response(bytes, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${cvName(content.profile.name)}"` } });
}
