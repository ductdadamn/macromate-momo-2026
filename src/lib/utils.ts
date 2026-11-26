import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { PGrade, PersonaMode } from "@/types/macromate";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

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

export function getGradeStyle(grade: PGrade): {
  bg: string;
  text: string;
  border: string;
  labelVi: string;
} {
  switch (grade) {
    case "S":
      return {
        bg: "bg-gradient-to-br from-emerald-500 to-teal-600",
        text: "text-white",
        border: "border-emerald-400",
        labelVi: "Siêu Hời • Đạm Vàng",
      };
    case "A":
      return {
        bg: "bg-emerald-600",
        text: "text-white",
        border: "border-emerald-500",
        labelVi: "Rất Tốt • Đáng Mua",
      };
    case "B":
      return {
        bg: "bg-sky-600",
        text: "text-white",
        border: "border-sky-500",
        labelVi: "Khá Ổn • Hợp Lý",
      };
    case "C":
      return {
        bg: "bg-amber-500",
        text: "text-white",
        border: "border-amber-400",
        labelVi: "Trung Bình • Cân Nhắc",
      };
    case "D":
      return {
        bg: "bg-rose-600",
        text: "text-white",
        border: "border-rose-500",
        labelVi: "Kém Kinh Tế / Bẫy Calo",
      };
  }
}

export const PERSONA_META: Record<
  PersonaMode,
  { labelVi: string; shortVi: string; descVi: string }
> = {
  gym: {
    labelVi: "Tăng Cơ / Gym",
    shortVi: "Gym",
    descVi: "Tối ưu VNĐ / 10g Protein & mật độ đạm nạc cao.",
  },
  student: {
    labelVi: "Sinh Viên Tiết Kiệm",
    shortVi: "Sinh viên",
    descVi: "Cân bằng đạm rẻ và năng lượng sạch, ít tốn kém nhất.",
  },
  eat_clean: {
    labelVi: "Eat Clean / Ít Đường",
    shortVi: "Eat Clean",
    descVi: "Phạt nặng đường ẩn, ưu tiên thực phẩm ít chế biến.",
  },
};
