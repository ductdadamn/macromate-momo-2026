import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { JUDGE_DEMO_SCENARIOS } from "../core/data/judge-demo-items";
import { compareProducts } from "../core/lib/compare-engine";
import { useMobileStore } from "../store/useMobileStore";
import { formatVnd, getGradeColors, PERSONA_LABELS } from "../utils/format";

interface CompareScreenProps {
  onNavigateScan: () => void;
}

export function CompareScreen({ onNavigateScan }: CompareScreenProps) {
  const personaMode = useMobileStore((s) => s.personaMode);
  const compareItems = useMobileStore((s) => s.compareItems);
  const showJudgeDemo = useMobileStore((s) => s.showJudgeDemo);
  const removeFromCompare = useMobileStore((s) => s.removeFromCompare);
  const clearCompare = useMobileStore((s) => s.clearCompare);
  const loadCompareSet = useMobileStore((s) => s.loadCompareSet);
  const addToPocket = useMobileStore((s) => s.addToPocket);
  const setShowJudgeDemo = useMobileStore((s) => s.setShowJudgeDemo);

  const [addedWinner, setAddedWinner] = useState(false);

  const result = useMemo(
    () => compareProducts(compareItems, personaMode),
    [compareItems, personaMode]
  );

  const demoBattles = JUDGE_DEMO_SCENARIOS.filter((s) => s.mode === "compare");

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>⚖️ So Kèo Đối Đầu</Text>
          <Text style={styles.sub}>
            Chế độ: {PERSONA_LABELS[personaMode]}
          </Text>
        </View>
        {compareItems.length > 0 && (
          <Pressable style={styles.clearBtn} onPress={clearCompare}>
            <Text style={styles.clearText}>Xóa hết</Text>
          </Pressable>
        )}
      </View>

      {showJudgeDemo && (
        <View style={styles.card}>
          <Text style={styles.label}>Nạp nhanh kèo mẫu siêu thị VN:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, marginTop: 8 }}
          >
            {demoBattles.map((b) => (
              <Pressable
                key={b.id}
                style={styles.demoChip}
                onPress={() => loadCompareSet(b.items.map((x) => x.product))}
              >
                <Text style={styles.demoChipText}>⚡ {b.titleVi}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {compareItems.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Chưa có món nào trên bàn cân</Text>
          <Text style={styles.emptySub}>
            Quay lại màn hình Quét Kệ hoặc Chợ Tươi Sống để chọn 2–3 món đưa vào
            so kèo.
          </Text>
          <Pressable style={styles.btnDark} onPress={onNavigateScan}>
            <Text style={styles.btnDarkText}>Quay lại Quét Kệ</Text>
          </Pressable>
          {!showJudgeDemo && (
            <Pressable onPress={() => setShowJudgeDemo(true)}>
              <Text style={styles.demoLink}>
                Hoặc bật chế độ Kệ Hàng Mẫu BGK
              </Text>
            </Pressable>
          )}
        </View>
      ) : (
        <>
          {compareItems.length >= 2 && (
            <View style={styles.winnerCard}>
              <Text style={styles.winnerKicker}>👑 CHỐT KÈO TỐI ƯU</Text>
              <Text style={styles.winnerHeadline}>{result.headlineVi}</Text>
              <Text style={styles.winnerDetail}>{result.detailVi}</Text>
              {result.overallWinnerId && (
                <Pressable
                  style={styles.winnerBtn}
                  onPress={() => {
                    const winner = compareItems.find(
                      (i) => i.id === result.overallWinnerId
                    );
                    if (winner) {
                      addToPocket(winner);
                      setAddedWinner(true);
                      setTimeout(() => setAddedWinner(false), 1800);
                    }
                  }}
                >
                  <Text style={styles.winnerBtnText}>
                    {addedWinner
                      ? "✓ Đã chốt món thắng vào Ví Đi Chợ!"
                      : "🛍️ Chốt món thắng bỏ Ví Đi Chợ"}
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          {result.items.map(({ product, metrics, badges }) => {
            const isWinner = badges.includes("overall_winner");
            const gradeColors = getGradeColors(metrics.grade);
            return (
              <View
                key={product.id}
                style={[styles.card, isWinner && styles.cardWinner]}
              >
                <View style={styles.headerRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.itemName}>
                      {product.extraction.product_name}
                    </Text>
                    <Text style={styles.sub}>
                      {metrics.totalNetAmount}
                      {metrics.unitType} •{" "}
                      {metrics.hasPrice
                        ? formatVnd(metrics.effectivePriceVnd)
                        : "Chưa có giá"}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.gradePill,
                      { backgroundColor: gradeColors.bg },
                    ]}
                  >
                    <Text style={styles.gradePillText}>{metrics.grade}</Text>
                  </View>
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.statCell}>
                    <Text style={styles.statLabel}>Giá / 10g Đạm</Text>
                    <Text style={styles.statVal}>
                      {metrics.costPer10gProtein !== null
                        ? formatVnd(metrics.costPer10gProtein)
                        : "Ít đạm"}
                    </Text>
                  </View>
                  <View style={styles.statCell}>
                    <Text style={styles.statLabel}>Mật độ Đạm</Text>
                    <Text style={styles.statVal}>
                      {metrics.proteinDensityPct}%
                    </Text>
                  </View>
                  <View style={styles.statCell}>
                    <Text style={styles.statLabel}>Đường</Text>
                    <Text style={styles.statVal}>
                      {metrics.hasSugarData
                        ? `${metrics.totalSugarG}g`
                        : "Không ghi"}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => removeFromCompare(product.id)}
                  style={{ alignSelf: "flex-end" }}
                >
                  <Text style={styles.removeText}>Bỏ khỏi so kèo</Text>
                </Pressable>
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 14, gap: 12, paddingBottom: 28 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 18, fontWeight: "800", color: "#0f172a" },
  sub: { fontSize: 13, color: "#64748b", marginTop: 2 },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  clearText: { fontSize: 13, fontWeight: "700", color: "#64748b" },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 10,
  },
  cardWinner: { borderColor: "#10b981", borderWidth: 2 },
  label: { fontSize: 13, fontWeight: "700", color: "#334155" },
  demoChip: {
    backgroundColor: "#fdf2f8",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fbcfe8",
  },
  demoChipText: { fontSize: 13, fontWeight: "700", color: "#a50064" },
  emptyBox: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#0f172a" },
  emptySub: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20,
  },
  btnDark: {
    minHeight: 46,
    paddingHorizontal: 20,
    backgroundColor: "#0f172a",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  btnDarkText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  demoLink: { fontSize: 13, color: "#64748b", textDecorationLine: "underline" },
  winnerCard: {
    backgroundColor: "#0f172a",
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  winnerKicker: { fontSize: 12, fontWeight: "800", color: "#34d399" },
  winnerHeadline: { fontSize: 17, fontWeight: "800", color: "#ffffff" },
  winnerDetail: { fontSize: 13, color: "#cbd5e1", lineHeight: 19 },
  winnerBtn: {
    marginTop: 4,
    minHeight: 46,
    backgroundColor: "#10b981",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  winnerBtnText: { fontSize: 14, fontWeight: "800", color: "#022c22" },
  itemName: { fontSize: 15, fontWeight: "800", color: "#0f172a" },
  gradePill: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  gradePillText: { fontSize: 20, fontWeight: "900", color: "#ffffff" },
  statsRow: { flexDirection: "row", gap: 8 },
  statCell: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  statLabel: { fontSize: 12, color: "#64748b" },
  statVal: { fontSize: 14, fontWeight: "800", color: "#0f172a", marginTop: 2 },
  removeText: { fontSize: 12, fontWeight: "600", color: "#e11d48" },
});
