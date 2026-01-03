"use client";

import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useOrganization } from "@/hooks/use-organization";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function SchoolsPage() {
  const router = useRouter();
  const { organizations, loading, error, fetchOrganizations } =
    useOrganization();

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  if (loading) return <Loading title={"Loading Organizations"} />;

  if (error) return <div>Failed to fetch organization, Error: {error}</div>;

  if (!organizations || organizations.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">No schools found</h2>
        <Link href="/super-admin/schools/new">
          <Button>Create Your First School</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Schools</h1>
          <Link href={"/super-admin/schools/new"}>
            <Button>Create School</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {organizations.map((org) => (
            <Card key={org.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="h-16 w-16 rounded-full bg-linear-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                    {org.title?.charAt(0) || "S"}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{org.title}</h3>
                    <p className="text-sm text-gray-600">{org.email}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Affiliation</span>
                    <span className="font-medium">
                      {org.affiliation || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Registration Code</span>
                    <span className="font-medium">
                      {org.registrationCode || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Contact</span>
                    <span className="font-medium">{org.phone || "N/A"}</span>
                  </div>
                </div>
                <Button
                  className="w-full mt-4"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    router.push(`/super-admin/schools/${org.id}`);
                  }}
                >
                  View Profile
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SchoolsPage;
