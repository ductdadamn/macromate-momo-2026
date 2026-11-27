import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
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
            <View>
              <Text style={styles.brand}>MacroMate • MoMo</Text>
              <Text style={styles.tagline}>
                Trợ lý đi chợ &amp; soi dinh dưỡng
              </Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                style={[styles.demoBtn, showJudgeDemo && styles.demoBtnOn]}
                onPress={toggleJudgeDemo}
              >
                <Text style={styles.demoBtnText}>🧪</Text>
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
        <View style={styles.body}>
          {activeTab === "scan" && (
            <ScanScreen onNavigateCompare={() => setActiveTab("compare")} />
          )}
          {activeTab === "compare" && (
            <CompareScreen onNavigateScan={() => setActiveTab("scan")} />
          )}
          {activeTab === "pocket" && (
            <PocketScreen onNavigateScan={() => setActiveTab("scan")} />
          )}
        </View>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <Pressable
            style={[
              styles.navItem,
              activeTab === "scan" && styles.navItemActive,
            ]}
            onPress={() => setActiveTab("scan")}
          >
            <Text
              style={[
                styles.navText,
                activeTab === "scan" && styles.navTextActive,
              ]}
            >
              📷 Quét Kệ
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.navItem,
              activeTab === "compare" && styles.navItemActive,
            ]}
            onPress={() => setActiveTab("compare")}
          >
            <Text
              style={[
                styles.navText,
                activeTab === "compare" && styles.navTextActive,
              ]}
            >
              ⚖️ So Kèo ({compareItems.length})
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.navItem,
              activeTab === "pocket" && styles.navItemActive,
            ]}
            onPress={() => setActiveTab("pocket")}
          >
            <Text
              style={[
                styles.navText,
                activeTab === "pocket" && styles.navTextActive,
              ]}
            >
              💳 Ví ({totalQty})
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#ffffff" },
  header: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    gap: 10,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: { fontSize: 17, fontWeight: "900", color: "#0f172a" },
  tagline: { fontSize: 12, color: "#64748b" },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  demoBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },
  demoBtnOn: {
    backgroundColor: "#fdf2f8",
    borderWidth: 1,
    borderColor: "#f9a8d4",
  },
  demoBtnText: { fontSize: 16 },
  pocketBadge: {
    backgroundColor: "#fdf2f8",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#fbcfe8",
  },
  pocketBadgeText: { fontSize: 12, fontWeight: "800", color: "#a50064" },
  personaRow: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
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
  personaBtnActive: { backgroundColor: "#ffffff" },
  personaText: { fontSize: 13, fontWeight: "700", color: "#64748b" },
  personaTextActive: { color: "#0f172a" },
  body: { flex: 1, backgroundColor: "#f8fafc" },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
  },
  navItem: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  navItemActive: { backgroundColor: "#fdf2f8" },
  navText: { fontSize: 13, fontWeight: "700", color: "#64748b" },
  navTextActive: { color: "#a50064" },
});
