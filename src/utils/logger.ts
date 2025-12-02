import { createLogger, format, transports } from "winston";
import path from "path";
import fs from "fs";

const logsDir = path.resolve(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const logger = createLogger({
  level: process.env.LOG_LEVEL || "debug",   
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),          
    format.json()
  ),
  transports: [
    new transports.File({ filename: path.join(logsDir, "combined.log") }),
    new transports.File({ filename: path.join(logsDir, "error.log"), level: "error" })
  ],
  exitOnError: false
});

if (process.env.NODE_ENV !== "production") {
  logger.add(new transports.Console({
    format: format.combine(
      format.colorize(),
      format.simple()
    )
  }));
}

export default logger;
