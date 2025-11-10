import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Video } from "lucide-react";

function SchedulePage() {
  return (
    <div>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Schedule</h1>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Calendar className="h-4 w-4 mr-2" />
            Add Event
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Weekly Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  {
                    day: "Monday",
                    time: "10:00 AM",
                    title: "React Advanced Patterns",
                    type: "Live Class",
                  },
                  {
                    day: "Monday",
                    time: "2:00 PM",
                    title: "Office Hours",
                    type: "Meeting",
                  },
                  {
                    day: "Wednesday",
                    time: "11:00 AM",
                    title: "Python Workshop",
                    type: "Workshop",
                  },
                  {
                    day: "Friday",
                    time: "3:00 PM",
                    title: "Code Review Session",
                    type: "Review",
                  },
                ].map((event, idx) => (
                  <div
                    key={idx}
                    className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="text-center min-w-24">
                      <p className="text-sm font-medium text-gray-600">
                        {event.day}
                      </p>
                      <p className="text-lg font-bold">{event.time}</p>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold">{event.title}</h4>
                      <p className="text-sm text-gray-600">{event.type}</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <Video className="h-4 w-4 mr-1" />
                      Join
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { date: "Oct 24", title: "Assignment Due", color: "red" },
                  { date: "Oct 26", title: "Parent Meeting", color: "blue" },
                  { date: "Oct 28", title: "Workshop", color: "green" },
                  { date: "Nov 01", title: "Exam Week", color: "orange" },
                ].map((event, idx) => (
                  <div
                    key={idx}
                    className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div
                      className={`h-10 w-10 rounded-lg bg-${event.color}-100 flex items-center justify-center flex-shrink-0`}
                    >
                      <Calendar className={`h-5 w-5 text-${event.color}-600`} />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{event.title}</p>
                      <p className="text-xs text-gray-500">{event.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default SchedulePage;
