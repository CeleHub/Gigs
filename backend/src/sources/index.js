import { config } from "../config.js";
import { arbeitnow } from "./arbeitnow.js";
import { greenhouse } from "./greenhouse.js";
import { lever } from "./lever.js";
import { remoteok } from "./remoteok.js";
import { remotive } from "./remotive.js";
import { weworkremotely } from "./weworkremotely.js";

const ALL_SOURCES = [remoteok, remotive, arbeitnow, weworkremotely, greenhouse, lever];

export function activeSources() {
  const allowed = config.enabledSources;
  return ALL_SOURCES.filter(
    (source) =>
      source.isConfigured() && (allowed.length === 0 || allowed.includes(source.name)),
  );
}

export function findSource(name) {
  return ALL_SOURCES.find((source) => source.name === name) ?? null;
}
