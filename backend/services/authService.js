import prisma from "../config/prisma.js";

export const loginUser = async (email, password) => {
  const staff = await prisma.staff.findUnique({
    where: {
      email: email,
    },
  });

  if (!staff) {
    throw new Error("Invalid email or password");
  }

  if (staff.password !== password) {
    throw new Error("Invalid email or password");
  }

  return {
    id: staff.id,
    name: staff.name,
    email: staff.email,
  };
};
