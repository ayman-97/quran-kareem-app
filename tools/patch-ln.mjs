// تعديل إضافة الإشعارات: زر «صلّيت» يرسل إشارة إلى التطبيق (PrayedReceiver) بدل فتحه.
// يُشغَّل بعد npm ci وقبل البناء. يفشل إن تغيّر شكل الكود في إصدار جديد من الإضافة، حتى لا يمر الخطأ بصمت.
import fs from 'node:fs';
const f = 'node_modules/@capacitor/local-notifications/android/src/main/java/com/capacitorjs/plugins/localnotifications/LocalNotificationManager.java';
let s = fs.readFileSync(f, 'utf8');
if (s.includes('PrayedReceiver')) { console.log('already patched'); process.exit(0); }
const old = `                PendingIntent actionPendingIntent = PendingIntent.getActivity(
                    context,
                    localNotification.getId() + notificationAction.getId().hashCode(),
                    actionIntent,
                    flags
                );`;
if (!s.includes(old)) { console.error('patch-ln: pattern not found'); process.exit(1); }
s = s.replace(old, `                PendingIntent actionPendingIntent;
                if ("prayed".equals(notificationAction.getId())) {
                    Intent bi = new Intent();
                    bi.setClassName(context, "com.ayman.qurankareem.PrayedReceiver");
                    bi.putExtra("nid", localNotification.getId());
                    bi.putExtra("src", localNotification.getSource());
                    int bflags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
                    actionPendingIntent = PendingIntent.getBroadcast(context, localNotification.getId() + notificationAction.getId().hashCode(), bi, bflags);
                } else {
                    actionPendingIntent = PendingIntent.getActivity(
                        context,
                        localNotification.getId() + notificationAction.getId().hashCode(),
                        actionIntent,
                        flags
                    );
                }`);
fs.writeFileSync(f, s);
console.log('patch-ln: ok');
