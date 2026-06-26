import {
  FlaskConical,
  Sparkles,
  Gamepad2,
  UserCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { BenefitIcon } from "./types";

// מיפוי סוג אייקון הטבה → קומפוננטת lucide
export function benefitIcon(icon: BenefitIcon): LucideIcon {
  switch (icon) {
    case "flask":
      return FlaskConical;
    case "ai":
      return Sparkles;
    case "gamepad":
      return Gamepad2;
    case "teacher":
      return UserCheck;
    case "growth":
      return TrendingUp;
    default:
      return Sparkles;
  }
}
