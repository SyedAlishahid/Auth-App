const { v2: cloudinary } = require("cloudinary");
const fs = require("fs");

cloudinary.config({
  cloud_name: "dpxkorlle",
  api_key: "267935173868421",
  api_secret: "7MoX4Zk6znz0UmwGfMx-KqoRcfI", // FIXED
});

const uploadOnCloudinary = async (filePath) => {
  try {
    if (!filePath) return null;

    const uploadedFile = await cloudinary.uploader.upload(filePath, {
      resource_type: "image",
    });

    fs.unlinkSync(filePath); // delete temp file
    return uploadedFile;
  } catch (error) {
    console.error("Cloudinary Upload Error:", error.message);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return null;
  }
};

module.exports = { uploadOnCloudinary };
