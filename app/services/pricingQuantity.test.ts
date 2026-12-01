import assert from "node:assert/strict";
import test from "node:test";
import {parseAddOnQuantity, resolveBillableQuantity} from "./pricingQuantity";

test("parses valid add-on quantities, including zero", () => {
  assert.equal(parseAddOnQuantity(0), 0);
  assert.equal(parseAddOnQuantity(2), 2);
  assert.equal(parseAddOnQuantity("0"), 0);
  assert.equal(parseAddOnQuantity("3"), 3);
  assert.equal(parseAddOnQuantity(2.9), 2);
});

test("treats missing and invalid add-on quantities as unknown instead of zero", () => {
  for (const value of [undefined, null, "", "  ", "abc", -1, "-1", NaN, Infinity, true, [], {}]) {
    assert.equal(parseAddOnQuantity(value), null);
  }
});

test("charges only add-on units when the first position is not included", () => {
  for (const [addOnQuantity, expected] of [[0, 0], [1, 1], [2, 2]]) {
    assert.deepEqual(
      resolveBillableQuantity({addOnQuantity, includeFirstPosition: false, baseQuantity: 1}),
      {perItem: expected, total: expected}
    );
  }
});

test("adds one unit when the first position is included", () => {
  for (const [addOnQuantity, expected] of [[0, 1], [1, 2], [2, 3]]) {
    assert.deepEqual(
      resolveBillableQuantity({addOnQuantity, includeFirstPosition: true, baseQuantity: 1}),
      {perItem: expected, total: expected}
    );
  }
});

test("charges the first position for every ordered item", () => {
  assert.deepEqual(
    resolveBillableQuantity({addOnQuantity: 0, includeFirstPosition: true, baseQuantity: 2}),
    {perItem: 1, total: 2}
  );
  assert.deepEqual(
    resolveBillableQuantity({addOnQuantity: 1, includeFirstPosition: true, baseQuantity: 3}),
    {perItem: 2, total: 6}
  );
});

test("accepts the ordered quantity as a numeric string", () => {
  assert.deepEqual(
    resolveBillableQuantity({addOnQuantity: 1, includeFirstPosition: true, baseQuantity: "2"}),
    {perItem: 2, total: 4}
  );
});

test("falls back to one item when the ordered quantity is invalid", () => {
  for (const baseQuantity of [0, -2, NaN, "abc"]) {
    assert.deepEqual(
      resolveBillableQuantity({addOnQuantity: 1, includeFirstPosition: false, baseQuantity}),
      {perItem: 1, total: 1}
    );
  }
});
