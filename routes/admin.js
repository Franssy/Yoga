import { Router } from "express";
import { requireLogin, requireOrganiser } from "../middlewares/auth.js";
import {
    adminDashboardPage,
    adminCoursesPage,
    adminNewCoursePage,
    adminCreateCourse,
    adminEditCoursePage,
    adminUpdateCourse,
    adminDeleteCourse,
    adminSessionsPage,
    adminNewSessionPage,
    adminCreateSession,
    adminEditSessionPage,
    adminUpdateSession,
    adminDeleteSession,
    adminClassListPage,
    adminUsersPage,
    adminPromoteUser,
    adminDeleteUser
} from "../controllers/adminController.js";

const router = Router();

// All admin routes require login and organiser role
router.use(requireLogin);
router.use(requireOrganiser);

router.get("/", adminDashboardPage);
router.get("/courses", adminCoursesPage);
router.get("/courses/new", adminNewCoursePage);
router.post("/courses/new", adminCreateCourse);
router.get("/courses/:id/edit", adminEditCoursePage);
router.post("/courses/:id/edit", adminUpdateCourse);
router.post("/courses/:id/delete", adminDeleteCourse);
router.get("/courses/:courseId/sessions", adminSessionsPage);
router.get("/courses/:courseId/sessions/new", adminNewSessionPage);
router.post("/courses/:courseId/sessions/new", adminCreateSession);
router.get("/sessions/:id/edit", adminEditSessionPage);
router.post("/sessions/:id/edit", adminUpdateSession);
router.post("/sessions/:id/delete", adminDeleteSession);
router.get("/courses/:courseId/classlist", adminClassListPage);
router.get("/users", adminUsersPage);
router.post("/users/:id/promote", adminPromoteUser);
router.post("/users/:id/delete", adminDeleteUser);

export default router;