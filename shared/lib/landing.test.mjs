import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  CROSSFADE,
  LANDING,
  TAKEOFF,
  landingMarkFor,
  markTakeoff,
  rememberDeparture,
  rememberedStation,
  sectionFromHash,
  transitionType,
} from "./landing.ts";

describe("sectionFromHash", () => {
  test("reads a station or the console", () => {
    assert.equal(sectionFromHash("#backend"), "backend");
    assert.equal(sectionFromHash("#commerce"), "commerce");
    assert.equal(sectionFromHash("labs"), "labs");
    assert.equal(sectionFromHash("#team"), "team");
    assert.equal(sectionFromHash("#transmission"), "transmission");
  });

  test("ignores anything else", () => {
    assert.equal(sectionFromHash(""), null);
    assert.equal(sectionFromHash("#"), null);
    assert.equal(sectionFromHash("#guild"), null);
    assert.equal(sectionFromHash("#team-mykhailo"), null);
    assert.equal(sectionFromHash("#Labs"), null);
  });
});

describe("transitionType", () => {
  test("flight to a light page lands, the way back takes off", () => {
    assert.equal(transitionType("flight", "light"), LANDING);
    assert.equal(transitionType("light", "flight"), TAKEOFF);
  });

  test("between light pages it is a crossfade", () => {
    assert.equal(transitionType("light", "light"), CROSSFADE);
    assert.equal(transitionType("flight", "flight"), CROSSFADE);
  });
});

describe("landingMarkFor", () => {
  test("About takes the cover, a case study its own product", () => {
    assert.equal(landingMarkFor("/en/about", "boowie"), "cover");
    assert.equal(landingMarkFor("/cs/work/omnibus", "boowie"), "product:omnibus");
  });

  test("Work takes the station's product, or none", () => {
    assert.equal(landingMarkFor("/ru/work", "boowie"), "product:boowie");
    assert.equal(landingMarkFor("/en/work", null), null);
  });

  test("other pages take nothing", () => {
    assert.equal(landingMarkFor("/en/terms", "boowie"), null);
    assert.equal(landingMarkFor("/en", "boowie"), null);
  });
});

describe("markTakeoff", () => {
  test("a link home forgets the station, the browser's Back does not", (t) => {
    const store = new Map();
    t.after(() => delete globalThis.sessionStorage);
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, v),
        removeItem: (k) => store.delete(k),
      },
    });

    rememberDeparture("commerce");
    assert.equal(rememberedStation(), "commerce");
    markTakeoff();
    assert.equal(rememberedStation(), null);
  });
});
