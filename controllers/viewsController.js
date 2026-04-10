// controllers/viewsController.js
import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import UserModel from "../models/userModel.js";
import {
  bookCourseForUser,
  bookSessionForUser,
} from "../services/bookingService.js";
import { BookingModel } from "../models/bookingModel.js";

const userModel = new UserModel();

const fmtDate = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
const fmtDateOnly = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const homePage = async (req, res, next) => {
  try {
    const { level, q } = req.query;
    const courses = await CourseModel.list();

    const filtered = courses.filter((c) => {
      let match = true;

      if (level && c.level !== level) {
        match = false;
      }

      if (q) {
        const search = q.toLowerCase();
        const text = `${c.title} ${c.description}`.toLowerCase();
        if (!text.includes(search)) {
          match = false;
        }
      }

      return match;
    });

    const cards = await Promise.all(
      filtered.map(async (c) => {
        const sessions = await SessionModel.listByCourse(c._id);
        const nextSession = sessions[0];
        return {
          id: c._id,
          title: c.title,
          level: c.level,
          type: c.type,
          allowDropIn: c.allowDropIn,
          startDate: c.startDate ? fmtDateOnly(c.startDate) : "",
          endDate: c.endDate ? fmtDateOnly(c.endDate) : "",
          nextSession: nextSession ? fmtDate(nextSession.startDateTime) : "TBA",
          sessionsCount: sessions.length,
          description: c.description,
          location: c.location,
          price: c.price,
          duration: c.duration,
        };
      })
    );
    res.render("home", {
      title: "Home",
      user: req.user,
      courses: cards,
      filters: {
        level: level || "",
        q: q || "",
        isBeginner: level === "beginner",
        isIntermediate: level === "intermediate",
        isAdvanced: level === "advanced",
      },
    });
  } catch (err) {
    next(err);
  }
};

export const courseDetailPage = async (req, res, next) => {
  try {
    const courseId = req.params.id;
    const course = await CourseModel.findById(courseId);
    if (!course)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Course not found" });

    const sessions = await SessionModel.listByCourse(courseId);
    const rows = sessions.map((s) => ({
      id: s._id,
      start: fmtDate(s.startDateTime),
      end: fmtDate(s.endDateTime),
      capacity: s.capacity,
      booked: s.bookedCount ?? 0,
      remaining: Math.max(0, (s.capacity ?? 0) - (s.bookedCount ?? 0)),
      isFull: (s.bookedCount ?? 0) >= (s.capacity ?? 0),
    }));

    res.render("course", {
      title: course.title,
      user: req.user,
      course: {
        id: course._id,
        title: course.title,
        level: course.level,
        type: course.type,
        allowDropIn: course.allowDropIn,
        startDate: course.startDate ? fmtDateOnly(course.startDate) : "",
        endDate: course.endDate ? fmtDateOnly(course.endDate) : "",
        description: course.description,
        location: course.location,
        price: course.price,
        duration: course.duration
      },
      sessions: rows,
      sessionsCount: sessions.length,
    });
  } catch (err) {
    next(err);
  }
};

export const courseBookingPage = async (req, res, next) => {
  try {
    const courseId = req.params.id;
    const course = await CourseModel.findById(courseId);
    if (!course)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Course not found" });

    const sessions = await SessionModel.listByCourse(courseId);
    const rows = sessions.map((s) => ({
      id: s._id,
      start: fmtDate(s.startDateTime),
      end: fmtDate(s.endDateTime),
      capacity: s.capacity,
      booked: s.bookedCount ?? 0,
      remaining: Math.max(0, (s.capacity ?? 0) - (s.bookedCount ?? 0)),
      isFull: (s.bookedCount ?? 0) >= (s.capacity ?? 0),
    }));

    res.render("course_book", {
      title: `Book ${course.title}`,
      user: req.user,
      course: {
        id: course._id,
        title: course.title,
        level: course.level,
        type: course.type,
        allowDropIn: course.allowDropIn,
        startDate: course.startDate ? fmtDateOnly(course.startDate) : "",
        endDate: course.endDate ? fmtDateOnly(course.endDate) : "",
        description: course.description,
        location: course.location,
        price: course.price,
        duration: course.duration,
      },
      sessions: rows,
      sessionsCount: rows.length,
      notes: "",
    });
  } catch (err) {
    next(err);
  }
};

export const sessionBookingPage = async (req, res, next) => {
  try {
    const sessionId = req.params.id;
    const session = await SessionModel.findById(sessionId);
    if (!session)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Session not found" });

    const course = await CourseModel.findById(session.courseId);
    if (!course)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Course not found" });

    res.render("session_book", {
      title: `Book session for ${course.title}`,
      user: req.user,
      course: {
        id: course._id,
        title: course.title,
        level: course.level,
        type: course.type,
        allowDropIn: course.allowDropIn,
        startDate: course.startDate ? fmtDateOnly(course.startDate) : "",
        endDate: course.endDate ? fmtDateOnly(course.endDate) : "",
        description: course.description,
        location: course.location,
        price: course.price,
        duration: course.duration,
      },
      session: {
        id: session._id,
        start: fmtDate(session.startDateTime),
        end: fmtDate(session.endDateTime),
        capacity: session.capacity,
        booked: session.bookedCount ?? 0,
        remaining: Math.max(0, (session.capacity ?? 0) - (session.bookedCount ?? 0)),
        isFull: (session.bookedCount ?? 0) >= (session.capacity ?? 0),
      },
      notes: "",
    });
  } catch (err) {
    next(err);
  }
};

export const postBookCourse = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    if (!courseId) {
      return res.status(400).render("error", {
        title: "Booking failed",
        message: "Invalid course"
      });
    }

    if (!req.user || !req.user._id) {
      return res.redirect("/login");
    }

    const booking = await bookCourseForUser(req.user._id, courseId);
    res.redirect(`/bookings/${booking._id}?status=${booking.status}`);
  } catch (err) {
    res
      .status(400)
      .render("error", { title: "Booking failed", message: err.message });
  }
};

export const postBookSession = async (req, res, next) => {
  try {
    const sessionId = req.params.id;

    if (!sessionId) {
      return res.status(400).render("error", {
        title: "Booking failed",
        message: "Invalid session"
      });
    }

    if (!req.user || !req.user._id) {
      return res.redirect("/login");
    }

    const booking = await bookSessionForUser(req.user._id, sessionId);

    res.redirect(`/bookings/${booking._id}?status=${booking.status}`);
  } catch (err) {
    const message =
      err.code === "DROPIN_NOT_ALLOWED"
        ? "Drop-ins are not allowed for this course."
        : err.message;
    res.status(400).render("error", { title: "Booking failed", message });
  }
};

export const bookingConfirmationPage = async (req, res, next) => {
  try {
    const bookingId = req.params.bookingId;
    const booking = await BookingModel.findById(bookingId);
    if (!booking)
      return res
        .status(404)
        .render("error", { title: "Not found", message: "Booking not found" });

    res.render("booking_confirmation", {
      title: "Booking confirmation",
      booking: {
        id: booking._id,
        type: booking.type,
        status: req.query.status || booking.status,
        createdAt: booking.createdAt ? fmtDate(booking.createdAt) : "",
      },
    });
  } catch (err) {
    next(err);
  }
};

export const loginPage = async(req, res) => {
  res.render("login", {
    title: "Login"
  });
};

export const registerPage = (req, res) => {
  res.render("register", {
    title: "Register"
  });
};

export const postLogin = async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "").trim();

  const user = await userModel.authenticate(email, password);
  if (!user) {
    return res.render("login", {
      title: "Login",
      error: "Invalid email or password"
    });
  }

  req.session.userId = user._id;
  res.redirect("/");
};

export const postRegister = async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "").trim();

  const existing = await userModel.findByEmail(email);
  if (existing) {
    return res.render("register", {
      title: "Register",
      error: "Email already exists",
    });
  }

  const user = await userModel.createUser({ name, email, password });
  req.session.userId = user._id;

  res.redirect("/");
};

export const logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  })
}
