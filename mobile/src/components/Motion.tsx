import { useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable as NativePressable,
  type PressableProps,
  type ViewProps,
} from "react-native";

export function Pressable({ style, ...props }: PressableProps) {
  return (
    <NativePressable
      {...props}
      style={(state) => [
        typeof style === "function" ? style(state) : style,
        state.pressed && { opacity: 0.76 },
      ]}
    />
  );
}

export function MotionView({ style, ...props }: ViewProps) {
  const progress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;
    let animation: Animated.CompositeAnimation | undefined;

    function applyPreference(reduceMotion: boolean) {
      if (!mounted) return;
      animation?.stop();
      if (reduceMotion) {
        progress.setValue(1);
        return;
      }

      progress.setValue(0);
      animation = Animated.timing(progress, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      });
      animation.start();
    }

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      applyPreference
    );
    void AccessibilityInfo.isReduceMotionEnabled().then(applyPreference, () => {});

    return () => {
      mounted = false;
      subscription.remove();
      animation?.stop();
    };
  }, [progress]);

  return (
    <Animated.View
      {...props}
      style={[
        style,
        {
          opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }),
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [5, 0] }) }],
        },
      ]}
    />
  );
}
