import { MotionView, Pressable } from "../components/Motion";
import { colors, panelRadius } from "../theme";
import * as ImagePicker from "expo-image-picker";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  compressMobileImage,
  scanImagesViaApi,
  type MobilePickedImage,
} from "../api/scanClient";
import { CATEGORY_BENCHMARKS } from "../core/data/category-benchmarks";
import {
  FRESH_FOODS_VN,
  FRESH_FOOD_GROUP_LABELS,
} from "../core/data/fresh-foods-vn";
import { JUDGE_DEMO_SCENARIOS } from "../core/data/judge-demo-items";
import {
  computeProductMetrics,
  createAnalyzedProductFromExtraction,
  createAnalyzedProductFromFreshFood,
  getEffectiveProductMetrics,
} from "../core/lib/nutrition-math";
import type { FreshFoodGroup, PromoType } from "../core/types/macromate";
import { useMobileStore } from "../store/useMobileStore";
import { formatCompactVnd, formatVnd, getGradeColors } from "../utils/format";

const QUICK_PRICES = [15000, 25000, 35000, 50000, 75000];

interface ScanScreenProps {
  onNavigateCompare: () => void;
}

export function ScanScreen({ onNavigateCompare }: ScanScreenProps) {
  const personaMode = useMobileStore((s) => s.personaMode);
  const currentProduct = useMobileStore((s) => s.currentProduct);
  const showJudgeDemo = useMobileStore((s) => s.showJudgeDemo);

  const setCurrentProduct = useMobileStore((s) => s.setCurrentProduct);
  const clearCurrentProduct = useMobileStore((s) => s.clearCurrentProduct);
  const updateCurrentPriceOverride = useMobileStore(
    (s) => s.updateCurrentPriceOverride
  );
  const updateCurrentPackOverride = useMobileStore(
    (s) => s.updateCurrentPackOverride
  );
  const addToCompare = useMobileStore((s) => s.addToCompare);
  const addToPocket = useMobileStore((s) => s.addToPocket);
  const loadCompareSet = useMobileStore((s) => s.loadCompareSet);
  const setShowJudgeDemo = useMobileStore((s) => s.setShowJudgeDemo);

  const [tab, setTab] = useState<"scan" | "fresh">("scan");
  const [scannerExpanded, setScannerExpanded] = useState(true);
  const [showTips, setShowTips] = useState(false);

  const [images, setImages] = useState<MobilePickedImage[]>([]);
  const [quickPrice, setQuickPrice] = useState("");
  const [promoType, setPromoType] = useState<PromoType>("single_price");
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fresh food state
  const [freshGroup, setFreshGroup] = useState<FreshFoodGroup | "all">("all");
  const [freshQuery, setFreshQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState(FRESH_FOODS_VN[0]);
  const [freshPriceInput, setFreshPriceInput] = useState(
    String(FRESH_FOODS_VN[0].defaultPriceVnd)
  );

  // Result editing state
  const [editingPrice, setEditingPrice] = useState(false);
  const [customPriceInput, setCustomPriceInput] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 1800);
  };

  const handleOpenCamera = async () => {
    if (images.length >= 3) return;
    setErrorMsg(null);
    const showCameraPermissionAlert = () =>
      Alert.alert(
        "Cần quyền Camera",
        "Vui lòng cấp quyền Camera trong Cài đặt để chụp nhãn thực phẩm."
      );
    try {
      // Expo ImagePicker requests camera permission as part of its Android launch.
      if (Platform.OS !== "android") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          showCameraPermissionAlert();
          return;
        }
      }
      const res = await ImagePicker.launchCameraAsync({ quality: 0.9 });
      if (res.canceled || !res.assets[0]) return;
      const compressed = await compressMobileImage(res.assets[0].uri);
      setImages((prev) => [...prev, compressed].slice(0, 3));
    } catch (e) {
      if (
        e instanceof Error &&
        "code" in e &&
        e.code === "ERR_USER_REJECTED_PERMISSIONS"
      ) {
        showCameraPermissionAlert();
        return;
      }
      setErrorMsg(e instanceof Error ? e.message : "Lỗi xử lý ảnh.");
    }
  };

  const handleOpenGallery = async () => {
    if (images.length >= 3) return;
    setErrorMsg(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Cần quyền Thư viện",
        "Vui lòng cấp quyền Thư viện ảnh để chọn ảnh nhãn."
      );
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      selectionLimit: 3 - images.length,
      quality: 0.9,
    });
    if (res.canceled || res.assets.length === 0) return;
    try {
      const compressed = await Promise.all(
        res.assets.slice(0, 3 - images.length).map((a) => compressMobileImage(a.uri))
      );
      setImages((prev) => [...prev, ...compressed].slice(0, 3));
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Lỗi xử lý ảnh.");
    }
  };

  const handleScan = async () => {
    if (images.length === 0) {
      setErrorMsg("Hãy chụp hoặc chọn ít nhất 1 ảnh bảng dinh dưỡng.");
      return;
    }
    setErrorMsg(null);
    setScanning(true);
    try {
      const parsedPrice = Number(quickPrice.replace(/\D/g, "")) || null;
      const { extraction, modelUsed } = await scanImagesViaApi({
        images,
        hints: {
          userPriceVnd: parsedPrice,
          promoType,
          personaMode,
        },
      });
      const priceOverride =
        parsedPrice && parsedPrice > 0
          ? {
              rawPriceVnd: parsedPrice,
              promoType,
              buyX: promoType === "buy_x_get_y" ? 2 : null,
              getY: promoType === "buy_x_get_y" ? 1 : null,
            }
          : null;
      const product = createAnalyzedProductFromExtraction(extraction, {
        source: "ai_scan",
        modelUsed,
        priceOverride,
      });
      setCurrentProduct(product, true);
      setScannerExpanded(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Lỗi kết nối mạng khi gửi ảnh tới AI."
      );
    } finally {
      setScanning(false);
    }
  };

  const filteredFoods = useMemo(() => {
    const q = freshQuery.trim().toLowerCase();
    return FRESH_FOODS_VN.filter((f) => {
      const matchGroup = freshGroup === "all" || f.group === freshGroup;
      const matchQuery = !q || f.nameVi.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  }, [freshGroup, freshQuery]);

  const previewFreshMetrics = useMemo(() => {
    const p =
      Number(freshPriceInput.replace(/\D/g, "")) || selectedFood.defaultPriceVnd;
    const item = createAnalyzedProductFromFreshFood(selectedFood, p);
    return computeProductMetrics(item.extraction, { personaMode });
  }, [selectedFood, freshPriceInput, personaMode]);

  const currentMetrics = currentProduct
    ? getEffectiveProductMetrics(currentProduct, personaMode)
    : null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {!currentProduct && (
        <View style={styles.scanIntro}>
          <Text accessibilityRole="header" style={styles.pageTitle}>
            Quét nhãn.{"\n"}<Text style={styles.pageAccent}>Tính tiền đạm.</Text>
          </Text>
          <Text style={styles.introBody}>Chụp bảng dinh dưỡng và tem giá để so chi phí cho mỗi 10 g đạm.</Text>
        </View>
      )}
      {/* Collapsed Scanner Trigger when viewing a result */}
      {currentProduct && !scannerExpanded ? (
        <Pressable
          style={styles.collapsedBtn}
          onPress={() => setScannerExpanded(true)}
        >
          <Text style={styles.collapsedBtnText}>
            Quét sản phẩm khác / Mở Chợ Tươi
          </Text>
        </Pressable>
      ) : (
        <View style={styles.card}>
          {currentProduct && (
            <Pressable
              style={styles.collapseHideBtn}
              onPress={() => setScannerExpanded(false)}
            >
              <Text style={styles.collapseHideText}>▲ Thu gọn khung quét</Text>
            </Pressable>
          )}

          {/* Tab Switcher */}
          <View style={styles.tabRow}>
            <Pressable
              style={[styles.tabBtn, tab === "scan" && styles.tabBtnActive]}
              onPress={() => setTab("scan")}
            >
              <Text
                style={[
                  styles.tabText,
                  tab === "scan" && styles.tabTextActive,
                ]}
              >
                Quét siêu thị
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tabBtn, tab === "fresh" && styles.tabBtnActive]}
              onPress={() => setTab("fresh")}
            >
              <Text
                style={[
                  styles.tabText,
                  tab === "fresh" && styles.tabTextActive,
                ]}
              >
                Chợ Tươi Sống
              </Text>
            </Pressable>
          </View>

          {tab === "scan" ? (
            <View style={styles.sectionGap}>
              <View style={styles.dropzone}>
                <Text style={styles.dropTitle}>
                  Chụp hoặc tải lên 1–3 ảnh sản phẩm
                </Text>
                <Pressable onPress={() => setShowTips((v) => !v)}>
                  <Text style={styles.tipLink}>
                    {showTips
                      ? "Ẩn mẹo chụp rõ 3 bước"
                      : "Mẹo chụp ảnh"}
                  </Text>
                </Pressable>

                {showTips && (
                  <MotionView style={styles.tipsBox}>
                    <Text style={styles.tipItem}>
                      1. Bảng thành phần dinh dưỡng (bắt buộc)
                    </Text>
                    <Text style={styles.tipItem}>
                      2. Tem giá trên kệ (tùy chọn — hoặc gõ giá bên dưới)
                    </Text>
                    <Text style={styles.tipItem}>
                      3. Chỗ ghi khối lượng / thể tích thực (tùy chọn)
                    </Text>
                  </MotionView>
                )}

                <Image source={require("../../assets/scan-groceries-cinnamon.png")} accessibilityIgnoresInvertColors style={styles.capturePhoto} />
                <View style={styles.captureDock}>
                  <Pressable
                    style={styles.dockSide}
                    onPress={handleOpenGallery}
                  >
                    <Text style={styles.dockLabel}>Chọn ảnh</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel="Mở Camera" style={styles.shutter} onPress={handleOpenCamera}>
                    <View style={styles.shutterInner}>
                      <View accessible={false} style={styles.cameraIcon}><View style={styles.cameraLens} /></View>
                    </View>
                  </Pressable>
                  <View style={styles.dockSide}><Text style={styles.dockCount}>{images.length}/3</Text><Text style={styles.dockLabel}>Ảnh đã chọn</Text></View>
                </View>
                <Text style={styles.tipLink}>Chụp ảnh</Text>

                {images.length > 0 && (
                  <View style={styles.previewRow}>
                    {images.map((img) => (
                      <View key={img.id} style={styles.previewWrap}>
                        <Image
                          source={{ uri: img.uri }}
                          style={styles.previewImg}
                        />
                        <Pressable
                          style={styles.removeImgBtn}
                          onPress={() =>
                            setImages((p) => p.filter((x) => x.id !== img.id))
                          }
                        >
                          <Text style={styles.removeImgText}>✕</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.priceBox}>
                <Text style={styles.priceLabel}>
                  Gõ nhanh giá (nếu không chụp tem giá)
                </Text>
                <View style={styles.priceInputRow}>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={quickPrice}
                    onChangeText={setQuickPrice}
                    placeholder="VD: 32000 (VNĐ)"
                    placeholderTextColor={colors.muted}
                  />
                  <Pressable
                    style={[
                      styles.promoBtn,
                      promoType === "buy_x_get_y" && styles.promoBtnActive,
                    ]}
                    onPress={() =>
                      setPromoType((p) =>
                        p === "buy_x_get_y" ? "single_price" : "buy_x_get_y"
                      )
                    }
                  >
                    <Text
                      style={[
                        styles.promoBtnText,
                        promoType === "buy_x_get_y" && styles.promoBtnTextActive,
                      ]}
                    >
                      {promoType === "buy_x_get_y"
                        ? "✓ Mua 2 tặng 1"
                        : "+ Mua 2 tặng 1"}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.chipsRow}>
                  {QUICK_PRICES.map((p) => (
                    <Pressable
                      key={p}
                      style={[
                        styles.chip,
                        Number(quickPrice) === p && styles.chipActive,
                      ]}
                      onPress={() => setQuickPrice(String(p))}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          Number(quickPrice) === p && styles.chipTextActive,
                        ]}
                      >
                        {formatCompactVnd(p)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {errorMsg && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{errorMsg}</Text>
                </View>
              )}

              <Pressable
                style={[
                  styles.primaryBtn,
                  (scanning || images.length === 0) && styles.primaryBtnDisabled,
                ]}
                disabled={scanning || images.length === 0}
                onPress={handleScan}
              >
                {scanning ? (
                  <ActivityIndicator color={colors.paper} />
                ) : (
                  <Text style={styles.primaryBtnText}>
                    ✨ Phân tích Macro & Giá ngay
                  </Text>
                )}
              </Pressable>
            </View>
          ) : (
            <View style={styles.sectionGap}>
              <Text style={styles.freshNote}>
                Dữ liệu chuẩn Viện Dinh dưỡng VN cho đồ tươi sống không nhãn.
              </Text>
              <TextInput
                style={styles.input}
                value={freshQuery}
                onChangeText={setFreshQuery}
                placeholder="Tìm ức gà, trứng, đậu phụ, cá basa..."
                placeholderTextColor={colors.muted}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {(
                  [
                    ["all", "Tất cả"],
                    ["thit_gia_cam", FRESH_FOOD_GROUP_LABELS.thit_gia_cam],
                    ["trung_dau", FRESH_FOOD_GROUP_LABELS.trung_dau],
                    ["hai_san", FRESH_FOOD_GROUP_LABELS.hai_san],
                    ["tinh_bot_sach", FRESH_FOOD_GROUP_LABELS.tinh_bot_sach],
                  ] as const
                ).map(([id, label]) => (
                  <Pressable
                    key={id}
                    style={[
                      styles.chip,
                      freshGroup === id && styles.chipActive,
                    ]}
                    onPress={() => setFreshGroup(id)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        freshGroup === id && styles.chipTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={styles.foodGrid}>
                {filteredFoods.slice(0, 10).map((food) => {
                  const selected = selectedFood.id === food.id;
                  return (
                    <Pressable
                      key={food.id}
                      style={[
                        styles.foodCard,
                        selected && styles.foodCardActive,
                      ]}
                      onPress={() => {
                        setSelectedFood(food);
                        setFreshPriceInput(String(food.defaultPriceVnd));
                      }}
                    >
                      <Text style={styles.foodName} numberOfLines={1}>
                        {food.nameVi}
                      </Text>
                      <Text style={styles.foodSub}>
                        {food.per100g.protein_g}g đạm/100g • {food.unitLabel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.priceBox}>
                <View style={styles.spaceBetween}>
                  <Text style={styles.foodName}>{selectedFood.nameVi}</Text>
                  <Text style={styles.estPrice}>
                    {previewFreshMetrics.costPer10gProtein
                      ? `${formatVnd(previewFreshMetrics.costPer10gProtein)}/10g`
                      : "—"}
                  </Text>
                </View>
                <View style={[styles.priceInputRow, { marginTop: 8 }]}>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={freshPriceInput}
                    onChangeText={setFreshPriceInput}
                  />
                  <Pressable
                    style={styles.btnDark}
                    onPress={() => {
                      const p =
                        Number(freshPriceInput.replace(/\D/g, "")) ||
                        selectedFood.defaultPriceVnd;
                      setCurrentProduct(
                        createAnalyzedProductFromFreshFood(selectedFood, p),
                        true
                      );
                      setScannerExpanded(false);
                    }}
                  >
                    <Text style={styles.btnDarkText}>Xem chi tiết</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Active Result Card */}
      {currentProduct && currentMetrics && (
        <MotionView key={currentProduct.id} style={styles.card}>
          <View style={styles.spaceBetween}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <View style={styles.badgeRow}>
                <View style={styles.catBadge}>
                  <Text style={styles.catBadgeText}>
                    {
                      CATEGORY_BENCHMARKS[currentProduct.extraction.category_id]
                        .shortNameVi
                    }
                  </Text>
                </View>
                <Pressable onPress={clearCurrentProduct}>
                  <Text style={styles.closeText}>✕ Đóng</Text>
                </Pressable>
              </View>
              <Text style={styles.productTitle}>
                {currentProduct.extraction.product_name}
              </Text>
              <Text style={styles.productSub}>
                {currentMetrics.packCount > 1
                  ? `${currentMetrics.packCount} × ${currentMetrics.unitNetAmount}${currentMetrics.unitType} (${currentMetrics.totalNetAmount}${currentMetrics.unitType})`
                  : `${currentMetrics.totalNetAmount}${currentMetrics.unitType}`}
              </Text>
            </View>

            <View
              style={[
                styles.gradeBox,
                {
                  backgroundColor: getGradeColors(currentMetrics.grade).bg,
                },
              ]}
            >
              <Text style={styles.gradeCaption}>Hạng</Text>
              <Text style={styles.gradeLetter}>{currentMetrics.grade}</Text>
            </View>
          </View>

          {/* Hero Metric Banner */}
          <View style={styles.heroDark}>
            <View>
              <Text style={styles.heroLabel}>Chi phí / 10g Đạm</Text>
              <Text style={styles.heroValue}>
                {currentMetrics.costPer10gProtein !== null
                  ? formatVnd(currentMetrics.costPer10gProtein)
                  : currentMetrics.hasPrice ? "Quá ít đạm" : "Nhập giá"}
              </Text>
            </View>
            <Text style={styles.heroBench}>
              {currentMetrics.benchmarkDiffPct !== null
                ? currentMetrics.benchmarkDiffPct <= 0
                  ? `Rẻ hơn kệ ${Math.abs(currentMetrics.benchmarkDiffPct)}%`
                  : `Đắt hơn kệ ${currentMetrics.benchmarkDiffPct}%`
                : "Nhập giá để so kệ"}
            </Text>
          </View>

          <View style={styles.twoCol}>
            <View style={styles.subMetric}>
              <Text style={styles.subLabel}>Mật độ Protein</Text>
              <Text style={styles.subValue}>
                {currentMetrics.proteinDensityPct}%
              </Text>
            </View>
            <View style={styles.subMetric}>
              <Text style={styles.subLabel}>Tổng Đạm & Giá</Text>
              <Text style={[styles.subValue, { color: colors.green }]}>
                {currentMetrics.totalProteinG}g •{" "}
                {currentMetrics.hasPrice
                  ? formatVnd(currentMetrics.effectivePriceVnd)
                  : "Chưa có giá"}
              </Text>
            </View>
          </View>

          {/* 1-Tap Pack Chips */}
          {currentProduct.extraction.packaging.common_pack_options.length > 0 && (
            <View style={styles.packSection}>
              <Text style={styles.packTitle}>
                Đổi nhanh quy cách gói/lốc (0ms):
              </Text>
              <View style={styles.chipsRow}>
                {currentProduct.extraction.packaging.common_pack_options.map(
                  (opt) => {
                    const active =
                      currentMetrics.unitNetAmount === opt.unit_net_amount &&
                      currentMetrics.packCount === opt.pack_count;
                    return (
                      <Pressable
                        key={`${opt.label}-${opt.unit_net_amount}-${opt.pack_count}`}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() =>
                          updateCurrentPackOverride({
                            unitNetAmount: opt.unit_net_amount,
                            unitType: opt.unit_type,
                            packCount: opt.pack_count,
                            label: opt.label,
                          })
                        }
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  }
                )}
              </View>
            </View>
          )}

          {/* Inline Price & Promo */}
          <View style={styles.priceBar}>
            {editingPrice ? (
              <View style={styles.priceInputRow}>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={customPriceInput}
                  onChangeText={setCustomPriceInput}
                  placeholder="Nhập giá (VNĐ)"
                />
                <Pressable
                  style={styles.promoBtnActive}
                  onPress={() => {
                    const v = Number(customPriceInput.replace(/\D/g, ""));
                    if (v > 0) {
                      updateCurrentPriceOverride({
                        rawPriceVnd: v,
                        promoType: currentMetrics.promoType,
                        buyX: currentMetrics.buyX,
                        getY: currentMetrics.getY,
                      });
                    }
                    setEditingPrice(false);
                  }}
                >
                  <Text style={styles.promoBtnTextActive}>Lưu</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.spaceBetween}>
                <Pressable
                  onPress={() => {
                    setCustomPriceInput(
                      currentMetrics.rawPriceVnd > 0
                        ? String(currentMetrics.rawPriceVnd)
                        : ""
                    );
                    setEditingPrice(true);
                  }}
                >
                  <Text style={styles.editPriceLink}>
                    🏷️ Giá gốc: {formatVnd(currentMetrics.rawPriceVnd)} (Sửa)
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.chip,
                    currentMetrics.promoType === "buy_x_get_y" &&
                      styles.promoBtnActive,
                  ]}
                  onPress={() =>
                    updateCurrentPriceOverride({
                      rawPriceVnd:
                        currentMetrics.rawPriceVnd > 0
                          ? currentMetrics.rawPriceVnd
                          : 25000,
                      promoType:
                        currentMetrics.promoType === "buy_x_get_y"
                          ? "single_price"
                          : "buy_x_get_y",
                      buyX: 2,
                      getY: 1,
                    })
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      currentMetrics.promoType === "buy_x_get_y" &&
                        styles.promoBtnTextActive,
                    ]}
                  >
                    Mua 2 tặng 1
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Spacious 3-Col Macros */}
          <View style={styles.macroGrid}>
            <View style={styles.macroCell}>
              <Text style={styles.macroLabel}>Calories</Text>
              <Text style={styles.macroVal}>
                {currentMetrics.totalCalories}
              </Text>
            </View>
            <View style={[styles.macroCell, { backgroundColor: colors.plumSoft }]}>
              <Text style={[styles.macroLabel, { color: colors.plum }]}>Đạm</Text>
              <Text style={[styles.macroVal, { color: "#065f46" }]}>
                {currentMetrics.totalProteinG}g
              </Text>
            </View>
            <View style={[styles.macroCell, { backgroundColor: colors.blueSoft }]}>
              <Text style={[styles.macroLabel, { color: colors.blue }]}>Tinh bột</Text>
              <Text style={styles.macroVal}>
                {currentMetrics.totalCarbsG}g
              </Text>
            </View>
            <View style={styles.macroCell}>
              <Text style={styles.macroLabel}>Đường</Text>
              <Text style={styles.macroVal}>
                {currentMetrics.hasSugarData
                  ? `${currentMetrics.totalSugarG}g`
                  : "Không ghi"}
              </Text>
            </View>
            <View style={[styles.macroCell, { backgroundColor: colors.greenSoft }]}>
              <Text style={[styles.macroLabel, { color: colors.green }]}>Chất béo</Text>
              <Text style={styles.macroVal}>{currentMetrics.totalFatG}g</Text>
            </View>
            <View style={styles.macroCell}>
              <Text style={styles.macroLabel}>Bão hòa</Text>
              <Text style={styles.macroVal}>
                {currentProduct.extraction.nutrition_raw.saturated_fat_g !== null
                  ? `${currentMetrics.totalSaturatedFatG}g`
                  : "Không ghi"}
              </Text>
            </View>
          </View>

          {/* Insights */}
          {currentProduct.extraction.ai_insights.nutri_trap_warning && (
            <View style={styles.trapBox}>
              <Text style={styles.trapTitle}>
                ⚠️ Phát hiện bẫy Marketing / Dinh dưỡng
              </Text>
              <Text style={styles.trapBody}>
                {currentProduct.extraction.ai_insights.nutri_trap_warning}
              </Text>
            </View>
          )}

          {(currentProduct.extraction.ai_insights.hidden_bad_fat_signals ?? [])
            .length > 0 && (
            <View style={styles.radarBox}>
              <Text style={styles.radarTitle}>
                🔍 Radar Soi Trans Fat & Chất béo xấu ẩn
              </Text>
              {(
                currentProduct.extraction.ai_insights.hidden_bad_fat_signals ??
                []
              ).map((sig, i) => (
                <Text key={i} style={styles.radarItem}>
                  • [{sig.risk_level === "high" ? "Cờ đỏ" : "Hạn chế"}]{" "}
                  {sig.ingredient}: {sig.reason_vi}
                </Text>
              ))}
            </View>
          )}

          <View style={styles.verdictBox}>
            <Text style={styles.verdictTitle}>✨ Kết luận tại kệ hàng</Text>
            <Text style={styles.verdictBody}>
              {currentProduct.extraction.ai_insights.short_verdict}
            </Text>
          </View>

          {toastMsg && <Text style={styles.toastText}>{toastMsg}</Text>}

          <View style={styles.btnRow}>
            <Pressable
              style={styles.btnOutline}
              onPress={() => {
                addToCompare(currentProduct);
                showToast("Đã thêm vào bảng So Kèo!");
              }}
            >
              <Text style={styles.btnOutlineText}>Đưa vào So Kèo</Text>
            </Pressable>
            <Pressable
              style={styles.btnPink}
              onPress={() => {
                addToPocket(currentProduct);
                showToast("Đã chốt bỏ Ví Đi Chợ!");
              }}
            >
              <Text style={styles.btnDarkText}>Chốt bỏ giỏ</Text>
            </Pressable>
          </View>
        </MotionView>
      )}

      {/* Discreet Judge Demo Shelf */}
      {showJudgeDemo ? (
        <MotionView style={styles.card}>
          <View style={styles.spaceBetween}>
            <Text style={styles.sectionTitle}>
              Kệ Hàng Mẫu
            </Text>
            <Pressable onPress={() => setShowJudgeDemo(false)}>
              <Text style={styles.closeText}>Ẩn</Text>
            </Pressable>
          </View>
          {JUDGE_DEMO_SCENARIOS.map((sc) => (
            <View key={sc.id} style={styles.demoCard}>
              <Text style={styles.demoTitle}>{sc.titleVi}</Text>
              <Text style={styles.demoSub}>{sc.subtitleVi}</Text>
              <Pressable
                style={[styles.btnDark, { marginTop: 8 }]}
                onPress={() => {
                  const products = sc.items.map((i) => i.product);
                  if (sc.mode === "compare" && products.length >= 2) {
                    setCurrentProduct(products[0], true);
                    loadCompareSet(products);
                    onNavigateCompare();
                  } else {
                    setCurrentProduct(products[0], true);
                    setScannerExpanded(false);
                  }
                }}
              >
                <Text style={styles.btnDarkText}>
                  {sc.mode === "compare" ? "So kèo ngay →" : "Quét thử ngay →"}
                </Text>
              </Pressable>
            </View>
          ))}
        </MotionView>
      ) : (
        <Pressable
          style={styles.demoTrigger}
          onPress={() => setShowJudgeDemo(true)}
        >
          <Text style={styles.demoTriggerText}>
            Mở kệ hàng mẫu
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  capturePhoto: {width:"100%",height:190,borderTopLeftRadius:20,borderTopRightRadius:20,resizeMode:"cover",marginBottom:-10},
  captureDock: {flexDirection:"row",alignItems:"center",justifyContent:"space-between",backgroundColor:"#664632",borderBottomLeftRadius:20,borderBottomRightRadius:20,padding:16,width:"100%"},
  dockSide: {flex:1,minHeight:48,alignItems:"center",justifyContent:"center",paddingHorizontal:4},
  dockLabel: {color:colors.paper,fontSize:12,fontWeight:"700",textAlign:"center"},
  dockCount: {color:colors.paper,fontSize:22,fontWeight:"900"},
  shutter: {width:76,height:76,borderRadius:38,borderWidth:2,borderColor:"#f5e6d6",padding:5},
  shutterInner: {flex:1,borderRadius:32,backgroundColor:"#f5e6d6",alignItems:"center",justifyContent:"center"},
  cameraIcon: {width:27,height:20,borderWidth:2,borderColor:colors.ink,borderRadius:5,alignItems:"center",justifyContent:"center"},
  cameraLens: {width:10,height:10,borderRadius:5,borderWidth:2,borderColor:colors.ink},
  scanIntro: {backgroundColor:"#ead0b9",borderRadius:26,padding:24,gap:14},
  pageTitle: { color: "#553523", fontSize: 30, lineHeight: 33, fontWeight: "800", letterSpacing: -1.1 },
  pageAccent: { color: "#7b442b" },
  introBody: { color: "#553523", fontSize: 14, lineHeight: 20 },
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 14, gap: 14, paddingBottom: 28 },
  card: {
    backgroundColor: colors.paper,
    borderRadius: panelRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 12,
  },
  collapsedBtn: {
    backgroundColor: colors.paper,
    borderRadius: panelRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
  },
  collapsedBtnText: { fontSize: 14, fontWeight: "700", color: colors.ink },
  collapseHideBtn: { alignItems: "center", paddingVertical: 4 },
  collapseHideText: { fontSize: 12, fontWeight: "600", color: colors.muted },
  tabRow: {
    flexDirection: "row",
    backgroundColor: colors.fog,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  tabBtnActive: { backgroundColor: colors.paper },
  tabText: { fontSize: 13, fontWeight: "700", color: colors.muted },
  tabTextActive: { color: colors.ink },
  sectionGap: { gap: 12 },
  dropzone: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.strongLine,
    borderRadius: panelRadius,
    padding: 14,
    backgroundColor: colors.canvas,
    gap: 10,
  },
  dropTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
  },
  tipLink: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.orange,
    textAlign: "center",
  },
  tipsBox: {
    backgroundColor: colors.paper,
    borderRadius: 12,
    padding: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tipItem: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  btnRow: { flexDirection: "row", gap: 10 },
  btnDark: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.ink,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  btnDarkText: { color: colors.paper, fontSize: 14, fontWeight: "700" },
  btnOutline: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.paper,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.strongLine,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  btnOutlineText: { color: colors.ink, fontSize: 14, fontWeight: "700" },
  btnPink: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.action,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  previewRow: { flexDirection: "row", gap: 8 },
  previewWrap: { position: "relative", flex: 1, height: 84 },
  previewImg: { width: "100%", height: "100%", borderRadius: 10 },
  removeImgBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(15,23,42,0.8)",
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  removeImgText: { color: colors.paper, fontSize: 12, fontWeight: "700" },
  priceBox: {
    backgroundColor: colors.canvas,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 8,
  },
  priceLabel: { fontSize: 13, fontWeight: "700", color: colors.ink },
  priceInputRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: {
    flex: 1,
    minWidth: 0,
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
  promoBtn: {
    flexShrink: 0,
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.strongLine,
    justifyContent: "center",
  },
  promoBtnActive: {
    flexShrink: 0,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.action,
    justifyContent: "center",
  },
  promoBtnText: { fontSize: 13, fontWeight: "700", color: colors.ink },
  promoBtnTextActive: { fontSize: 13, fontWeight: "700", color: colors.paper },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.strongLine,
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 13, fontWeight: "700", color: colors.ink },
  chipTextActive: { color: colors.paper },
  errorBox: {
    backgroundColor: "#fff1f2",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  errorText: { fontSize: 13, color: "#9f1239", lineHeight: 19 },
  primaryBtn: {
    minHeight: 52,
    backgroundColor: colors.action,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText: { color: colors.paper, fontSize: 15, fontWeight: "800" },
  freshNote: {
    fontSize: 13,
    color: "#065f46",
    backgroundColor: colors.greenSoft,
    padding: 10,
    borderRadius: 12,
  },
  foodGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  foodCard: {
    width: "48%",
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 10,
  },
  foodCardActive: { borderColor: colors.orange, backgroundColor: colors.orangeSoft },
  foodName: { fontSize: 14, fontWeight: "800", color: colors.ink },
  foodSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  estPrice: { fontSize: 14, fontWeight: "800", color: colors.green },
  spaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  catBadge: {
    backgroundColor: colors.fog,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  catBadgeText: { fontSize: 12, fontWeight: "600", color: colors.muted },
  closeText: { fontSize: 13, fontWeight: "700", color: colors.muted },
  productTitle: { fontSize: 18, fontWeight: "800", color: colors.ink },
  productSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  gradeBox: {
    width: 62,
    height: 62,
    borderRadius: panelRadius,
    alignItems: "center",
    justifyContent: "center",
  },
  gradeCaption: { fontSize: 11, fontWeight: "700", color: colors.paper },
  gradeLetter: { fontSize: 26, fontWeight: "900", color: colors.paper },
  heroDark: {
    backgroundColor: "#fffdf7",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.strongLine,
    paddingVertical: 24,
    gap: 8,
  },
  heroLabel: { fontSize: 12, color: colors.muted },
  heroValue: { fontSize: 44, fontWeight: "900", color: colors.green, marginTop: 2 },
  heroBench: { fontSize: 12, color: colors.muted, fontWeight: "600" },
  twoCol: { flexDirection: "row", gap: 10 },
  subMetric: {
    flex: 1,
    backgroundColor: colors.canvas,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  subLabel: { fontSize: 12, fontWeight: "600", color: colors.muted },
  subValue: { fontSize: 16, fontWeight: "900", color: colors.ink, marginTop: 4 },
  packSection: {
    backgroundColor: colors.canvas,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  packTitle: { fontSize: 13, fontWeight: "700", color: colors.ink },
  priceBar: {
    backgroundColor: colors.canvas,
    borderRadius: 14,
    padding: 12,
  },
  editPriceLink: { fontSize: 14, fontWeight: "700", color: colors.ink },
  macroGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  macroCell: {
    width: "31%",
    backgroundColor: colors.canvas,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.line,
  },
  macroLabel: { fontSize: 12, color: colors.muted },
  macroVal: { fontSize: 15, fontWeight: "800", color: colors.ink, marginTop: 2 },
  trapBox: {
    backgroundColor: "#fff1f2",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fecdd3",
    gap: 4,
  },
  trapTitle: { fontSize: 14, fontWeight: "800", color: "#9f1239" },
  trapBody: { fontSize: 13, color: "#881337", lineHeight: 19 },
  radarBox: {
    backgroundColor: "#fffbeb",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fde68a",
    gap: 4,
  },
  radarTitle: { fontSize: 14, fontWeight: "800", color: "#78350f" },
  radarItem: { fontSize: 13, color: "#78350f", lineHeight: 19 },
  verdictBox: {
    backgroundColor: colors.greenSoft,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#a7f3d0",
    gap: 4,
  },
  verdictTitle: { fontSize: 14, fontWeight: "800", color: "#064e3b" },
  verdictBody: { fontSize: 13, color: "#065f46", lineHeight: 19 },
  toastText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "700",
    color: colors.green,
  },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: colors.ink },
  demoCard: {
    backgroundColor: colors.canvas,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  demoTitle: { fontSize: 14, fontWeight: "800", color: colors.ink },
  demoSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  demoTrigger: { alignItems: "center", paddingVertical: 8 },
  demoTriggerText: { fontSize: 13, fontWeight: "600", color: colors.muted },
});
