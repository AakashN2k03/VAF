import { loginUser } from "../services/authService.js";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const staff = await loginUser(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: staff,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};
