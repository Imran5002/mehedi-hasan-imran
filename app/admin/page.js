import content from '../../content/site.json';
import Editor from '../../components/Editor';

export const metadata = { title: 'Edit website', robots: { index: false, follow: false } };
export default function Admin() {
  return <Editor saved={content} />;
}
