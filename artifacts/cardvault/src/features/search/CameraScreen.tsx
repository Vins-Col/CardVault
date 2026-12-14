import React, { useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Modal,
  Alert,
  LayoutChangeEvent,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import CardCaptureOverlay from "@/src/components/CardCaptureOverlay";
import { pickImageFromGallery, processCapturedImageUri } from "@/src/services/ocr/image-acquisition";
import { getOverlayFrame } from "@/src/services/ocr/geometry";

interface CameraScreenProps {
  visible: boolean;
  onClose: () => void;
  onCapture: (croppedUri: string, width: number, height: number) => void;
}

export default function CameraScreen({
  visible,
  onClose,
  onCapture,
}: CameraScreenProps) {
  const colors = useColors();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewSize, setPreviewSize] = useState<{ width: number; height: number } | null>(null);

  if (!visible) {
    return null;
  }

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={[styles.permissionContainer, { backgroundColor: colors.background }]}>
          <Feather name="camera-off" size={64} color={colors.mutedForeground} />
          <Text style={[styles.permissionText, { color: colors.foreground }]}>
            Camera permission is required to scan cards.
          </Text>
          <Pressable
            style={[styles.permissionButton, { backgroundColor: colors.primary }]}
            onPress={() => void requestPermission()}
          >
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </Pressable>
          <Pressable style={styles.cancelButton} onPress={onClose}>
            <Text style={[styles.cancelButtonText, { color: colors.mutedForeground }]}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </Modal>
    );
  }

  const handleCameraLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setPreviewSize({ width, height });
      const frame = getOverlayFrame(width, height);
      console.log(
        `[CameraView Layout]\n\nPreview dimensions:\n${width}x${height}\n\nOverlay frame:\n${Math.round(frame.x)},${Math.round(frame.y)},${Math.round(frame.width)},${Math.round(frame.height)}`
      );
    }
  };

  const handleCapturePhoto = async () => {
    if (!cameraRef.current || isProcessing) return;
    if (!previewSize || previewSize.width <= 0 || previewSize.height <= 0) {
      console.warn("[Camera V3] Warning: Capture blocked because valid preview dimensions are unavailable.");
      return;
    }
    setIsProcessing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });
      if (!photo || !photo.uri) {
        throw new Error("Failed to capture photo.");
      }
      const overlayFrame = getOverlayFrame(previewSize.width, previewSize.height);
      const res = await processCapturedImageUri(
        photo.uri,
        photo.width,
        photo.height,
        previewSize.width,
        previewSize.height,
        overlayFrame,
      );
      onCapture(res.croppedUri, res.width, res.height);
    } catch (e) {
      Alert.alert(
        "Camera Error",
        e instanceof Error ? e.message : "Could not take photo.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGalleryImport = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const res = await pickImageFromGallery();
      if (res) {
        onCapture(res.croppedUri, res.width, res.height);
      }
    } catch (e) {
      Alert.alert(
        "Gallery Error",
        e instanceof Error ? e.message : "Could not pick image.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <CameraView
          style={styles.camera}
          ref={cameraRef}
          onLayout={handleCameraLayout}
        />
        <CardCaptureOverlay visible={true} />

        <View style={styles.overlayContainer} pointerEvents="box-none">
          {/* Top Header Controls */}
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close camera"
              style={styles.iconButton}
              onPress={onClose}
            >
              <Feather name="x" size={24} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* Bottom Action Controls */}
          <View style={styles.bottomBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose from gallery"
              style={styles.actionButton}
              onPress={() => void handleGalleryImport()}
            >
              <Feather name="image" size={24} color="#FFFFFF" />
              <Text style={styles.actionLabel}>Gallery</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Capture card photo"
              style={[
                styles.captureButton,
                { borderColor: colors.primary },
              ]}
              onPress={() => void handleCapturePhoto()}
              disabled={isProcessing}
            >
              <View
                style={[
                  styles.captureButtonInner,
                  { backgroundColor: colors.primary },
                ]}
              />
            </Pressable>

            <View style={styles.spacerButton} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  camera: {
    ...StyleSheet.absoluteFill,
  },
  overlayContainer: {
    ...StyleSheet.absoluteFill,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 50,
    paddingHorizontal: 30,
  },
  actionButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
  },
  actionLabel: {
    color: "#FFFFFF",
    fontSize: 12,
    marginTop: 4,
  },
  captureButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  spacerButton: {
    width: 60,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  permissionText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  permissionButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 16,
  },
  permissionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    padding: 12,
  },
  cancelButtonText: {
    fontSize: 16,
  },
});
