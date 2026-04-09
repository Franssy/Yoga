import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { BookingModel } from "../models/bookingModel.js";

export const canReserveAllSessions = (sessions) => {
  if (!Array.isArray(sessions)) return false;

  return sessions.every(
    (s) =>
      (s.bookedCount ?? 0) < (s.capacity ?? 0) &&
      s.capacity !== undefined
  );
};

export async function bookCourseForUser(userId, courseId) {
  const course = await CourseModel.findById(courseId);
  if (!course) throw new Error("Course not found");

  const existing = await BookingModel.findExistingBooking({
    userId,
    courseId,
    type: "COURSE",
    status: { $ne: "CANCELLED" }
  });

  if (existing) {
    throw new Error("You have already booked this course");
  }

  const sessions = await SessionModel.listByCourse(courseId);
  if (sessions.length === 0) throw new Error("Course has no sessions");

  let status = "CONFIRMED";

  if (!sessions.every((s) => (s.bookedCount ?? 0) < (s.capacity ?? 0))) {
    status = "WAITLISTED";
  } else {
    for (const s of sessions) {
      await SessionModel.incrementBookedCount(s._id, 1);
    }
  };

  return BookingModel.create({
    userId,
    courseId,
    type: "COURSE",
    sessionIds: sessions.map((s) => s._id),
    status,
  });
};

export async function bookSessionForUser(userId, sessionId) {
  const session = await SessionModel.findById(sessionId);
  if (!session) throw new Error("Session not found");

  const existing = await BookingModel.findExistingBooking({
    userId,
    sessionIds: sessionId,
    type: "SESSION",
    status: { $ne: "CANCELLED" }
  });

  if (existing) {
    throw new Error("You have booked this season")
  };

  const course = await CourseModel.findById(session.courseId);
  let status = "CONFIRMED";

  if ((session.bookedCount ?? 0) >= (session.capacity ?? 0)) {
    status = "WAITLISTED";
  } else {
    await SessionModel.incrementBookedCount(sessionId, 1)
  }

  return BookingModel.create({
    userId,
    courseId: course._id,
    type: "SESSION",
    sessionIds: [session._id],
    status,
  });
};
