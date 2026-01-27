import { Layout } from '@/components/layout/Layout';

export default function About() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-24">
        <h1 className="font-display text-4xl font-bold mb-4">About Us</h1>
        <p className="text-muted-foreground">Learn more about GlamBook and our mission.</p>
      </div>
    </Layout>
  );
}
