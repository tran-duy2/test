import Layout from '../components/Layout';

export default function Home() {
  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
          <h2 className="text-2xl font-semibold mb-4">Welcome to {import.meta.env.VITE_APP_TITLE || 'COMP1640'}</h2>
          <p className="text-gray-600">
            This is your home page. Start building your application here!
          </p>
        </div>
      </div>
    </Layout>
  );
}
