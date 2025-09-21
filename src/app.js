import "dotenv/config";
import express from "express";
import routes from "./routes";
import "./database";
import * as Sentry from "@sentry/node";
import sentryConfig from "./config/sentry";

class App {
  constructor() {
    this.server = express();

    // Inicializa o Sentry
    Sentry.init(sentryConfig);

    this.middlewares();
    this.routes();
    this.sentryErrorHandler();
    this.exceptionHandler();
  }

  middlewares() {
    // Novo jeito de usar o requestHandler
    this.server.use(
      Sentry.Handlers && Sentry.Handlers.requestHandler
        ? Sentry.Handlers.requestHandler()
        : (req, res, next) => next()
    );

    this.server.use(express.json());
    this.server.use(express.urlencoded({ extended: true }));
  }

  routes() {
    this.server.use(routes);
  }

  sentryErrorHandler() {
    // Novo jeito de usar o errorHandler
    this.server.use(
      Sentry.Handlers && Sentry.Handlers.errorHandler
        ? Sentry.Handlers.errorHandler()
        : (err, req, res, next) => next(err)
    );
  }

  exceptionHandler() {
    this.server.use(async (err, req, res, next) => {
      if (process.env.NODE_ENV === "development") {
        const Youch = require("youch");
        const errors = await new Youch(err, req).toJSON();
        return res.status(500).json(errors);
      }

      return res.status(500).json({ error: "Internal server error" });
    });
  }
}

export default new App().server;
