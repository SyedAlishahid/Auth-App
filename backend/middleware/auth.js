const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const { User } = require("../model/User.model.js");

const VerifyJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(402).json({
        success: false,
        message: "Token not found",
      });
    }

    const decodeToken = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);

    const user = await User.findById(decodeToken?.id).select(
      "-password -refreshToken"
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Issue!",
    });
  }
};


module.exports = {VerifyJWT}