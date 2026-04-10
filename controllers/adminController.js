import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import UserModel from "../models/userModel.js";
import { BookingModel } from "../models/bookingModel.js";

const userModel = new UserModel();

// Dashboard
export const adminDashboardPage = async (req, res) => {
    const courseCount = await CourseModel.count();
    const userCount = await userModel.getAllUsers().then(u => u.length);
    const bookingCount = await BookingModel.count();

    res.render("admin/dashboard", {
        title: "Admin Dashboard",
        stats: { courseCount, userCount, bookingCount }
    });
};

export const adminCoursesPage = async (req, res) => {
    const courses = await CourseModel.list();
    res.render("admin/courses", {
        title: "Manage Courses",
        courses
    });
};

export const adminNewCoursePage = (req, res) => {
    res.render("admin/course_new", {
        title: "New Course"
    });
};

export const adminCreateCourse = async (req, res) => {
  let { title, level, type, description, startDate, endDate, allowDropIn, price, location, duration } = req.body;

  title = title?.trim();
  level = level?.trim();
  type = type?.trim();
  description = description?.trim();
  location = location?.trim();
  duration = duration?.trim();

  if (!title || !level || !type) {
    return res.render("admin/course_new", {
      title: "New Course",
      error: "Title, level and type are required",
      title,
      description,
      startDate,
      endDate,
      allowDropIn: !!allowDropIn,
      price,
      location,
      duration,
      isBeginner: level === "beginner",
      isIntermediate: level === "intermediate",
      isAdvanced: level === "advanced",
      isWeekly: type === "WEEKLY_BLOCK",
      isWeekend: type === "WEEKEND_WORKSHOP",
    });
  }

  if (price && isNaN(price)) {
    return res.render("admin/course_new", {
      title: "New Course",
      error: "Price must be a valid number",
      title,
      description,
      startDate,
      endDate,
      allowDropIn: !!allowDropIn,
      price,
      location,
      duration,
      isBeginner: level === "beginner",
      isIntermediate: level === "intermediate",
      isAdvanced: level === "advanced",
      isWeekly: type === "WEEKLY_BLOCK",
      isWeekend: type === "WEEKEND_WORKSHOP",
    });
  }

  if (duration && isNaN(duration)) {
    return res.render("admin/course_new", {
      title: "New Course",
      error: "Duration must be a number",
      title,
      description,
      startDate,
      endDate,
      allowDropIn: !!allowDropIn,
      price,
      location,
      duration,
      isBeginner: level === "beginner",
      isIntermediate: level === "intermediate",
      isAdvanced: level === "advanced",
      isWeekly: type === "WEEKLY_BLOCK",
      isWeekend: type === "WEEKEND_WORKSHOP",
    });
  }

  if (startDate && isNaN(Date.parse(startDate))) {
    return res.render("admin/course_new", {
      title: "New Course",
      error: "Invalid start date",
      title,
      description,
      startDate,
      endDate,
      allowDropIn: !!allowDropIn,
      price,
      location,
      duration,
      isBeginner: level === "beginner",
      isIntermediate: level === "intermediate",
      isAdvanced: level === "advanced",
      isWeekly: type === "WEEKLY_BLOCK",
      isWeekend: type === "WEEKEND_WORKSHOP",
    });
  }

  if (endDate && isNaN(Date.parse(endDate))) {
    return res.render("admin/course_new", {
      title: "New Course",
      error: "Invalid end date",
      title,
      description,
      startDate,
      endDate,
      allowDropIn: !!allowDropIn,
      price,
      location,
      duration,
      isBeginner: level === "beginner",
      isIntermediate: level === "intermediate",
      isAdvanced: level === "advanced",
      isWeekly: type === "WEEKLY_BLOCK",
      isWeekend: type === "WEEKEND_WORKSHOP",
    });
  }

  await CourseModel.create({
    title,
    level,
    type,
    description,
    startDate,
    endDate,
    allowDropIn: !!allowDropIn,
    price: price ? parseFloat(price) : 0,
    location,
    duration: duration ? parseInt(duration) : 0,
  });

  res.redirect("/admin/courses");
};

export const adminEditCoursePage = async (req, res) => {
  const course = await CourseModel.findById(req.params.id);
  const viewCourse = {
    ...course,
    isBeginner: course.level === "beginner",
    isIntermediate: course.level === "intermediate",
    isAdvanced: course.level === "advanced",
    isWeekly: course.type === "WEEKLY_BLOCK",
    isWeekend: course.type === "WEEKEND_WORKSHOP",
  };
  res.render("admin/course_edit", { title: "Edit Course", course: viewCourse });
};

export const adminUpdateCourse = async (req, res) => {
  let { title, level, type, description, startDate, endDate, allowDropIn, price, location, duration } = req.body;

  title = title?.trim();
  level = level?.trim();
  type = type?.trim();
  description = description?.trim();
  location = location?.trim();
  duration = duration?.trim();

  const course = {
    _id: req.params.id,
    title,
    level,
    type,
    description,
    startDate,
    endDate,
    allowDropIn: !!allowDropIn,
    price,
    location,
    duration,
  };

  const viewCourse = {
    ...course,
    isBeginner: level === "beginner",
    isIntermediate: level === "intermediate",
    isAdvanced: level === "advanced",
    isWeekly: type === "WEEKLY_BLOCK",
    isWeekend: type === "WEEKEND_WORKSHOP",
  };

  if (!title || !level || !type) {
    return res.render("admin/course_edit", {
      title: "Edit Course",
      error: "Title, level and type are required",
      course: viewCourse,
    });
  }

  if (price && isNaN(price)) {
    return res.render("admin/course_edit", {
      title: "Edit Course",
      error: "Price must be a valid number",
      course: viewCourse,
    });
  }

  if (duration && isNaN(duration)) {
    return res.render("admin/course_edit", {
      title: "Edit Course",
      error: "Duration must be a number",
      course: viewCourse,
    });
  }

  await CourseModel.update(req.params.id, {
    title,
    level,
    type,
    description,
    startDate,
    endDate,
    allowDropIn: !!allowDropIn,
    price: price ? parseFloat(price) : 0,
    location,
    duration: duration ? parseInt(duration) : 0,
  });

  res.redirect("/admin/courses");
};

export const adminDeleteCourse = async (req, res) => {
  await CourseModel.delete(req.params.id);
  res.redirect("/admin/courses");
};


//    SESSION CRUD
export const adminSessionsPage = async (req, res) => {
  const course = await CourseModel.findById(req.params.courseId);
  const sessions = await SessionModel.listByCourse(course._id);
  res.render("admin/sessions", { title: "Manage Sessions", course, sessions });
};

export const adminNewSessionPage = async (req, res) => {
  const course = await CourseModel.findById(req.params.courseId);
  res.render("admin/session_new", { title: "New Session", course });
};

export const adminCreateSession = async (req, res) => {
    let { courseId, startDateTime, capacity } = req.body;

  if (!courseId || !startDateTime) {
    return res.render("admin/session_new", {
      title: "New Session",
      error: "Course and date/time are required"
    });
  }

  if (isNaN(Date.parse(startDateTime))) {
    return res.render("admin/session_new", {
      title: "New Session",
      error: "Invalid date/time"
    });
  }

  if (capacity && isNaN(capacity)) {
    return res.render("admin/session_new", {
      title: "New Session",
      error: "Capacity must be a number"
    });
  }

  await SessionModel.create({
    courseId,
    startDateTime,
    capacity: capacity ? parseInt(capacity) : 0
  });
  res.redirect("/admin/courses");
};

export const adminEditSessionPage = async (req, res) => {
  const session = await SessionModel.findById(req.params.id);
  res.render("admin/session_edit", { title: "Edit Session", session });
};

export const adminUpdateSession = async (req, res) => {
  await SessionModel.update(req.params.id, req.body);
  res.redirect(`/admin/courses/${req.body.courseId}/sessions`);
};

export const adminDeleteSession = async (req, res) => {
  const session = await SessionModel.findById(req.params.id);
  await SessionModel.delete(req.params.id);
  res.redirect(`/admin/courses/${session.courseId}/sessions`);
};

//    CLASS LIST
export const adminClassListPage = async (req, res) => {
  const course = await CourseModel.findById(req.params.courseId);
  const bookings = await BookingModel.findByCourse(req.params.courseId);

  const rows = await Promise.all(
    bookings.map(async (b) => {
      const user = await userModel.findById(b.userId);
      return {
        name: user.name,
        email: user.email,
        type: b.type,
        createdAt: b.createdAt
      };
    })
  );

  res.render("admin/class_list", {
    title: "Class List",
    course,
    rows
  });
};

//    USER MANAGEMENT
export const adminUsersPage = async (req, res) => {
    let users = await userModel.getAllUsers();

    users = users.map(u => ({
        ...u,
        isSelf: u._id === req.user.id,
        isNotOrganiser: u.role !== "organiser"
    }));

    res.render("admin/users", {
        title: "User Management",
        users
    });
};

export const adminPromoteUser = async (req, res) => {
  await userModel.db.update(
    { _id: req.params.id },
    { $set: { role: "organiser" } }
  );
  res.redirect("/admin/users");
};

export const adminDeleteUser = async (req, res) => {
  await userModel.deleteUser(req.params.id);
  res.redirect("/admin/users");
};