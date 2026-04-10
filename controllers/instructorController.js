import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";

const fmtDateOnly = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const instructorDashboardPage = async (req, res) => {
  const courses = await CourseModel.list({ instructorId: req.user._id });
  const courseSummaries = await Promise.all(
    courses.map(async (course) => {
      const sessions = await SessionModel.listByCourse(course._id);
      return {
        id: course._id,
        title: course.title,
        level: course.level,
        type: course.type,
        startDate: course.startDate ? fmtDateOnly(course.startDate) : "TBA",
        endDate: course.endDate ? fmtDateOnly(course.endDate) : "TBA",
        sessionsCount: sessions.length,
        location: course.location || "TBA",
        price: course.price || 0,
        duration: course.duration || 0,
      };
    })
  );

  res.render("instructor/dashboard", {
    title: "Instructor Dashboard",
    courses: courseSummaries,
    courseCount: courseSummaries.length,
  });
};
