import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "../../../../../../packages/ui/ui/input";
import { Label } from "@radix-ui/react-label";

function SettingsPage() {
  return (
    <div>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Settings</h1>

        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>Update your profile information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input defaultValue="John Doe" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" defaultValue="john@example.com" />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input type="tel" defaultValue="+1 234 567 8900" />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <textarea
                className="w-full p-2 border rounded-md min-h-24"
                defaultValue="Experienced educator passionate about technology and learning."
              />
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Save Changes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
            <CardDescription>
              Manage how you receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              "Email notifications for new enrollments",
              "Push notifications for messages",
              "Weekly activity summary",
              "Course completion alerts",
            ].map((pref, idx) => (
              <div key={idx} className="flex items-center justify-between py-2">
                <span className="text-sm">{pref}</span>
                <input type="checkbox" defaultChecked className="h-4 w-4" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SettingsPage;
