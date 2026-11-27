import { PrismaClient } from "@prisma/client"; // PrismaClient gives us methods to interact with MySQL.

const prisma = new PrismaClient();

export default prisma;
