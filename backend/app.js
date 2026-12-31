import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import loanRoutes from "./routes/loanRoutes.js";
import collectionsRoutes from "./routes/collectionsRoutes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import paymentHistoryRoutes from "./routes/paymentHistoryRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import backupRoutes from "./routes/backupRoutes.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/collections", collectionsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/payment-history", paymentHistoryRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/backups", backupRoutes);

app.get("/", (req, res) => {
  res.send("Finance API is running");
});

export default app;
