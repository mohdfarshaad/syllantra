export interface Timetable {
  id: string;
  dayOfWeek: number;
  periodNumber: number;
  startTime: Date;
  endTime: Date;
  subjectId: string;
  teacherId: string;
  classDivisionId: string;
}
