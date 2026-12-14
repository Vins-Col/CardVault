export const CARD_ASPECT_RATIO = 2.5 / 3.5; // width / height

export function getOverlayFrame(containerWidth: number, containerHeight: number) {
  const frameWidth = Math.min(containerWidth * 0.78, 290);
  const frameHeight = frameWidth * (3.5 / 2.5);
  const x = containerWidth > 0 ? (containerWidth - frameWidth) / 2 : 0;
  const y = containerHeight > 0 ? (containerHeight - frameHeight) / 2 : 0;
  return { x, y, width: frameWidth, height: frameHeight };
}

export interface MappedCropResult {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export function mapPreviewOverlayToSource(
  previewWidth: number,
  previewHeight: number,
  sourceWidth: number,
  sourceHeight: number,
  overlayX: number,
  overlayY: number,
  overlayWidth: number,
  overlayHeight: number,
): MappedCropResult {
  if (previewWidth <= 0 || previewHeight <= 0 || sourceWidth <= 0 || sourceHeight <= 0) {
    return { x: 0, y: 0, width: sourceWidth, height: sourceHeight, scale: 1, offsetX: 0, offsetY: 0 };
  }

  const scaleX = previewWidth / sourceWidth;
  const scaleY = previewHeight / sourceHeight;
  const scale = Math.max(scaleX, scaleY);

  const scaledSourceWidth = sourceWidth * scale;
  const scaledSourceHeight = sourceHeight * scale;

  const offsetX = (previewWidth - scaledSourceWidth) / 2;
  const offsetY = (previewHeight - scaledSourceHeight) / 2;

  const rawX = (overlayX - offsetX) / scale;
  const rawY = (overlayY - offsetY) / scale;
  const rawWidth = overlayWidth / scale;
  const rawHeight = overlayHeight / scale;

  const x = Math.max(0, Math.min(sourceWidth, Math.round(rawX)));
  const y = Math.max(0, Math.min(sourceHeight, Math.round(rawY)));
  const width = Math.max(1, Math.min(sourceWidth - x, Math.round(rawWidth)));
  const height = Math.max(1, Math.min(sourceHeight - y, Math.round(rawHeight)));

  return {
    x,
    y,
    width,
    height,
    scale,
    offsetX,
    offsetY,
  };
}

export function logCropAlignment(isLandscape: boolean) {
  console.log(
    `[Crop Alignment]\nOverlay aspect ratio:\n${CARD_ASPECT_RATIO}\nCrop aspect ratio:\n${CARD_ASPECT_RATIO}\nOrientation:\n${isLandscape ? "landscape" : "portrait"}`
  );
}
