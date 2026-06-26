// ממיר סיומת " פלוס" (trailing בלבד) ל-" +". שאר השם נשאר ללא שינוי.
// דוגמאות: "כיף פלוס" → "כיף +", "Mastering Dialogue" → "Mastering Dialogue".
export function displayName(name: string): string {
  return name.replace(/ פלוס$/, " +");
}
