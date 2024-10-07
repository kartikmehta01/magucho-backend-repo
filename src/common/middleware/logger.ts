import { createLogger, format, transports } from 'winston';

const logLevel = 'info';

export const logConfig = {
  level: logLevel,
  format: format.combine(
    // format.colorize(),
    // ecsFormat(),
    format.timestamp(),
    format.errors({ stack: true }),
    format.splat(),
    format.json(),
    format.printf(({ timestamp, level, message, ...meta }) => {
      let logMessage = `${timestamp} ${level}: ${message}`;
      if (Object.keys(meta).length > 0) {
        logMessage += ` ${JSON.stringify(meta)}`;
      }
      return logMessage;
    }),
  ),
  transports: [new transports.Console()],
};

const logger = createLogger(logConfig);

export default logger;
