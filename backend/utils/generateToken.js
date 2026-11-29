import jwt from "jsonwebtoken";

const generateToken = (staffId) => {
  return jwt.sign({ staffId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "7d",
  });
};

export default generateToken;
