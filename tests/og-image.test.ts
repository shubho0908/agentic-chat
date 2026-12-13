import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";

import { contentType } from "@/app/opengraph-image";
import { ogSize, renderOgImage } from "@/components/og/ogImage";

test("renders a full-size social image light enough for link previews", async () => {
  const response = await renderOgImage();
  const image = Buffer.from(await response.arrayBuffer());
  const { format, width, height } = await sharp(image).metadata();

  assert.equal(response.headers.get("content-type"), contentType);
  assert.equal(format, "jpeg");
  assert.deepEqual({ width, height }, ogSize);
  assert.ok(image.byteLength <= 300 * 1024, `${image.byteLength} bytes`);
});
