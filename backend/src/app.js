import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import routes from "./routes/index.js";
import { checkOrigin } from "./middleware/originMiddleware.js";

const app = express();
// O Render fica na frente da API (proxy)
if (env.nodeEnv === "production") app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(checkOrigin);

app.use("/api/v1", routes);

app.use(notFound);
app.use(errorHandler);

export default app;