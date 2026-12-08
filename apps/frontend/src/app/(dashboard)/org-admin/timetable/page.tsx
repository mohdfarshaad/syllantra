"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/providers/AuthProvider";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { TimetableAPI } from "@/lib/api/timetable";
import { getErrorMessage } from "@/lib/api/http";
import type {
  CreateTimetableInput,
  TimetableSlot,
} from "@/lib/types/academic.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  Plus,
  Printer,
  MoreVertical,
  Edit,
  Trash2,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

const DAYS = [
  { id: 1, name: "Monday" },
  { id: 2, name: "Tuesday" },
  { id: 3, name: "Wednesday" },
  { id: 4, name: "Thursday" },
  { id: 5, name: "Friday" },
  { id: 6, name: "Saturday" },
];

const DEFAULT_PERIOD_TIMES: Record<number, { start: string; end: string }> = {
  1: { start: "08:30", end: "09:15" },
  2: { start: "09:15", end: "10:00" },
  3: { start: "10:15", end: "11:00" },
  4: { start: "11:00", end: "11:45" },
  5: { start: "12:30", end: "13:15" },
  6: { start: "13:15", end: "14:00" },
  7: { start: "14:00", end: "14:45" },
  8: { start: "14:45", end: "15:30" },
};

type SlotFormValues = {
  dayOfWeek: number;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  teacherId: string;
};

const EMPTY_FORM: SlotFormValues = {
  dayOfWeek: 1,
  periodNumber: 1,
  startTime: DEFAULT_PERIOD_TIMES[1].start,
  endTime: DEFAULT_PERIOD_TIMES[1].end,
  subjectId: "",
  teacherId: "",
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function timeToIso(value: string): string {
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date(1970, 0, 1, hours || 0, minutes || 0, 0, 0);
  return date.toISOString();
}

function isoToTimeInput(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TimetablePage() {
  const { user } = useAuth();
  const { classDivisions, subjects, teachers, refresh } = useOrgData();
  const canManage = user?.role === "ORG_ADMIN";

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedDay, setSelectedDay] = useState(0);
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TimetableSlot | null>(null);
  const [form, setForm] = useState<SlotFormValues>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!selectedClassId && classDivisions.length > 0) {
      setSelectedClassId(classDivisions[0].id);
    }
  }, [classDivisions, selectedClassId]);

  const load = useCallback(async () => {
    if (!selectedClassId) {
      setSlots([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await TimetableAPI.getAll({
        classDivisionId: selectedClassId,
        limit: 500,
      });
      setSlots(response.timetables);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load the timetable"));
    } finally {
      setLoading(false);
    }
  }, [selectedClassId]);

  useEffect(() => {
    void load();
  }, [load]);

  const selectedClass =
    classDivisions.find((division) => division.id === selectedClassId) ?? null;

  const subjectsById = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects],
  );

  const canSchedule = subjects.length > 0 && teachers.length > 0;

  const openCreate = (dayOfWeek = 1) => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      dayOfWeek,
      subjectId: subjects[0]?.id ?? "",
      teacherId: teachers[0]?.id ?? "",
    });
    setFormOpen(true);
  };

  const openEdit = (slot: TimetableSlot) => {
    setEditing(slot);
    setForm({
      dayOfWeek: slot.dayOfWeek,
      periodNumber: slot.periodNumber,
      startTime: isoToTimeInput(slot.startTime),
      endTime: isoToTimeInput(slot.endTime),
      subjectId: slot.subjectId,
      teacherId: slot.teacherId,
    });
    setFormOpen(true);
  };

  const handlePeriodChange = (period: number) => {
    const preset = DEFAULT_PERIOD_TIMES[period];
    setForm((current) => ({
      ...current,
      periodNumber: period,
      startTime: preset?.start ?? current.startTime,
      endTime: preset?.end ?? current.endTime,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedClassId) {
      toast.error("Select a class division before scheduling a period.");
      return;
    }

    if (!form.subjectId || !form.teacherId) {
      toast.error("Choose a subject and a teacher for this period.");
      return;
    }

    const startIso = timeToIso(form.startTime);
    const endIso = timeToIso(form.endTime);

    if (new Date(endIso) <= new Date(startIso)) {
      toast.error("End time must be after the start time.");
      return;
    }

    const payload: CreateTimetableInput = {
      dayOfWeek: form.dayOfWeek,
      periodNumber: form.periodNumber,
      startTime: startIso,
      endTime: endIso,
      subjectId: form.subjectId,
      teacherId: form.teacherId,
      classDivisionId: selectedClassId,
    };

    setIsSubmitting(true);

    try {
      if (editing) {
        await TimetableAPI.update(editing.id, payload);
        toast.success("Timetable slot updated");
      } else {
        await TimetableAPI.create(payload);
        toast.success("Timetable slot added");
      }

      setFormOpen(false);
      setEditing(null);
      await load();
      void refresh();
    } catch (submitError) {
      toast.error(
        getErrorMessage(
          submitError,
          editing
            ? "Unable to update this timetable slot"
            : "Unable to create this timetable slot",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (slot: TimetableSlot) => {
    const confirmed = window.confirm(
      `Delete the ${formatTime(slot.startTime)} ${slot.subject?.name ?? "period"} slot?`,
    );

    if (!confirmed) return;

    try {
      await TimetableAPI.delete(slot.id);
      toast.success("Timetable slot deleted");
      await load();
      void refresh();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Unable to delete this slot"));
    }
  };

  const daysToRender = DAYS.filter(
    (day) => selectedDay === 0 || day.id === selectedDay,
  );

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Academic Timetable
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Schedule periods per class division. Each class can have one period per
            day and slot.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 text-xs"
          >
            <Printer className="h-4 w-4 mr-1.5" />
            Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void load()}
            disabled={loading}
            className="h-9 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          {canManage && (
            <Button
              onClick={() => openCreate(selectedDay === 0 ? 1 : selectedDay)}
              disabled={!selectedClassId || !canSchedule}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Period
            </Button>
          )}
        </div>
      </div>

      {canManage && (!canSchedule || classDivisions.length === 0) && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300 space-y-1">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" />
            Scheduling needs classes, subjects, and teachers.
          </p>
          <p>
            {classDivisions.length === 0 && (
              <>
                Create a{" "}
                <Link href="/org-admin/class-divisions" className="underline font-medium">
                  class division
                </Link>{" "}
                first.{" "}
              </>
            )}
            {subjects.length === 0 && (
              <>
                Add{" "}
                <Link href="/org-admin/subjects" className="underline font-medium">
                  subjects
                </Link>{" "}
                to the catalog.{" "}
              </>
            )}
            {teachers.length === 0 && (
              <>
                Add{" "}
                <Link href="/org-admin/teachers" className="underline font-medium">
                  teacher accounts
                </Link>{" "}
                to assign periods.
              </>
            )}
          </p>
        </div>
      )}

      <Card className="border-border/80 shadow-xs">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col gap-1 min-w-[220px]">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Class / Division
                </label>
                <select
                  value={selectedClassId}
                  onChange={(event) => setSelectedClassId(event.target.value)}
                  className="h-9 px-3 text-xs font-semibold rounded-lg border border-input bg-background"
                  disabled={classDivisions.length === 0}
                >
                  {classDivisions.length === 0 ? (
                    <option value="">No classes available</option>
                  ) : (
                    classDivisions.map((division) => (
                      <option key={division.id} value={division.id}>
                        {division.fullName} ({division.gradeLevel})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Filter day
                </label>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedDay(0)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      selectedDay === 0
                        ? "bg-indigo-600 text-white"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All Week
                  </button>
                  {DAYS.map((day) => (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => setSelectedDay(day.id)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                        selectedDay === day.id
                          ? "bg-indigo-600 text-white"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {day.name.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Badge variant="outline" className="text-xs h-7 self-start sm:self-center font-medium">
              {selectedClass?.fullName ?? "No class selected"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {daysToRender.map((day) => {
          const daySlots = slots
            .filter((slot) => slot.dayOfWeek === day.id)
            .sort((a, b) => a.periodNumber - b.periodNumber);

          return (
            <Card
              key={day.id}
              className="border-border/80 shadow-xs overflow-hidden"
            >
              <CardHeader className="py-2.5 px-4 bg-muted/40 border-b flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-indigo-600" />
                  <CardTitle className="text-sm font-bold text-foreground">
                    {day.name}
                  </CardTitle>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-muted-foreground">
                    {daySlots.length} period{daySlots.length === 1 ? "" : "s"}
                  </span>
                  {canManage && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-[11px] text-indigo-600"
                      onClick={() => openCreate(day.id)}
                      disabled={!selectedClassId || !canSchedule}
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="p-4">
                {loading ? (
                  <div className="py-6 text-center text-xs text-muted-foreground">
                    Loading schedule...
                  </div>
                ) : daySlots.length === 0 ? (
                  <div className="py-6 text-center text-xs text-muted-foreground">
                    No periods scheduled for {day.name}.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                    {daySlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="p-3 rounded-xl border border-border/80 bg-card hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors shadow-2xs space-y-2 flex flex-col justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded">
                              P-{slot.periodNumber}
                            </span>
                            {canManage && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 cursor-pointer"
                                  >
                                    <MoreVertical className="h-3 w-3 text-muted-foreground" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-36">
                                  <DropdownMenuItem
                                    onClick={() => openEdit(slot)}
                                    className="cursor-pointer"
                                  >
                                    <Edit className="h-3.5 w-3.5 mr-2" />
                                    Edit Slot
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => void handleDelete(slot)}
                                    className="text-red-600 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>

                          <h4 className="font-bold text-xs text-foreground leading-snug line-clamp-1">
                            {slot.subject?.name ?? "Subject"}
                          </h4>
                          <p className="text-[11px] text-muted-foreground line-clamp-1">
                            {slot.teacher?.fullName ?? "Teacher"}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-1 font-medium">
                            <Clock className="h-2.5 w-2.5" />
                            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-600" />
              {editing ? "Edit Period Slot" : "Add Period Slot"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {selectedClass?.fullName ?? "Selected class"} ·{" "}
              {DAYS.find((day) => day.id === form.dayOfWeek)?.name}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Day of Week
                </label>
                <select
                  value={form.dayOfWeek}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      dayOfWeek: Number(event.target.value),
                    }))
                  }
                  className="h-8 w-full px-2 text-xs rounded-md border border-input bg-background font-medium"
                  disabled={isSubmitting}
                >
                  {DAYS.map((day) => (
                    <option key={day.id} value={day.id}>
                      {day.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Period Number
                </label>
                <select
                  value={form.periodNumber}
                  onChange={(event) => handlePeriodChange(Number(event.target.value))}
                  className="h-8 w-full px-2 text-xs rounded-md border border-input bg-background font-medium"
                  disabled={isSubmitting}
                >
                  {Object.keys(DEFAULT_PERIOD_TIMES).map((period) => (
                    <option key={period} value={period}>
                      Period {period}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Start Time
                </label>
                <Input
                  type="time"
                  required
                  value={form.startTime}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      startTime: event.target.value,
                    }))
                  }
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  End Time
                </label>
                <Input
                  type="time"
                  required
                  value={form.endTime}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      endTime: event.target.value,
                    }))
                  }
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Subject
              </label>
              <select
                required
                value={form.subjectId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    subjectId: event.target.value,
                  }))
                }
                className="h-8 w-full px-2 text-xs rounded-md border border-input bg-background font-medium"
                disabled={isSubmitting || subjects.length === 0}
              >
                <option value="">Select a subject</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                    {subject.code ? ` (${subject.code})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Teacher
              </label>
              <select
                required
                value={form.teacherId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    teacherId: event.target.value,
                  }))
                }
                className="h-8 w-full px-2 text-xs rounded-md border border-input bg-background font-medium"
                disabled={isSubmitting || teachers.length === 0}
              >
                <option value="">Select a teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.fullName}
                  </option>
                ))}
              </select>
            </div>

            {subjectsById.size === 0 && (
              <p className="text-[10px] text-amber-600">
                Add subjects before creating timetable slots.
              </p>
            )}

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFormOpen(false)}
                className="text-xs"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Save Period"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
