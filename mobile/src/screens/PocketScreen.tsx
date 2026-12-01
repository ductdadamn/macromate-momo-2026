import { MotionView, Pressable } from "../components/Motion";
import { colors, panelRadius } from "../theme";
import React, { useState } from "react";
import {
  Modal,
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
      <Text accessibilityRole="header" style={styles.pageTitle}>Mua đủ. Trong tầm.</Text>
      {hasConfiguredTargets && <MotionView style={{paddingVertical:12,gap:4}}>
        <Text style={styles.sub}>{totalSpent > weeklyBudgetVnd ? "Vượt ngân sách tuần" : "Ngân sách còn lại"}</Text>
        <Text accessibilityLiveRegion="polite" style={{fontSize:44,fontWeight:"900",letterSpacing:-2,color:totalSpent > weeklyBudgetVnd ? "#be123c" : colors.green}}>{formatVnd(Math.abs(weeklyBudgetVnd-totalSpent))}</Text>
        <Text style={{color:colors.plum,fontWeight:"700"}}>{Math.round(totalProtein)} / {weeklyProteinGoalG} g đạm tuần này</Text>
      </MotionView>}
      {!hasConfiguredTargets ? (
        <View style={styles.card}>
          <Text style={styles.title}>
            Đặt mục tiêu tuần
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
        <MotionView style={styles.momoBanner}>
          <View style={styles.spaceBetween}>
            <View>
              <Text style={styles.momoTitle}>Mục tiêu tuần</Text>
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
              <Text style={styles.settingText}>Chỉnh</Text>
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

          <GoalBar label="Ngân sách" value={totalSpent} target={weeklyBudgetVnd} color={colors.orange} />
          <GoalBar label="Lượng đạm" value={totalProtein} target={weeklyProteinGoalG} color={colors.plum} />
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
        </MotionView>
      )}

      <View style={styles.card}>
        <View style={styles.spaceBetween}>
          <Text style={styles.title}>
            Phiếu đi chợ ({pocketItems.length})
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
                    <Text style={styles.itemName}>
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

            <View style={{borderTopWidth:1,borderStyle:"dashed",borderColor:colors.strongLine,paddingVertical:16}}>
              <Text style={styles.sub}>Tổng chi phí</Text>
              <Text style={{fontSize:30,fontWeight:"900",color:colors.ink}}>{formatVnd(totalSpent)}</Text>
            </View>
            <Pressable
              style={styles.pinkBtn}
              onPress={() => setShowMoMoModal(true)}
            >
              <Text style={styles.pinkBtnText}>
                Xem tóm tắt MoMo
              </Text>
                  <Text accessible={false} style={{color:colors.ink,backgroundColor:"#ffb88f",width:32,height:32,borderRadius:16,textAlign:"center",lineHeight:32,fontSize:20}}>↗</Text>
            </Pressable>
          </View>
        )}
      </View>

      {scanHistory.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.title}>Lịch sử quét gần đây</Text>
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

      <Modal visible={showMoMoModal} transparent animationType="none" onRequestClose={() => setShowMoMoModal(false)}>
        <View style={styles.modalOverlay}>
          <MotionView style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Tóm tắt chi tiêu MoMo
            </Text>
            <Text style={styles.sub}>
              Mô phỏng ghi nhận vào mục Ăn uống lành mạnh trên Ví MoMo.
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
          </MotionView>
        </View>
      </Modal>
    </ScrollView>
  );
}

function GoalBar({ label, value, target, color }: { label: string; value: number; target: number; color: string }) {
  const percent = Math.max(0, Math.min(100, Math.round(value / Math.max(1, target) * 100)));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.goalBar}
    >
      <View style={styles.spaceBetween}>
        <Text style={styles.momoStatLabel}>{label}</Text>
        <Text style={styles.goalPercent}>{percent}%</Text>
      </View>
      <View style={styles.goalTrack}>
        <View style={[styles.goalFill, { width: `${percent}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  goalBar: { backgroundColor: colors.paper, borderRadius: 14, padding: 10, gap: 6 },
  goalPercent: { color: colors.ink, fontSize: 12, fontWeight: "800" },
  goalTrack: { height: 6, borderRadius: 3, backgroundColor: colors.line, overflow: "hidden" },
  goalFill: { height: "100%", borderRadius: 3 },
  pageTitle: { fontSize: 28, fontWeight: "800", letterSpacing: -0.8, color: colors.ink },
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 14, gap: 12, paddingBottom: 28 },
  card: {
    backgroundColor: colors.paper,
    borderRadius: panelRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.ink },
  sub: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  presetRow: { flexDirection: "row", gap: 8 },
  presetCard: {
    flex: 1,
    backgroundColor: colors.canvas,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  presetTitle: { fontSize: 14, fontWeight: "800", color: colors.ink },
  presetSub: { fontSize: 11, color: colors.muted, marginTop: 2 },
  twoCol: { flexDirection: "row", gap: 10 },
  inputLabel: { fontSize: 12, fontWeight: "600", color: colors.muted, marginBottom: 4 },
  input: {
    flex: 1,
    minHeight: 46,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.strongLine,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  pinkBtn: {
    borderWidth: 2,
    borderColor: "#ffb88f",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 18,
    minHeight: 48,
    backgroundColor: colors.action,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pinkBtnText: { flexShrink: 1, fontSize: 15, fontWeight: "800", color: colors.paper },
  momoBanner: {
    backgroundColor: colors.greenSoft,
    borderRadius: panelRadius,
    padding: 16,
    gap: 12,
  },
  spaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  momoTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  momoSub: { fontSize: 12, color: colors.muted },
  settingBtn: {
    backgroundColor: colors.paper,
    padding: 8,
    borderRadius: 10,
  },
  settingText: { fontSize: 13, fontWeight: "700", color: colors.green },
  editPanel: { gap: 8 },
  btnDark: {
    minHeight: 44,
    paddingHorizontal: 16,
    backgroundColor: colors.ink,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  btnDarkText: { color: colors.paper, fontSize: 14, fontWeight: "700" },
  hideTopBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    backgroundColor: colors.paper,
    borderRadius: 12,
    justifyContent: "center",
  },
  hideTopText: { color: colors.ink, fontSize: 13, fontWeight: "700" },
  momoStatsRow: { flexDirection: "row", gap: 8 },
  momoStatCell: {
    flex: 1,
    backgroundColor: colors.paper,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  momoStatLabel: { fontSize: 12, color: colors.muted },
  momoStatVal: { fontSize: 15, fontWeight: "900", color: colors.green, marginTop: 2 },
  clearText: { fontSize: 13, fontWeight: "700", color: "#e11d48" },
  basketItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.paper,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  itemName: { fontSize: 14, fontWeight: "700", color: colors.ink },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.strongLine,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: { fontSize: 16, fontWeight: "800", color: colors.ink },
  qtyVal: { fontSize: 14, fontWeight: "800", color: colors.ink },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.canvas,
    padding: 12,
    borderRadius: 12,
  },
  historyName: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.ink },
  historyGrade: { fontSize: 13, fontWeight: "800", color: colors.green },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
    padding: 16,
  },
  modalCard: {
    backgroundColor: colors.paper,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: "800", color: colors.orange },
  modalSummary: {
    backgroundColor: colors.orangeSoft,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  modalLine: { fontSize: 14, fontWeight: "700", color: colors.ink },
});
