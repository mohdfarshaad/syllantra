// /app/dashboard/org-admin/page.tsx
"use client";

export default function OrgAdminDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Organization Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="font-semibold mb-2">Total Teachers</h3>
          <p className="text-2xl font-bold text-blue-600">45</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="font-semibold mb-2">Total Students</h3>
          <p className="text-2xl font-bold text-green-600">890</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="font-semibold mb-2">Active Classes</h3>
          <p className="text-2xl font-bold text-purple-600">23</p>
        </div>
      </div>
      {/* Add more org admin specific content */}
    </div>
  );
}
