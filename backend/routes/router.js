const {
  signup,
  login,
  signOut,
  forgotpassword,
} = require("../controller/user.controller.js");
const { VerifyJWT } = require("../middleware/auth.js");
const express = require("express");
const router = express.Router();
const { upload } = require("../middleware/multer.middlerware.js");



router.post("/signup", upload.single("avatar"), signup);
router.post("/login", login);

router.post("/logout", VerifyJWT, signOut);

router.post("/forgotpassword", VerifyJWT, forgotpassword);
module.exports = router;
