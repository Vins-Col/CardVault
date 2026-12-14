import { mapPreviewOverlayToSource, getOverlayFrame, CARD_ASPECT_RATIO } from "./geometry";

function assertEq(actual: unknown, expected: unknown, message: string) {
  if (actual !== expected) {
    throw new Error(`Assertion failed: ${message} (expected ${expected}, got ${actual})`);
  }
}

function assertApprox(actual: number, expected: number, tolerance = 2, message: string) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`Assertion failed: ${message} (expected ~${expected}, got ${actual})`);
  }
}

// 1. Portrait preview and portrait source with cover scaling & horizontal overflow
const previewWidth = 411.43;
const previewHeight = 891.43;
const sourceWidth = 3060;
const sourceHeight = 4080;

const overlay = getOverlayFrame(previewWidth, previewHeight);
const mapped = mapPreviewOverlayToSource(
  previewWidth,
  previewHeight,
  sourceWidth,
  sourceHeight,
  overlay.x,
  overlay.y,
  overlay.width,
  overlay.height,
);

console.log("Mapped test result:", mapped);

// Check scale (cover scaling: max(411.43/3060, 891.43/4080) = max(0.13445, 0.21848) = 0.21848)
assertApprox(mapped.scale, 891.43 / 4080, 0.001, "Cover scale calculation");

// Check horizontal overflow & offsets (horizontal overflow because scaled source width > preview width)
if (mapped.offsetX >= 0) {
  throw new Error("Expected negative horizontal offset (horizontal overflow)");
}

// Check mapped crop inside source bounds
if (mapped.x < 0 || mapped.y < 0 || mapped.x + mapped.width > sourceWidth || mapped.y + mapped.height > sourceHeight) {
  throw new Error("Mapped crop out of source bounds");
}

// Check crop aspect ratio matching overlay aspect ratio (width / height ~ CARD_ASPECT_RATIO)
const cropAspect = mapped.width / mapped.height;
assertApprox(cropAspect, CARD_ASPECT_RATIO, 0.05, "Crop aspect ratio matching overlay aspect ratio");

// 2. Vertical overflow test case (wide preview, tall source)
const widePreviewWidth = 1000;
const widePreviewHeight = 500;
const tallMapped = mapPreviewOverlayToSource(
  widePreviewWidth,
  widePreviewHeight,
  sourceWidth,
  sourceHeight,
  100,
  50,
  200,
  300,
);
assertEq(tallMapped.scale, widePreviewWidth / sourceWidth, "Vertical overflow scale");
if (tallMapped.offsetY >= 0) {
  throw new Error("Expected negative vertical offset for vertical overflow");
}

console.log("All geometry unit tests passed successfully!");
