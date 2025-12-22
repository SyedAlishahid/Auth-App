const { User } = require("../model/User.model.js");
const bcrypt = require("bcryptjs");
const { uploadOnCloudinary } = require("../utils/cloudinary.js");

const generateToken = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.log("Token generation error:", error.message);
    throw error;
  }
};

const signup = async (req, res) => {
  try {
    const { username, email, password, fullname } = req.body;

    if (!username || !email || !password || !fullname) {
      return res.status(400).json({
        success: false,
        message: "All Field mandatory",
      });
    }

    const existedUser = await User.findOne({ email });

    if (existedUser) {
      return res.status(400).json({
        success: false,
        message: "User Already existed",
      });
    }

    const avatarPath = req.file;
    if (!avatarPath) {
      return res.status(500).json({
        success: false,
        message: "Avatar Path not found!",
      });
    }

    const cloundinaryUpload = await uploadOnCloudinary(avatarPath?.path);
    if (!cloundinaryUpload) {
      return res.status(500).json({
        success: false,
        message: "Avatar upload failed",
      });
    }

    const newUser = await User.create({
      username,
      email,
      password,
      fullname,
     avatar: cloundinaryUpload.url
    });

    const hideCredientials = await User.findById(newUser._id).select(
      "-password -refreshToken"
    );

    return res.status(200).json({
      success: true,
      message: "User Created Successfully!",
      Payload: hideCredientials,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const userInfo = await User.findOne({ email });
    if (!userInfo) {
      return res.status(500).json({
        success: false,
        message: "User not found!",
      });
    }

    const passChecker = await userInfo.comparePassword(password);

    if (!passChecker) {
      return res.status(500).json({
        success: false,
        message: "Invalid Password!",
      });
    }

    const { accessToken, refreshToken } = await generateToken(userInfo._id);

    const user = await User.findById(userInfo._id).select(
      "-password -refreshToken"
    );

    const opt = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, opt)
      .cookie("refreshToken", refreshToken, opt)
      .json({
        success: true,
        message: "User login successfully!",
        Payload: user,
        cookies: accessToken,
        refreshToken,
      });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const signOut = async (req, res) => {
  try {
    await User.findByIdAndUpdate(
      req.user?._id,
      {
        $set: {
          refreshToken: null,
        },
      },
      {
        new: true,
      }
    );

    const userInfo = await User.findById(req.user?._id).select(
      "-password -refreshToken"
    );

    const opt = {
      secure: true,
      httpOnly: true,
    };

    return res
      .status(200)
      .clearCookie("accessToken", opt)
      .clearCookie("refreshToken", opt)
      .json({
        success: true,
        message: "User Logged Out successfully!",
        user: userInfo,
      });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const forgotpassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Both password are not same!",
      });
    }

    const user = await User.findById(req.user?._id);

    const comparePassword = await user.comparePassword(oldPassword);
    if (!comparePassword) {
      return res.status(400).json({
        success: false,
        message: "Wrong password!",
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  signup,
  login,
  signOut,
  forgotpassword,
};
