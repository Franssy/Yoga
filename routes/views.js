// routes/views.js
import { Router } from "express";
import {
  homePage,
  courseDetailPage,
  courseBookingPage,
  sessionBookingPage,
  postBookCourse,
  postBookSession,
  bookingConfirmationPage,
  loginPage,
  registerPage,
  postLogin,
  postRegister,
  logout
} from "../controllers/viewsController.js";

import { coursesListPage } from "../controllers/coursesListController.js";

const router = Router();

router.get("/", homePage);
router.get("/courses", coursesListPage);
router.get("/courses/:id", courseDetailPage);
router.get("/courses/:id/book", courseBookingPage);
router.get("/sessions/:id/book", sessionBookingPage);
router.post("/courses/:id/book", postBookCourse);
router.post("/sessions/:id/book", postBookSession);
router.get("/bookings/:bookingId", bookingConfirmationPage);
router.get("/login", loginPage);
router.post("/login", postLogin);
router.get("/register", registerPage);
router.post("/register", postRegister);
router.get("/logout", logout);

export default router;
