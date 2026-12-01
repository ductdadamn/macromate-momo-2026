import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { MotionView, Pressable } from "./src/components/Motion";
import { colors, panelRadius } from "./src/theme";
import { getEffectiveProductMetrics } from "./src/core/lib/nutrition-math";
import type { PersonaMode } from "./src/core/types/macromate";
import { CompareScreen } from "./src/screens/CompareScreen";
import { PocketScreen } from "./src/screens/PocketScreen";
import { ScanScreen } from "./src/screens/ScanScreen";
import { useMobileStore } from "./src/store/useMobileStore";
import { formatCompactVnd, PERSONA_LABELS } from "./src/utils/format";

type TabId = "scan" | "compare" | "pocket";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("scan");

  const personaMode = useMobileStore((s) => s.personaMode);
  const setPersonaMode = useMobileStore((s) => s.setPersonaMode);
  const pocketItems = useMobileStore((s) => s.pocketItems);
  const compareItems = useMobileStore((s) => s.compareItems);
  const weeklyBudgetVnd = useMobileStore((s) => s.weeklyBudgetVnd);
  const hasConfiguredTargets = useMobileStore((s) => s.hasConfiguredTargets);
  const showJudgeDemo = useMobileStore((s) => s.showJudgeDemo);
  const toggleJudgeDemo = useMobileStore((s) => s.toggleJudgeDemo);

  let totalSpent = 0;
  let totalQty = 0;
  for (const item of pocketItems) {
    const m = getEffectiveProductMetrics(item.product, personaMode);
    totalSpent += m.effectivePriceVnd * item.quantity;
    totalQty += item.quantity;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
        <StatusBar style="dark" />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={{flexShrink:1}}>
              <View style={styles.brandRow}>
                <Image source={require("./assets/macromate-logo.png")} accessible={false} style={styles.brandLogo} />
                <Text style={styles.brand}>MacroMate<Text style={styles.brandAccent}>.</Text></Text>
              </View>
              <Text style={styles.tagline}>
                Trợ lý đi chợ &amp; soi dinh dưỡng
              </Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                style={[styles.demoBtn, showJudgeDemo && styles.demoBtnOn]}
                onPress={toggleJudgeDemo}
                accessibilityLabel="Bật hoặc tắt kệ hàng mẫu"
                accessibilityState={{ selected: showJudgeDemo }}
              >
                <Text style={styles.demoBtnText}>Mẫu</Text>
              </Pressable>
              {hasConfiguredTargets && (
                <Pressable
                  style={styles.pocketBadge}
                  onPress={() => setActiveTab("pocket")}
                >
                  <Text style={styles.pocketBadgeText}>
                    {formatCompactVnd(totalSpent)}/
                    {formatCompactVnd(weeklyBudgetVnd)}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* 3 Persona Tabs */}
          <View style={styles.personaRow}>
            {(["gym", "student", "eat_clean"] as PersonaMode[]).map((mode) => {
              const active = personaMode === mode;
              return (
                <Pressable
                  key={mode}
                  style={[styles.personaBtn, active && styles.personaBtnActive]}
                  onPress={() => setPersonaMode(mode)}
                >
                  <Text
                    style={[
                      styles.personaText,
                      active && styles.personaTextActive,
                    ]}
                  >
                    {PERSONA_LABELS[mode]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Active Screen */}
        <MotionView key={activeTab} style={styles.body}>
          {activeTab === "scan" && (
            <ScanScreen onNavigateCompare={() => setActiveTab("compare")} />
          )}
          {activeTab === "compare" && (
            <CompareScreen onNavigateScan={() => setActiveTab("scan")} />
          )}
          {activeTab === "pocket" && (
            <PocketScreen onNavigateScan={() => setActiveTab("scan")} />
          )}
        </MotionView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <Pressable
            style={[
              styles.navItem,
              activeTab === "scan" && styles.navItemActive,
            ]}
            onPress={() => setActiveTab("scan")}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "scan" }}
          >
            <Text
              style={[
                styles.navText,
                activeTab === "scan" && styles.navTextActive,
              ]}
            >
              Quét Kệ
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.navItem,
              activeTab === "compare" && styles.navItemActive,
            ]}
            onPress={() => setActiveTab("compare")}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "compare" }}
          >
            <Text
              style={[
                styles.navText,
                activeTab === "compare" && styles.navTextActive,
              ]}
            >
              So Kèo ({compareItems.length})
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.navItem,
              activeTab === "pocket" && styles.navItemActive,
            ]}
            onPress={() => setActiveTab("pocket")}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "pocket" }}
          >
            <Text
              style={[
                styles.navText,
                activeTab === "pocket" && styles.navTextActive,
              ]}
            >
              Ví Đi Chợ ({totalQty})
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  header: {
    backgroundColor: colors.paper,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: 10,
  },
  headerTop: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: { fontSize: 24, fontWeight: "800", letterSpacing: -1.1, color: colors.ink },
  brandRow: {flexDirection:"row",alignItems:"center",gap:8},
  brandLogo: {width:36,height:36,borderRadius:10},
  brandAccent: { color: colors.orange },
  tagline: { fontSize: 12, color: colors.muted },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  demoBtn: {
    minWidth: 48,
    height: 44,
    borderRadius: panelRadius,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.canvas,
  },
  demoBtnOn: {
    backgroundColor: colors.orangeSoft,
    borderWidth: 1,
    borderColor: colors.line,
  },
  demoBtnText: { fontSize: 13, fontWeight: "700", color: colors.orange },
  pocketBadge: {
    backgroundColor: colors.orangeSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pocketBadgeText: { fontSize: 12, fontWeight: "800", color: colors.orange },
  personaRow: {
    flexDirection: "row",
    backgroundColor: colors.fog,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  personaBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  personaBtnActive: { backgroundColor: colors.paper },
  personaText: { fontSize: 13, fontWeight: "700", color: colors.muted },
  personaTextActive: { color: colors.ink },
  body: { flex: 1, backgroundColor: colors.canvas },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
  },
  navItem: {
    flex: 1,
    minHeight: 46,
    borderRadius: panelRadius,
    alignItems: "center",
    justifyContent: "center",
  },
  navItemActive: { backgroundColor: colors.orangeSoft },
  navText: { fontSize: 13, fontWeight: "700", color: colors.muted },
  navTextActive: { color: colors.orange },
});
