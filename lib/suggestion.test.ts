import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSuggestion } from "./suggestion.ts";

test('keeps "High"', () => {
  assert.equal(checkSuggestion({ priority: "High" }), "High");
});

test('drops "URGENT"', () => {
  assert.equal(checkSuggestion({ priority: "URGENT" }), null);
});

test("no answer gives nothing", () => {
  assert.equal(checkSuggestion(null), null);
  assert.equal(checkSuggestion(undefined), null);
  assert.equal(checkSuggestion(""), null);
  assert.equal(checkSuggestion({}), null);
});
