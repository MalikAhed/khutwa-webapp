import test from "node:test";
import assert from "node:assert/strict";
import { readAppConfig } from "../src/app/app-config.js";

const documentFor = (accountMode, catalog) => ({
  baseURI:"https://example.com/learn/",
  querySelector:selector => {
    const value = selector === 'meta[name="learn-account-mode"]' ? accountMode : catalog;
    return value ? { getAttribute:() => value } : null;
  },
});

test("HTTP accounts retain the deployment-relative API path", () => {
  assert.deepEqual(readAppConfig(documentFor("http")), { accountMode:"http", apiBase:"/learn/api/auth", fullPalestineAvailable:true });
});

test("API-free packages use the supported local account adapter", () => {
  assert.deepEqual(readAppConfig(documentFor("fixture")), { accountMode:"fixture", apiBase:null, fullPalestineAvailable:true });
});

test("a Gaza-only backend keeps the full catalog unavailable", () => {
  assert.equal(readAppConfig(documentFor("http","gaza")).fullPalestineAvailable, false);
});

test("invalid account modes fail instead of enabling an accidental bypass", () => {
  for (const mode of [null, "invalid"]) assert.throws(() => readAppConfig(documentFor(mode)), /account mode/);
});
