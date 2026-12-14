import type { LayoutName, LayoutRegion } from "./layout-types";

export type OcrConfidence = "high" | "low";

export interface OcrBlockDebug {
  text: string;
  absoluteBox: { x: number; y: number; width: number; height: number };
  normalizedBox: { x: number; y: number; width: number; height: number };
  classification: "name" | "hp" | "set" | "number" | "rejected" | "ignored";
  rejectionReason?: string;
}

export interface OcrDebugInfo {
  selectedTemplate: LayoutName;
  templates: Record<LayoutName, {
    cardNameRegion: LayoutRegion;
    hpRegion: LayoutRegion;
    setCodeRegion: LayoutRegion;
    collectorNumberRegion: LayoutRegion;
  }>;
  blocks: OcrBlockDebug[];
  candidates: {
    templateName: LayoutName;
    rawCandidate: string;
    valid: boolean;
    rejectionReason: string;
    score: number;
  }[];
  selectedField?: string;
}

export interface OcrResult {
  name: string;
  setCode: string;
  collectorNumber: string;
  confidence: OcrConfidence;
  rawText: string;
  debug?: OcrDebugInfo;
}

export type OcrExtractionResult = OcrResult;

export interface OcrProvider {
  extractText(imageUri: string, width?: number, height?: number): Promise<OcrResult>;
}
