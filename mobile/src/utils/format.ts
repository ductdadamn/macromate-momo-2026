import type { PGrade, PersonaMode } from "../core/types/macromate";

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")}đ`;
}

export function formatCompactVnd(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded >= 1_000_000) {
    return `${(rounded / 1_000_000).toFixed(1).replace(".0", "")}tr`;
  }
  if (rounded >= 10_000) {
    return `${Math.round(rounded / 1000)}k`;
  }
  if (rounded >= 1_000) {
    return `${(rounded / 1000).toFixed(1).replace(".0", "")}k`;
  }
  return `${rounded}đ`;
}

export function getGradeColors(grade: PGrade): {
  bg: string;
  text: string;
  labelVi: string;
} {
  switch (grade) {
    case "S":
      return { bg: "#059669", text: "#ffffff", labelVi: "Siêu Hời • Đạm Vàng" };
    case "A":
      return { bg: "#10b981", text: "#ffffff", labelVi: "Rất Tốt • Đáng Mua" };
    case "B":
      return { bg: "#0284c7", text: "#ffffff", labelVi: "Khá Ổn • Hợp Lý" };
    case "C":
      return { bg: "#f59e0b", text: "#ffffff", labelVi: "Trung Bình" };
    case "D":
      return { bg: "#e11d48", text: "#ffffff", labelVi: "Kém / Bẫy Calo" };
  }
}

export const PERSONA_LABELS: Record<PersonaMode, string> = {
  gym: "Gym",
  student: "Sinh viên",
  eat_clean: "Eat Clean",
};
