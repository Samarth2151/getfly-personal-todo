import { CheckSquare } from 'lucide-react';

export default function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-900">
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
          <CheckSquare aria-hidden="true" size={24} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Personal To-Do</h1>
        <p className="mt-2 text-slate-600">Your workspace is ready. The app experience starts in Phase 2.</p>
      </section>
    </main>
  );
}
