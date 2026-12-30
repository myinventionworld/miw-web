import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { describe, test } from "node:test";

import { clientResources } from "./client-resources.ts";

const NAMESPACES = ["common", "stations", "projects", "console", "about"];
const read = (locale, ns) =>
  JSON.parse(readFileSync(new URL(`../../locales/${locale}/${ns}.json`, import.meta.url), "utf8"));
const load = (...locales) =>
  Object.fromEntries(
    locales.map((l) => [l, Object.fromEntries(NAMESPACES.map((ns) => [ns, read(l, ns)]))]),
  );

describe("clientResources", () => {
  test("leaves the case-study texts out and keeps what the cards show", () => {
    const { en } = clientResources(load("en"), "en", "en");
    assert.equal(en.projects.boowie.pitch, undefined);
    assert.equal(en.projects.boowie.solutions, undefined);
    assert.equal(en.projects.boowie.short, read("en", "projects").boowie.short);
    assert.deepEqual(en.projects.boowie.mixer, read("en", "projects").boowie.mixer);
    assert.deepEqual(en.common, read("en", "common"));
  });

  test("sends English only for keys the page's language lacks", () => {
    const resources = {
      ru: { common: { nav: { work: "Работы" } } },
      en: { common: { nav: { work: "Work", about: "About" }, status: "Open" } },
    };
    assert.deepEqual(clientResources(resources, "ru", "en"), {
      ru: { common: { nav: { work: "Работы" } } },
      en: { common: { nav: { about: "About" }, status: "Open" } },
    });
  });

  test("does not change the server's dictionary", () => {
    const resources = load("cs", "en");
    const before = structuredClone(resources);
    clientResources(resources, "cs", "en");
    assert.deepEqual(resources, before);
  });

  test("no client component reads a text that is left out", () => {
    const dir = new URL("../", import.meta.url);
    const left = /\.(pitch|metaDescription|credit|metrics|problem|design|changes|solutions|stages|results)\b[^(]*`\)/;
    for (const file of readdirSync(dir, { recursive: true })) {
      if (!file.endsWith(".tsx")) continue;
      const source = readFileSync(new URL(file, dir), "utf8");
      if (!source.startsWith('"use client"')) continue;
      for (const [call] of source.matchAll(/\bt\([^)]*\)/g)) assert.doesNotMatch(call, left, file);
    }
  });
});
