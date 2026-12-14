import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  LayoutChangeEvent,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import type { OcrExtractionResult, OcrBlockDebug } from "@/src/services/ocr/ocr-types";
import { getLayoutByName } from "@/src/services/ocr/layout-registry";
import type { LayoutName } from "@/src/services/ocr/layout-types";

export interface OcrCalibrationDebugViewProps {
  imageUri: string | null;
  extracted: OcrExtractionResult | null;
  originalUri?: string | null;
  originalWidth?: number;
  originalHeight?: number;
  processedWidth?: number;
  processedHeight?: number;
  rotation?: number;
  previewWidth?: number;
  previewHeight?: number;
  overlayFrame?: { x: number; y: number; width: number; height: number };
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  crop?: { x: number; y: number; width: number; height: number };
}

export default function OcrCalibrationDebugView({
  imageUri,
  extracted,
  originalUri,
  originalWidth,
  originalHeight,
  processedWidth,
  processedHeight,
  rotation,
  previewWidth,
  previewHeight,
  overlayFrame,
  scale,
  offsetX,
  offsetY,
  crop,
}: OcrCalibrationDebugViewProps) {
  if (!__DEV__) {
    return null;
  }

  const colors = useColors();
  const [activeView, setActiveView] = useState<"original" | "input" | "overlay">("overlay");
  const [selectedTemplate, setSelectedTemplate] = useState<LayoutName>(
    extracted?.debug?.selectedTemplate ?? "PokemonModern"
  );
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({ width: 300, height: 200 });

  const effectiveOriginalUri = originalUri ?? imageUri;
  const effectiveProcessedUri = imageUri;
  const effectiveOrigWidth = originalWidth ?? processedWidth;
  const effectiveOrigHeight = originalHeight ?? processedHeight;
  const effectiveProcWidth = processedWidth ?? 1000;
  const effectiveProcHeight = processedHeight ?? 1400;

  const currentLayout = getLayoutByName(selectedTemplate);

  const handleContainerLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setContainerSize({ width, height });
    }
  };

  const imgAspect = effectiveProcWidth / effectiveProcHeight;
  const containerAspect = containerSize.width / containerSize.height;
  let renderW = containerSize.width;
  let renderH = containerSize.height;
  let renderX = 0;
  let renderY = 0;

  if (imgAspect > containerAspect) {
    renderH = containerSize.width / imgAspect;
    renderY = (containerSize.height - renderH) / 2;
  } else {
    renderW = containerSize.height * imgAspect;
    renderX = (containerSize.width - renderW) / 2;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          OCR Calibration Debug Visualizer
        </Text>
      </View>

      <View style={[styles.segmentedControl, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Pressable
          style={[styles.segmentButton, activeView === "original" && { backgroundColor: colors.tint }]}
          onPress={() => setActiveView("original")}
        >
          <Text style={[styles.segmentText, { color: activeView === "original" ? "#fff" : colors.foreground }]}>
            Original Capture
          </Text>
        </Pressable>
        <Pressable
          style={[styles.segmentButton, activeView === "input" && { backgroundColor: colors.tint }]}
          onPress={() => setActiveView("input")}
        >
          <Text style={[styles.segmentText, { color: activeView === "input" ? "#fff" : colors.foreground }]}>
            OCR Input
          </Text>
        </Pressable>
        <Pressable
          style={[styles.segmentButton, activeView === "overlay" && { backgroundColor: colors.tint }]}
          onPress={() => setActiveView("overlay")}
        >
          <Text style={[styles.segmentText, { color: activeView === "overlay" ? "#fff" : colors.foreground }]}>
            Calibration Overlay
          </Text>
        </Pressable>
      </View>

      {activeView === "overlay" && (
        <View style={styles.templateSwitchRow}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Template:</Text>
          {(["PokemonModern", "PokemonEX", "PokemonV"] as LayoutName[]).map((tmpl) => (
            <Pressable
              key={tmpl}
              style={[
                styles.templateButton,
                { borderColor: colors.border },
                selectedTemplate === tmpl && { backgroundColor: colors.tint },
              ]}
              onPress={() => setSelectedTemplate(tmpl)}
            >
              <Text
                style={[
                  styles.templateButtonText,
                  { color: selectedTemplate === tmpl ? "#fff" : colors.foreground },
                ]}
              >
                {tmpl.replace("Pokemon", "")}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <View
        style={[styles.previewContainer, { backgroundColor: colors.background, borderColor: colors.border }]}
        onLayout={handleContainerLayout}
      >
        {activeView === "original" && (
          <View style={styles.fullBox}>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Original Capture</Text>
            {effectiveOriginalUri ? (
              <Image
                source={{ uri: effectiveOriginalUri }}
                resizeMode="contain"
                style={styles.imagePreview}
              />
            ) : (
              <Text style={[styles.unavailableText, { color: colors.mutedForeground }]}>Unavailable</Text>
            )}
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              Dimensions: {effectiveOrigWidth !== undefined && effectiveOrigHeight !== undefined ? `${effectiveOrigWidth}x${effectiveOrigHeight}` : "Unavailable"} | Rotation: {rotation !== undefined ? `${rotation}°` : "Unavailable"}
            </Text>
          </View>
        )}

        {activeView === "input" && (
          <View style={styles.fullBox}>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>OCR Input</Text>
            {effectiveProcessedUri ? (
              <Image
                source={{ uri: effectiveProcessedUri }}
                resizeMode="contain"
                style={styles.imagePreview}
              />
            ) : (
              <Text style={[styles.unavailableText, { color: colors.mutedForeground }]}>Unavailable</Text>
            )}
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              Dimensions: {processedWidth !== undefined && processedHeight !== undefined ? `${processedWidth}x${processedHeight}` : "Unavailable"}
            </Text>
          </View>
        )}

        {activeView === "overlay" && (
          <View style={styles.fullBox}>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Calibration Overlay ({selectedTemplate})</Text>
            {effectiveProcessedUri ? (
              <View style={styles.overlayWrapper}>
                <Image
                  source={{ uri: effectiveProcessedUri }}
                  resizeMode="contain"
                  style={styles.imagePreview}
                />
                {containerSize.width > 0 && containerSize.height > 0 && (
                  <View
                    style={[
                      styles.absoluteOverlayLayer,
                      {
                        left: renderX,
                        top: renderY,
                        width: renderW,
                        height: renderH,
                      },
                    ]}
                    pointerEvents="none"
                  >
                    <View
                      style={[
                        styles.regionBox,
                        {
                          left: `${currentLayout.cardNameRegion.x * 100}%`,
                          top: `${currentLayout.cardNameRegion.y * 100}%`,
                          width: `${currentLayout.cardNameRegion.width * 100}%`,
                          height: `${currentLayout.cardNameRegion.height * 100}%`,
                          borderColor: "#007AFF",
                          backgroundColor: "rgba(0, 122, 255, 0.2)",
                        },
                      ]}
                    >
                      <Text style={styles.regionLabelText}>Name</Text>
                    </View>

                    <View
                      style={[
                        styles.regionBox,
                        {
                          left: `${currentLayout.hpRegion.x * 100}%`,
                          top: `${currentLayout.hpRegion.y * 100}%`,
                          width: `${currentLayout.hpRegion.width * 100}%`,
                          height: `${currentLayout.hpRegion.height * 100}%`,
                          borderColor: "#FF3B30",
                          backgroundColor: "rgba(255, 59, 48, 0.2)",
                        },
                      ]}
                    >
                      <Text style={styles.regionLabelText}>HP</Text>
                    </View>

                    <View
                      style={[
                        styles.regionBox,
                        {
                          left: `${currentLayout.setCodeRegion.x * 100}%`,
                          top: `${currentLayout.setCodeRegion.y * 100}%`,
                          width: `${currentLayout.setCodeRegion.width * 100}%`,
                          height: `${currentLayout.setCodeRegion.height * 100}%`,
                          borderColor: "#34C759",
                          backgroundColor: "rgba(52, 199, 89, 0.2)",
                        },
                      ]}
                    >
                      <Text style={styles.regionLabelText}>Set</Text>
                    </View>

                    <View
                      style={[
                        styles.regionBox,
                        {
                          left: `${currentLayout.collectorNumberRegion.x * 100}%`,
                          top: `${currentLayout.collectorNumberRegion.y * 100}%`,
                          width: `${currentLayout.collectorNumberRegion.width * 100}%`,
                          height: `${currentLayout.collectorNumberRegion.height * 100}%`,
                          borderColor: "#A2845E",
                          backgroundColor: "rgba(162, 132, 94, 0.2)",
                        },
                      ]}
                    >
                      <Text style={styles.regionLabelText}>Number</Text>
                    </View>

                    {extracted?.debug?.blocks?.map((block: OcrBlockDebug, idx: number) => {
                      const box = block.normalizedBox;
                      if (!box) return null;
                      const isName = block.classification === "name";
                      const isHp = block.classification === "hp";
                      const isSet = block.classification === "set";
                      const isNumber = block.classification === "number";
                      const isRejected = block.classification === "rejected";
                      const borderColor = isName
                        ? "#007AFF"
                        : isHp
                        ? "#FF3B30"
                        : isSet
                        ? "#34C759"
                        : isNumber
                        ? "#A2845E"
                        : isRejected
                        ? "#8E8E93"
                        : "#AF52DE";

                      return (
                        <View
                          key={idx}
                          style={[
                            styles.ocrBox,
                            {
                              left: `${box.x * 100}%`,
                              top: `${box.y * 100}%`,
                              width: `${Math.max(box.width * 100, 2)}%`,
                              height: `${Math.max(box.height * 100, 2)}%`,
                              borderColor,
                              backgroundColor: isRejected ? "rgba(142, 142, 147, 0.15)" : "rgba(175, 82, 222, 0.15)",
                            },
                          ]}
                        >
                          <Text style={[styles.ocrBoxText, { color: borderColor }]} numberOfLines={1}>
                            {block.text} {block.rejectionReason ? `(${block.rejectionReason})` : ""}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            ) : (
              <Text style={[styles.unavailableText, { color: colors.mutedForeground }]}>Unavailable</Text>
            )}
          </View>
        )}
      </View>

      <View style={[styles.summaryBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Text style={[styles.summaryTitle, { color: colors.foreground }]}>Geometry & Diagnostic Summary</Text>
        <SummaryRow label="CameraView Preview" value={previewWidth && previewHeight ? `${previewWidth}x${previewHeight}` : "Unavailable"} colors={colors} />
        <SummaryRow label="Overlay Frame" value={overlayFrame ? `${Math.round(overlayFrame.x)},${Math.round(overlayFrame.y)},${Math.round(overlayFrame.width)},${Math.round(overlayFrame.height)}` : "Unavailable"} colors={colors} />
        <SummaryRow label="Original Dimensions" value={originalWidth && originalHeight ? `${originalWidth}x${originalHeight}` : "Unavailable"} colors={colors} />
        <SummaryRow label="Processed Dimensions" value={processedWidth && processedHeight ? `${processedWidth}x${processedHeight}` : "Unavailable"} colors={colors} />
        <SummaryRow label="Applied Rotation" value={rotation !== undefined ? `${rotation}°` : "Unavailable"} colors={colors} />
        <SummaryRow label="Preview Scale" value={scale !== undefined ? scale.toFixed(3) : "Unavailable"} colors={colors} />
        <SummaryRow label="Preview Offsets" value={offsetX !== undefined && offsetY !== undefined ? `x=${offsetX.toFixed(1)}, y=${offsetY.toFixed(1)}` : "Unavailable"} colors={colors} />
        <SummaryRow label="Source Crop" value={crop ? `${Math.round(crop.x)},${Math.round(crop.y)},${Math.round(crop.width)},${Math.round(crop.height)}` : "Unavailable"} colors={colors} />
        <SummaryRow label="Selected Template" value={extracted?.debug?.selectedTemplate ?? selectedTemplate} colors={colors} />
        <SummaryRow label="OCR Block Count" value={extracted?.debug?.blocks?.length ? String(extracted.debug.blocks.length) : "0"} colors={colors} />
      </View>
    </View>
  );
}

function SummaryRow({ label, value, colors }: { label: string; value: string; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{label}:</Text>
      <Text style={[styles.summaryValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginVertical: 12,
  },
  headerRow: {
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  segmentedControl: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 8,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "600",
  },
  templateSwitchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 6,
  },
  label: {
    fontSize: 12,
  },
  templateButton: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  templateButtonText: {
    fontSize: 11,
    fontWeight: "600",
  },
  previewContainer: {
    height: 280,
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
    marginBottom: 12,
  },
  fullBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  imagePreview: {
    width: "100%",
    height: 180,
  },
  overlayWrapper: {
    width: "100%",
    height: 180,
    position: "relative",
  },
  absoluteOverlayLayer: {
    position: "absolute",
  },
  regionBox: {
    position: "absolute",
    borderWidth: 1.5,
    borderRadius: 4,
  },
  regionLabelText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#fff",
    backgroundColor: "rgba(0,0,0,0.6)",
    alignSelf: "flex-start",
    paddingHorizontal: 2,
  },
  ocrBox: {
    position: "absolute",
    borderWidth: 1,
    borderRadius: 2,
  },
  ocrBoxText: {
    fontSize: 8,
    fontWeight: "700",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 2,
  },
  unavailableText: {
    fontSize: 12,
    fontStyle: "italic",
  },
  metaText: {
    fontSize: 10,
    marginTop: 4,
  },
  summaryBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  summaryLabel: {
    fontSize: 11,
  },
  summaryValue: {
    fontSize: 11,
    fontWeight: "600",
  },
});
