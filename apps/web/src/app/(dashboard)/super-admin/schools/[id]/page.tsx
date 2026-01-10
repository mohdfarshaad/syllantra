"use client";

import { Loading } from "@/components/loading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useOrganization } from "@/hooks/use-organization";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  CalendarDays,
  Mail,
  Phone,
  MapPin,
  Globe,
  Users,
  School,
  Building,
  FileText,
  Edit,
  ArrowLeft,
} from "lucide-react";

function SchoolDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { loading, error, organization, fetchOrganizationById } =
    useOrganization();

  useEffect(() => {
    if (id) {
      fetchOrganizationById(id as string);
    }
  }, [fetchOrganizationById, id]);

  const handleEdit = () => {
    router.push(`/super-admin/schools/${id}/edit`);
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) return <Loading title="Loading School Details" />;
  if (error) return <div className="p-6 text-red-600">Error: {error}</div>;
  if (!organization) return <div className="p-6">Organization not found</div>;

  return (
    <div className="container mx-auto px-4 py- max-w-6xl">
      {/* Header with back button */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          onClick={handleBack}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button onClick={handleEdit} className="flex items-center gap-2">
          <Edit className="h-4 w-4" />
          Edit School
        </Button>
      </div>

      {/* Main Card */}
      <Card className="mb-8">
        <CardHeader className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="flex flex-col items-center sm:items-start gap-4">
            <Avatar className="h-32 w-32 border-4 border-white shadow-lg">
              <AvatarImage
                src={organization.logoUrl || "/default-school.png"}
                alt={organization.title}
                className="object-cover"
              />
              <AvatarFallback className="text-2xl bg-primary/10">
                {organization.title?.charAt(0) || "S"}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left">
              <CardTitle className="text-3xl font-bold mb-2">
                {organization.title}
              </CardTitle>
              <p className="text-muted-foreground flex items-center gap-2 justify-center sm:justify-start">
                <School className="h-4 w-4" />
                {organization.affiliation || "Educational Institution"}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Contact Information</h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">
                    {organization.email || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">
                    {organization.phone || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="font-medium">
                    {organization.address || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Website</p>
                  <a
                    href={organization.website || "#"}
                    className="font-medium text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {organization.website || "Not provided"}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* School Details */}
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">School Details</h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Registration Code
                  </p>
                  <p className="font-mono font-medium bg-muted px-2 py-1 rounded">
                    {organization.registrationCode || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total Students
                  </p>
                  <p className="font-medium">0</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Staff</p>
                  <p className="font-medium">0</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Established Date
                  </p>
                  <p className="font-medium">
                    1990
                    {/* {organization.establishedDate
                      ? new Date(
                          organization.establishedDate
                        ).toLocaleDateString()
                      : "Not provided"} */}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Information Card */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Description
            </h4>
            <p className="text-muted-foreground">
              {organization.bio || "No description provided."}
            </p>
          </div>

          {/* Additional fields can be added here */}
          {/* {organization.additionalInfo && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(organization.additionalInfo).map(
                ([key, value]) => (
                  <div key={key}>
                    <p className="text-sm text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </p>
                    <p className="font-medium">{value as string}</p>
                  </div>
                )
              )}
            </div>
          )} */}
        </CardContent>
      </Card>

      {/* Action Buttons at bottom */}
      <div className="flex justify-end gap-4 mt-8">
        <Button variant="outline" onClick={handleBack}>
          Cancel
        </Button>
        <Button onClick={handleEdit}>Edit Details</Button>
      </div>
    </div>
  );
}

export default SchoolDetailPage;
