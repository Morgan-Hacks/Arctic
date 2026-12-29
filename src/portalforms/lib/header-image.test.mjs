import assert from "node:assert/strict";
import test from "node:test";
import { headerImageResponse, headerImageVersion } from "./header-image.ts";

const image = (bytes) => `data:image/webp;base64,${Buffer.from(bytes).toString("base64")}`;
const first = image("first picture");
const second = image("second picture");
const KEPT = "private, max-age=31536000, immutable";

test("the current version gets its exact bytes and may be kept for good", async () => {
  const response = headerImageResponse(first, headerImageVersion(first));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/webp");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("cache-control"), KEPT);
  assert.equal(Buffer.from(await response.arrayBuffer()).toString(), "first picture");
});

test("a new image is a new URL", () => {
  assert.notEqual(headerImageVersion(first), headerImageVersion(second));
});

test("an old, missing or made-up version gets the current image but is never kept", async () => {
  // The image changed between the page being rendered and the image being fetched.
  for (const requested of [headerImageVersion(first), null, "", "nonsense"]) {
    const response = headerImageResponse(second, requested);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(Buffer.from(await response.arrayBuffer()).toString(), "second picture");
  }
});

test("a form without an image is a 404 that is not kept", () => {
  const response = headerImageResponse(null, "anything");
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("cache-control"), "no-store");
});
