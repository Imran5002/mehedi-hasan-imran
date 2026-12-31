import '@fontsource-variable/geist';
import './globals.css';
import content from '../content/site.json';

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL, p = content.profile;
export const metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'http://localhost:3000'),
  title: `${p.name}, ${p.role}`,
  description: p.intro,
  openGraph: { title: p.name, description: p.role, type: 'website', images: [{ url: '/og.jpg', width: 1200, height: 630 }] },
};
export const viewport = { themeColor: '#0c1728' };
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
