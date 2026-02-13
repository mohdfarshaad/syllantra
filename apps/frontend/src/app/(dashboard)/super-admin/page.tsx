// /app/dashboard/super-admin/page.tsx
"use client";

export default function SuperAdminDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="font-semibold mb-2">Schools Managed</h3>
          <p className="text-2xl font-bold text-blue-600">12</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="font-semibold mb-2">Total Users</h3>
          <p className="text-2xl font-bold text-green-600">1,234</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="font-semibold mb-2">Active Sessions</h3>
          <p className="text-2xl font-bold text-purple-600">89</p>
        </div>
      </div>
      {/* Add more super admin specific content */}
    </div>
  );
}
