import Link from 'next/link';
import Layout from '../components/Layout';

export default function NotFound() {
  return (
    <Layout title="Page not found">
      <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--pitch)', marginBottom: 12 }}>Dropped catch.</h1>
        <p style={{ color: 'var(--ink-muted)', marginBottom: 24 }}>That page isn’t here.</p>
        <Link href="/" className="btn-primary">Back to the heroes</Link>
      </div>
    </Layout>
  );
}
