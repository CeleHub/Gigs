import { config } from "../config.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, headers, retries) {
  let lastError = new Error(`Request failed for ${url}`);

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    if (attempt > 0) await sleep(1000 * 2 ** (attempt - 1));

    let response;
    try {
      response = await fetch(url, {
        headers: { "User-Agent": config.userAgent, ...headers },
        signal: AbortSignal.timeout(config.requestTimeoutMs),
        redirect: "follow",
      });
    } catch (error) {
      lastError = error;
      continue;
    }

    if (response.ok) return response;

    await response.body?.cancel().catch(() => {});
    lastError = new Error(`HTTP ${response.status} for ${url}`);
    if (response.status !== 429 && response.status < 500) throw lastError;
  }

  throw lastError;
}

export async function fetchJson(url, headers = {}, retries = 2) {
  const response = await request(url, { Accept: "application/json", ...headers }, retries);
  return response.json();
}

export async function fetchText(url, headers = {}, retries = 2) {
  const response = await request(url, headers, retries);
  return response.text();
}
