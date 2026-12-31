import content from '../content/site.json';
import Site from '../components/Site';

export default function Page() {
  return <Site c={content} />;
}
