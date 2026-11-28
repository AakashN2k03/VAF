import jwt from "jsonwebtoken";

const protect = (req, res, next) => {
  try {
    // Get JWT from browser cookie
    const token = req.cookies.accessToken;

    // Check whether token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login.",
      });
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    // Store staff ID in request
    req.staffId = decoded.staffId;

    // Continue to next middleware or controller
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
    });
  }
};

export default protect;
