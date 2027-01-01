import { WeberProfileError } from "../weber-profile-exception/WeberProfileError";

export class Logger {
  static #listeners = new Map();

  static on(eventName, callback) {
    if (!this.#listeners.has(eventName)) {
      this.#listeners.set(eventName, []);
    }
    this.#listeners.get(eventName).push(callback);
  }

  static emit(eventName, data) {
    if (!this.#listeners.has(eventName)) return;
    this.#listeners.get(eventName).forEach((callback) => callback(data));
  }

  static setup() {
    Logger.on("error", (data) => {
      const entry = Logger.log(data.message, data.meta);
      const { message, trace, ...rest } = JSON.parse(entry);
      console.groupCollapsed(`🔴 [ERROR] ${message}`);
      console.log(rest);
      if (trace) console.log(trace.replaceAll(`${location.origin}/`, ""));
      console.groupEnd();
    });
    Logger.on("warn", (data) => {
      const entry = Logger.log(data.message, data.meta);
      const { message, trace, ...rest } = JSON.parse(entry);
      console.groupCollapsed(`🟡 [WARN] ${message}`);
      console.log(rest);
      if (trace) console.log(trace.replaceAll(`${location.origin}/`, ""));
      console.groupEnd();
    });
    Logger.on("info", (data) => {
      const entry = Logger.log(data.message, data.meta);
      const { message, trace, ...rest } = JSON.parse(entry);
      console.groupCollapsed(`🔵 [INFO] ${message}`);
      console.log(rest);
      if (trace) console.log(trace.replaceAll(`${location.origin}/`, ""));
      console.groupEnd();
    });
    Logger.on("debug", (data) => {
      const entry = Logger.log(data.message, data.meta);
      const { message, trace, ...rest } = JSON.parse(entry);
      console.groupCollapsed(`🟣 [DEBUG] ${message}`);
      console.log(rest);
      if (trace) console.log(trace.replaceAll(`${location.origin}/`, ""));
      console.groupEnd();
    });
  }

  static log(message, metadata = {}) {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      message,
      ...metadata,
    });
  }

  static throw(error, operation, meta = {}) {
    if (!(error instanceof WeberProfileError)) {
      error = new WeberProfileError(
        error.message,
        error.name || "UnknownError",
        error.context || operation,
        error.status ?? 500,
      );
    }
    const payload = {
      message: error.message,
      meta: {
        operation,
        status: error.status,
        errorName: error.name,
        errorContext: error.context,
        ...meta,
      },
    };
    Logger.emit(error.status >= 500 ? "error" : "warn", payload);
    throw error;
  }
}
