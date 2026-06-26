# הפעלת שליחת מייל (Resend)

האתר עובד מלא גם **בלי** מפתח — פשוט לא יישלחו מיילים (מסך האישור עדיין מוצג).
כדי להפעיל שליחת מיילים בפועל:

1. **הירשמו ב-[resend.com](https://resend.com)** וצרו **API Key**.
2. **הדביקו אותו ב-`.env.local`** בשורה:
   ```
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
   ```
   (ודאו שגם `NOTIFY_EMAIL` מוגדר — כתובת הספק שאליה מגיעות ההתראות.)
3. **ב-Vercel**: `Settings → Environment Variables` → הוסיפו `RESEND_API_KEY` (ו-`NOTIFY_EMAIL`) עם אותם ערכים → **Redeploy**.

זהו. 🎉

## מה נשלח
- **שליחת הצעה** (כפתור "שלח"): מייל לספק (`NOTIFY_EMAIL`) עם סיכום ההזמנה, פרטי הקשר, וקובץ ה-PDF מצורף.
- **התראת נטישה** (אוטומטי בכניסה למסך 5, אם מולא טלפון או מייל): מייל לספק בלבד, בלי PDF, כדי לדעת שמישהו הגיע לשלב השליחה.

## הערה חשובה — שליחה גם למשתמש (בית הספר)
כרגע השליחה היא מכתובת ברירת המחדל של Resend (`onboarding@resend.dev`), שמותר לה לשלוח **רק לכתובת הספק** (`NOTIFY_EMAIL`).
כדי לשלוח עותק גם למשתמש (`contact.email`), צריך **לאמת דומיין** ב-Resend (`Domains → Add Domain`), ואז:
- לעדכן את כתובת ה-`from` ב-[app/api/send/route.ts](app/api/send/route.ts) לכתובת בדומיין המאומת (למשל `office@edu-plus.co.il`).
- להוסיף את `contact.email` לרשימת הנמענים ב-`type==='submit'`.
