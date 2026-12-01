import { MotionView, Pressable } from "../components/Motion";
import { colors, panelRadius } from "../theme";
import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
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

  const [activeMetric, setActiveMetric] = useState("cost");
  const [addedWinner, setAddedWinner] = useState(false);

  const result = useMemo(
    () => compareProducts(compareItems, personaMode),
    [compareItems, personaMode],
  );

  const demoBattles = JUDGE_DEMO_SCENARIOS.filter((s) => s.mode === "compare");

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={styles.title}>Chọn món. Đáng tiền.</Text>
          <Text style={styles.sub}>Chế độ: {PERSONA_LABELS[personaMode]}</Text>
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
                <Text style={styles.demoChipText}>{b.titleVi}</Text>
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
          <ScrollView
            horizontal
            accessibilityLabel="Bảng so sánh, cuộn ngang để xem các món"
            style={styles.table}
          >
            <View>
              <View style={styles.tableRow}>
                <View style={styles.labelCell}>
                  <Text style={styles.sub}>Chạm chỉ số để so sánh</Text>
                </View>
                {result.items.map(({ product, metrics }) => (
                  <View key={product.id} style={styles.productCell}>
                    <Text style={styles.itemName}>
                      {product.extraction.product_name}
                    </Text>
                    <Text style={styles.sub}>
                      {metrics.totalNetAmount}
                      {metrics.unitType} ·{" "}
                      {metrics.hasPrice
                        ? formatVnd(metrics.effectivePriceVnd)
                        : "Chưa có giá"}
                    </Text>
                    <Text style={styles.sub}>
                      Hạng {metrics.grade}
                      {compareItems.length >= 2 &&
                      product.id === result.overallWinnerId
                        ? " · Khuyên mua"
                        : ""}
                    </Text>
                    <Text style={styles.sub}>
                      {metrics.totalProteinG} g đạm ·{" "}
                      {metrics.hasSugarData
                        ? `${metrics.totalSugarG} g đường`
                        : "Không ghi đường"}
                    </Text>
                    <Pressable
                      accessibilityLabel={`Bỏ khỏi so kèo: ${product.extraction.product_name}`}
                      onPress={() => removeFromCompare(product.id)}
                      style={{ minHeight: 44, justifyContent: "center" }}
                    >
                      <Text style={styles.removeText}>Bỏ khỏi so kèo</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
              {[
                {
                  key: "cost",
                  label: "Giá / 10 g đạm",
                  lower: true,
                  values: result.items.map(
                    ({ metrics: m }) => m.costPer10gProtein,
                  ),
                  format: (v: number) => formatVnd(v),
                },
                {
                  key: "density",
                  label: "Mật độ đạm",
                  lower: false,
                  values: result.items.map(
                    ({ metrics: m }) => m.proteinDensityPct,
                  ),
                  format: (v: number) => `${v}%`,
                },
                {
                  key: "sugar",
                  label: "Tỷ lệ đường / kcal",
                  lower: true,
                  values: result.items.map(({ metrics: m }) =>
                    m.hasSugarData ? m.sugarRatioPct : null,
                  ),
                  format: (v: number) => `${v}%`,
                },
              ].map((row) => {
                const valid = row.values.filter((v): v is number => v !== null);
                const best = row.lower
                  ? Math.min(...valid)
                  : Math.max(...valid);
                return (
                  <View key={row.key} style={styles.tableRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{
                        selected: activeMetric === row.key,
                      }}
                      onPress={() => setActiveMetric(row.key)}
                      style={[
                        styles.labelCell,
                        activeMetric === row.key && {
                          backgroundColor: colors.orangeSoft,
                        },
                      ]}
                    >
                      <Text style={styles.label}>{row.label}</Text>
                    </Pressable>
                    {row.values.map((value, index) => {
                      const selected =
                        activeMetric === row.key &&
                        value !== null &&
                        value === best &&
                        valid.length >= 2;
                      return (
                        <View
                          key={result.items[index].product.id}
                          style={[
                            styles.productCell,
                            selected && { backgroundColor: colors.greenSoft },
                          ]}
                        >
                          <Text style={styles.statVal}>
                            {value === null
                              ? "Chưa đủ dữ liệu"
                              : row.format(value)}
                          </Text>
                          {selected && (
                            <Text style={styles.sub}>Tốt nhất chỉ số này</Text>
                          )}
                        </View>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          </ScrollView>
          {compareItems.length >= 2 && (
            <MotionView style={styles.winnerCard}>
              <Text style={styles.winnerKicker}>Gợi ý chọn mua</Text>
              <Text style={styles.winnerHeadline}>{result.headlineVi}</Text>
              <Text style={styles.winnerDetail}>{result.detailVi}</Text>
              {result.overallWinnerId && (
                <Pressable
                  style={styles.winnerBtn}
                  onPress={() => {
                    const winner = compareItems.find(
                      (i) => i.id === result.overallWinnerId,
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
                      : "Chốt món thắng bỏ Ví Đi Chợ"}
                  </Text>
                  <Text
                    accessible={false}
                    style={{
                      color: colors.ink,
                      backgroundColor: "#ffb88f",
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      textAlign: "center",
                      lineHeight: 32,
                      fontSize: 20,
                    }}
                  >
                    ↗
                  </Text>
                </Pressable>
              )}
            </MotionView>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  table: { backgroundColor: colors.paper, borderRadius: panelRadius },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  labelCell: { width: 110, padding: 12, justifyContent: "center" },
  productCell: { width: 170, padding: 14, gap: 5 },
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 14, gap: 12, paddingBottom: 28 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.7,
    color: colors.ink,
  },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
  },
  clearText: { fontSize: 13, fontWeight: "700", color: colors.muted },
  card: {
    backgroundColor: colors.paper,
    borderRadius: panelRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  cardWinner: { borderColor: colors.green, borderWidth: 2 },
  label: { fontSize: 13, fontWeight: "700", color: colors.ink },
  demoChip: {
    backgroundColor: colors.orangeSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  demoChipText: { fontSize: 13, fontWeight: "700", color: colors.orange },
  emptyBox: {
    backgroundColor: colors.paper,
    borderRadius: panelRadius,
    padding: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.strongLine,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  emptySub: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 20,
  },
  btnDark: {
    minHeight: 46,
    paddingHorizontal: 20,
    backgroundColor: colors.ink,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  btnDarkText: { color: colors.paper, fontSize: 14, fontWeight: "700" },
  demoLink: {
    fontSize: 13,
    color: colors.muted,
    textDecorationLine: "underline",
  },
  winnerCard: {
    backgroundColor: colors.orangeSoft,
    borderRadius: panelRadius,
    padding: 16,
    gap: 8,
  },
  winnerKicker: { fontSize: 12, fontWeight: "800", color: colors.orange },
  winnerHeadline: { fontSize: 18, fontWeight: "800", color: colors.ink },
  winnerDetail: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  winnerBtn: {
    marginTop: 4,
    borderWidth: 2,
    borderColor: "#ffb88f",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 18,
    minHeight: 46,
    backgroundColor: colors.action,
    borderRadius: panelRadius,
    alignItems: "center",
    justifyContent: "center",
  },
  winnerBtnText: { flexShrink: 1, fontSize: 14, fontWeight: "800", color: colors.paper },
  itemName: { fontSize: 15, fontWeight: "800", color: colors.ink },
  gradePill: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  gradePillText: { fontSize: 20, fontWeight: "900", color: colors.paper },
  statsRow: { flexDirection: "row", gap: 8 },
  statCell: {
    flex: 1,
    backgroundColor: colors.canvas,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  statLabel: { fontSize: 12, color: colors.muted },
  statVal: { fontSize: 14, fontWeight: "800", color: colors.ink, marginTop: 2 },
  removeText: { fontSize: 12, fontWeight: "600", color: "#e11d48" },
});
