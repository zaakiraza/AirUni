import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./src/config/env.js";
import { connectDB } from "./src/config/db.js";
import routes from "./src/routes/index.js";
import { responseHandler } from "./src/middlewares/responseHandler.js";
import { notFound, errorHandler } from "./src/middlewares/errorHandler.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientUrl }));
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(responseHandler);
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => app.listen(env.port, () => console.log(`Server running on :${env.port}`)))
  .catch((err) => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });
