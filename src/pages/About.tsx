const ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/applications',
    purpose: 'List all job applications with optional search, status, and sort queries.',
  },
  {
    method: 'POST',
    path: '/api/applications',
    purpose: 'Validate and create a new job application record.',
  },
  {
    method: 'GET',
    path: '/api/applications/:id',
    purpose: 'Retrieve a single application by its 24-character ObjectId.',
  },
  {
    method: 'PUT',
    path: '/api/applications/:id',
    purpose: 'Update an existing application record and persist changes.',
  },
  {
    method: 'DELETE',
    path: '/api/applications/:id',
    purpose: 'Permanently delete a job application record.',
  },
  {
    method: 'GET',
    path: '/api/applications/stats',
    purpose: 'Compute live dashboard totals, stage distribution, and recent records.',
  },
];

export function About() {
  return (
    <div className="max-w-4xl space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">
          About CareerTrack
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          CareerTrack is a full-stack MERN job application tracker built for
          students and job seekers managing multiple internship and full-time
          applications. Every metric, chart, and table row is powered by live
          REST API endpoints rather than static placeholder counts.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">Frontend</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              React, Vite, Router, Axios, Recharts
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Backend</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              Node.js & Express REST API
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Database</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              MongoDB Atlas & Mongoose
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Validation</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              Client & Server Schema Checks
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            REST API Reference
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Active Express endpoints available for Postman testing and frontend integration
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th scope="col" className="py-3 pl-6 pr-3">
                  Method
                </th>
                <th scope="col" className="py-3 px-3">
                  Endpoint
                </th>
                <th scope="col" className="py-3 pl-3 pr-6">
                  Description
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ENDPOINTS.map((ep) => (
                <tr key={`${ep.method}-${ep.path}`}>
                  <td className="py-3 pl-6 pr-3 font-mono text-xs font-semibold text-blue-700 whitespace-nowrap">
                    {ep.method}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-900 whitespace-nowrap">
                    {ep.path}
                  </td>
                  <td className="py-3 pl-3 pr-6 text-slate-600">
                    {ep.purpose}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Connecting Your MongoDB Atlas Cluster
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          To persist records in your own MongoDB Atlas database, set the{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            MONGODB_URI
          </code>{' '}
          environment variable on the server and restart. When{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            MONGODB_URI
          </code>{' '}
          is omitted during local preview, the backend automatically persists
          data in a local JSON file so every workflow works immediately.
        </p>
      </section>
    </div>
  );
}
