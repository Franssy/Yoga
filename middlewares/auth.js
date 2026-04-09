import UserModel from "../models/userModel";

const userModel = new UserModel();

export const attachUser = async (req, res, next) => {
    try {
        if (!req.session.userId) {
            req.user = null;
            res.locals.user = null;
            return next();
        }

        const user = await userModel.findById(req.session.userId);

        if (!user) {
            req.user = null;
            res.locals.user = null;
            return next();
        }

        req.user = user;
        res.locals.user = user;
        next();

    } catch (err) {
        next(err);
    }
};

// Require login for protected pages
export const requireLogin = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.redirect("/login");
    }

    const user = await userModel.findById(req.session.userId);

    if (!user) {
      req.session.destroy(() => {});
      return res.redirect("/login");
    }

    if (user) {
        user.isOrganiser = user.role === "organiser";
    }

    res.locals.user = user;

    next();
  } catch (err) {
    next(err);
  }
};

// Require organiser role
export const requireOrganiser = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.redirect("/login");
    }

    const user = await userModel.findById(req.session.userId);

    if (!user || user.role !== "organiser") {
      return res.status(403).render("error", {
        title: "Forbidden",
        message: "You do not have permission to access this page."
      });
    }

    req.user = user;
    res.locals.user = user;

    next();
  } catch (err) {
    next(err);
  }
};