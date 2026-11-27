import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { getEffectiveProductMetrics } from "../core/lib/nutrition-math";
import { useMobileStore } from "../store/useMobileStore";
import { formatVnd, getGradeColors } from "../utils/format";

interface PocketScreenProps {
  onNavigateScan: () => void;
}

export function PocketScreen({ onNavigateScan }: PocketScreenProps) {
  const personaMode = useMobileStore((s) => s.personaMode);
  const weeklyBudgetVnd = useMobileStore((s) => s.weeklyBudgetVnd);
  const weeklyProteinGoalG = useMobileStore((s) => s.weeklyProteinGoalG);
  const hasConfiguredTargets = useMobileStore((s) => s.hasConfiguredTargets);
  const pocketItems = useMobileStore((s) => s.pocketItems);
  const scanHistory = useMobileStore((s) => s.scanHistory);

  const setWeeklyTargets = useMobileStore((s) => s.setWeeklyTargets);
  const setHasConfiguredTargets = useMobileStore(
    (s) => s.setHasConfiguredTargets
  );
  const updatePocketQty = useMobileStore((s) => s.updatePocketQty);
  const clearPocket = useMobileStore((s) => s.clearPocket);
  const setCurrentProduct = useMobileStore((s) => s.setCurrentProduct);

  const [budgetInput, setBudgetInput] = useState(String(weeklyBudgetVnd));
  const [proteinInput, setProteinInput] = useState(String(weeklyProteinGoalG));
  const [editing, setEditing] = useState(false);
  const [showMoMoModal, setShowMoMoModal] = useState(false);

  let totalSpent = 0;
  let totalProtein = 0;
  let totalSaved = 0;
  for (const item of pocketItems) {
    const m = getEffectiveProductMetrics(item.product, personaMode);
    totalSpent += m.effectivePriceVnd * item.quantity;
    totalProtein += m.totalProteinG * item.quantity;
    totalSaved += m.estimatedSavingsVnd * item.quantity;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {!hasConfiguredTargets ? (
        <View style={styles.card}>
          <Text style={styles.title}>
            💳 Thiết lập Ví Đi Chợ Tuần (Tùy chọn)
          </Text>
          <Text style={styles.sub}>
            Đặt hạn mức chi tiêu & mục tiêu Đạm tuần để hiện thanh theo dõi
            trên màn hình chính.
          </Text>

          <View style={styles.presetRow}>
            {[
              { label: "Gym", b: 700_000, p: 840 },
              { label: "Sinh viên", b: 400_000, p: 500 },
              { label: "Eat Clean", b: 600_000, p: 600 },
            ].map((pr) => (
              <Pressable
                key={pr.label}
                style={styles.presetCard}
                onPress={() => setWeeklyTargets(pr.b, pr.p)}
              >
                <Text style={styles.presetTitle}>{pr.label}</Text>
                <Text style={styles.presetSub}>
                  {formatVnd(pr.b)} • {pr.p}g
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Ngân sách tuần (VNĐ)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={budgetInput}
                onChangeText={setBudgetInput}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Mục tiêu Đạm (g)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={proteinInput}
                onChangeText={setProteinInput}
              />
            </View>
          </View>

          <Pressable
            style={styles.pinkBtn}
            onPress={() =>
              setWeeklyTargets(
                Number(budgetInput.replace(/\D/g, "")) || weeklyBudgetVnd,
                Number(proteinInput.replace(/\D/g, "")) || weeklyProteinGoalG
              )
            }
          >
            <Text style={styles.pinkBtnText}>Bắt đầu theo dõi tuần này</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.momoBanner}>
          <View style={styles.spaceBetween}>
            <View>
              <Text style={styles.momoTitle}>💳 Ví Đi Chợ Tuần (MoMo)</Text>
              <Text style={styles.momoSub}>
                Theo dõi chi tiêu & lượng Đạm tích lũy
              </Text>
            </View>
            <Pressable
              style={styles.settingBtn}
              onPress={() => {
                setBudgetInput(String(weeklyBudgetVnd));
                setProteinInput(String(weeklyProteinGoalG));
                setEditing((v) => !v);
              }}
            >
              <Text style={styles.settingText}>⚙️</Text>
            </Pressable>
          </View>

          {editing && (
            <View style={styles.editPanel}>
              <View style={styles.twoCol}>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={budgetInput}
                  onChangeText={setBudgetInput}
                />
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={proteinInput}
                  onChangeText={setProteinInput}
                />
              </View>
              <View style={styles.twoCol}>
                <Pressable
                  style={[styles.btnDark, { flex: 1 }]}
                  onPress={() => {
                    setWeeklyTargets(
                      Number(budgetInput.replace(/\D/g, "")) || weeklyBudgetVnd,
                      Number(proteinInput.replace(/\D/g, "")) ||
                        weeklyProteinGoalG
                    );
                    setEditing(false);
                  }}
                >
                  <Text style={styles.btnDarkText}>Lưu mục tiêu</Text>
                </Pressable>
                <Pressable
                  style={styles.hideTopBtn}
                  onPress={() => {
                    setHasConfiguredTargets(false);
                    setEditing(false);
                  }}
                >
                  <Text style={styles.hideTopText}>Ẩn thanh trên</Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.momoStatsRow}>
            <View style={styles.momoStatCell}>
              <Text style={styles.momoStatLabel}>Đã chọn</Text>
              <Text style={styles.momoStatVal}>{formatVnd(totalSpent)}</Text>
            </View>
            <View style={styles.momoStatCell}>
              <Text style={styles.momoStatLabel}>Tổng Đạm</Text>
              <Text style={styles.momoStatVal}>
                {Math.round(totalProtein)}g
              </Text>
            </View>
            <View style={styles.momoStatCell}>
              <Text style={styles.momoStatLabel}>Tiết kiệm</Text>
              <Text style={styles.momoStatVal}>{formatVnd(totalSaved)}</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.spaceBetween}>
          <Text style={styles.title}>
            Giỏ hàng đã chốt ({pocketItems.length})
          </Text>
          {pocketItems.length > 0 && (
            <Pressable onPress={clearPocket}>
              <Text style={styles.clearText}>Làm trống</Text>
            </Pressable>
          )}
        </View>

        {pocketItems.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 14, gap: 10 }}>
            <Text style={styles.sub}>
              Giỏ đang trống. Hãy quét món ăn và bấm &ldquo;Chốt bỏ giỏ&rdquo;.
            </Text>
            <Pressable style={styles.btnDark} onPress={onNavigateScan}>
              <Text style={styles.btnDarkText}>Đi tới Quét Kệ</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {pocketItems.map((item) => {
              const m = getEffectiveProductMetrics(item.product, personaMode);
              const gc = getGradeColors(m.grade);
              return (
                <View key={item.id} style={styles.basketItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      [{m.grade}] {item.product.extraction.product_name}
                    </Text>
                    <Text style={styles.sub}>
                      {formatVnd(m.effectivePriceVnd * item.quantity)} •{" "}
                      {Math.round(m.totalProteinG * item.quantity)}g Đạm
                    </Text>
                  </View>
                  <View style={styles.qtyRow}>
                    <Pressable
                      style={[
                        styles.qtyBtn,
                        { borderColor: gc.bg },
                      ]}
                      onPress={() => updatePocketQty(item.id, -1)}
                    >
                      <Text style={styles.qtyBtnText}>-</Text>
                    </Pressable>
                    <Text style={styles.qtyVal}>{item.quantity}</Text>
                    <Pressable
                      style={styles.qtyBtn}
                      onPress={() => updatePocketQty(item.id, 1)}
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}

            <Pressable
              style={styles.pinkBtn}
              onPress={() => setShowMoMoModal(true)}
            >
              <Text style={styles.pinkBtnText}>
                ✨ Lưu Chi Tiêu & Thanh Toán MoMo
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {scanHistory.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.title}>🕒 Lịch sử quét gần đây</Text>
          {scanHistory.slice(0, 5).map((item) => {
            const m = getEffectiveProductMetrics(item, personaMode);
            return (
              <Pressable
                key={item.id}
                style={styles.historyRow}
                onPress={() => {
                  setCurrentProduct(item, false);
                  onNavigateScan();
                }}
              >
                <Text style={styles.historyName} numberOfLines={1}>
                  {item.extraction.product_name}
                </Text>
                <Text style={styles.historyGrade}>Hạng {m.grade}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <Modal visible={showMoMoModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              ✅ Tóm tắt Chi tiêu Siêu thị MoMo
            </Text>
            <Text style={styles.sub}>
              Ghi nhận vào mục Ăn uống lành mạnh trên Ví MoMo:
            </Text>
            <View style={styles.modalSummary}>
              <Text style={styles.modalLine}>
                Tổng hóa đơn: {formatVnd(totalSpent)}
              </Text>
              <Text style={styles.modalLine}>
                Tổng Đạm thu về: {Math.round(totalProtein)}g
              </Text>
              <Text style={styles.modalLine}>
                Tiết kiệm thông minh: +{formatVnd(totalSaved)}
              </Text>
            </View>
            <Pressable
              style={styles.btnDark}
              onPress={() => setShowMoMoModal(false)}
            >
              <Text style={styles.btnDarkText}>Đóng mô phỏng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 14, gap: 12, paddingBottom: 28 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 10,
  },
  title: { fontSize: 16, fontWeight: "800", color: "#0f172a" },
  sub: { fontSize: 13, color: "#64748b", lineHeight: 19 },
  presetRow: { flexDirection: "row", gap: 8 },
  presetCard: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  presetTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a" },
  presetSub: { fontSize: 11, color: "#64748b", marginTop: 2 },
  twoCol: { flexDirection: "row", gap: 10 },
  inputLabel: { fontSize: 12, fontWeight: "600", color: "#475569", marginBottom: 4 },
  input: {
    flex: 1,
    minHeight: 46,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },
  pinkBtn: {
    minHeight: 48,
    backgroundColor: "#d82d8b",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pinkBtnText: { fontSize: 15, fontWeight: "800", color: "#ffffff" },
  momoBanner: {
    backgroundColor: "#a50064",
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  spaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  momoTitle: { fontSize: 16, fontWeight: "800", color: "#ffffff" },
  momoSub: { fontSize: 12, color: "#fbcfe8" },
  settingBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 10,
  },
  settingText: { fontSize: 16 },
  editPanel: { gap: 8 },
  btnDark: {
    minHeight: 44,
    paddingHorizontal: 16,
    backgroundColor: "#0f172a",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  btnDarkText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  hideTopBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 12,
    justifyContent: "center",
  },
  hideTopText: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  momoStatsRow: { flexDirection: "row", gap: 8 },
  momoStatCell: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  momoStatLabel: { fontSize: 12, color: "#fbcfe8" },
  momoStatVal: { fontSize: 15, fontWeight: "900", color: "#ffffff", marginTop: 2 },
  clearText: { fontSize: 13, fontWeight: "700", color: "#e11d48" },
  basketItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  itemName: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: { fontSize: 16, fontWeight: "800", color: "#0f172a" },
  qtyVal: { fontSize: 14, fontWeight: "800", color: "#0f172a" },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 12,
  },
  historyName: { flex: 1, fontSize: 14, fontWeight: "600", color: "#0f172a" },
  historyGrade: { fontSize: 13, fontWeight: "800", color: "#047857" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
    padding: 16,
  },
  modalCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: "800", color: "#a50064" },
  modalSummary: {
    backgroundColor: "#fdf2f8",
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  modalLine: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
});
