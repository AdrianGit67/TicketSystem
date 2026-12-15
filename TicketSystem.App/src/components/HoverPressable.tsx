import { colors } from "@/constants/theme";
import { useState } from "react";
import { Pressable, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from "react-native";

type Props = Omit<PressableProps, "style"> & { style?: StyleProp<ViewStyle> };

export function HoverPressable({ style, ...props }: Props) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      {...props}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={StyleSheet.flatten([style, hovered && styles.hovered])}
    />
  );
}

const styles = StyleSheet.create({
  hovered: { backgroundColor: colors.hover, boxShadow: "0 4px 14px rgba(0, 0, 128, 0.18)" },
});
