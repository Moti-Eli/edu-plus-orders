import { FlaskConical, MessageCircle, BookOpen, type LucideIcon } from "lucide-react";

// מיפוי נושא → אייקון lucide. ברירת מחדל: BookOpen.
export function subjectIcon(subject: string): LucideIcon {
  switch (subject) {
    case "מדעים":
      return FlaskConical;
    case "אנגלית":
      return MessageCircle;
    default:
      return BookOpen;
  }
}
