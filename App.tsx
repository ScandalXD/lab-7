import "react-native-gesture-handler";
import React, { useMemo, useState } from "react";
import {Alert, Image, ImageBackground, LayoutChangeEvent, Pressable, StyleSheet, View} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Svg, { Circle } from "react-native-svg";

type ElementId = "light" | "water" | "earth" | "fire" | "lock";

const CORRECT: ElementId[] = ["light", "water", "earth", "fire", "lock"];
const ZONES: Record<ElementId, { x: number; y: number; r: number }> = {
  light: { x: 0.27, y: 0.38, r: 0.08 },
  water: { x: 0.43, y: 0.38, r: 0.08 },
  earth: { x: 0.59, y: 0.38, r: 0.08 },
  fire: { x: 0.74, y: 0.38, r: 0.08 },
  lock: { x: 0.50, y: 0.58, r: 0.06 },
};

export default function App() {
  const [visited, setVisited] = useState<ElementId[]>([]);
  const [success, setSuccess] = useState(false);
  const [containerSize, setContainerSize] = useState({ w: 1, h: 1 });

  const asset = Image.resolveAssetSource(require("./assets/door.png"));
  const imgW = asset?.width ?? 1;
  const imgH = asset?.height ?? 1;

  const reset = () => {
    setVisited([]);
    setSuccess(false);
  };

  const getDisplayRect = () => {
    const { w, h } = containerSize;
    const scale = Math.min(w / imgW, h / imgH);
    const dw = imgW * scale;
    const dh = imgH * scale;
    const ox = (w - dw) / 2;
    const oy = (h - dh) / 2;
    return { ox, oy, dw, dh };
  };

  const elements = useMemo(() => {
    const { ox, oy, dw, dh } = getDisplayRect();
    return (Object.keys(ZONES) as ElementId[]).map((id) => {
      const z = ZONES[id];
      return {
        id,
        cx: ox + z.x * dw,
        cy: oy + z.y * dh,
        rr: z.r * Math.min(dw, dh),
      };
    });
  }, [containerSize.w, containerSize.h, imgW, imgH]);

  const handleClick = (x: number, y: number) => {
  if (success) return;

  const { ox, oy, dw, dh } = getDisplayRect();
  if (x < ox || x > ox + dw || y < oy || y > oy + dh) return;

  const hit = elements.find((el) => {
    const dx = x - el.cx;
    const dy = y - el.cy;
    return Math.sqrt(dx * dx + dy * dy) <= el.rr;
  });

  if (!hit) return;

  if (visited.includes(hit.id)) return;

  if (hit.id === "lock") {
    const attempt = [...visited, "lock"] as ElementId[];

    const ok =
      attempt.length === CORRECT.length &&
      attempt.every((v, i) => v === CORRECT[i]);

    if (ok) {
      setSuccess(true);
      Alert.alert("Sukces!", "Magiczne drzwi zostały otwarte!", [
        { text: "OK", onPress: () => reset() },
      ]);
    } else {
      Alert.alert("Błąd", "Kombinacja nieprawidłowa. Spróbuj ponownie.", [
        { text: "OK", onPress: () => reset() },
      ]);
    }
    return;
  }
  setVisited((prev) => [...prev, hit.id]);
};

  const onContainerLayout = (e: LayoutChangeEvent) => {
    setContainerSize({
      w: e.nativeEvent.layout.width,
      h: e.nativeEvent.layout.height,
    });
  };
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.root} onLayout={onContainerLayout}>
        <Pressable
          style={styles.root}
          onPress={(e) => handleClick(e.nativeEvent.locationX, e.nativeEvent.locationY)}
        >
          <ImageBackground source={require("./assets/door.png")} style={styles.bg} resizeMode="contain">
            <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
              {elements.map((el) => {
                const isVisited = visited.includes(el.id);
                return (
                  <Circle
                    key={el.id}
                    cx={el.cx}
                    cy={el.cy}
                    r={isVisited ? el.rr * 0.95 : el.rr * 0.80}
                    fill={
                      isVisited
                        ? success
                          ? "rgba(0,200,120,0.55)"
                          : "rgba(0,255,255,0.55)"
                        : "rgba(255,255,255,0.10)"
                    }
                  />
                );
              })}
            </Svg>
          </ImageBackground>
        </Pressable>
      </View>
    </GestureHandlerRootView>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0b0f13",
  },
  bg: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
});
