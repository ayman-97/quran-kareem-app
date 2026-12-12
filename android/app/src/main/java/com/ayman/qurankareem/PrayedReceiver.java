package com.ayman.qurankareem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.widget.Toast;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * زر «صلّيت» في الإشعار: يسجّل الصلاة دون فتح التطبيق.
 * يحفظ وقت الضغط ليُسجَّل في سجل الصلاة عند فتح التطبيق، ويلغي ما بقي من تذكيرات هذه الصلاة، ويغلق الإشعار.
 */
public class PrayedReceiver extends BroadcastReceiver {
    static final String Q = "prayed_queue";

    @Override
    public void onReceive(Context ctx, Intent in) {
        int nid = in.getIntExtra("nid", -1);
        NotificationManagerCompat nm = NotificationManagerCompat.from(ctx);
        boolean ok = false;
        try {
            JSONObject ex = new JSONObject(in.getStringExtra("src")).optJSONObject("extra");
            if (ex == null) ex = new JSONObject();
            String pk = ex.optString("pk", ""), day = ex.optString("day", "");
            if (pk.length() > 0) {
                SharedPreferences sp = ctx.getSharedPreferences(Q, Context.MODE_PRIVATE);
                JSONArray q = new JSONArray(sp.getString("q", "[]"));
                JSONObject e = new JSONObject();
                e.put("pk", pk); e.put("day", day); e.put("at", System.currentTimeMillis());
                q.put(e);
                ok = sp.edit().putString("q", q.toString()).commit();
                PowerPlugin.notifyPrayed(e); // إن كان التطبيق يعمل في الخلفية: يُسجَّل فوراً
            }
            JSONArray cx = ex.optJSONArray("cx");
            if (cx != null) {
                AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                SharedPreferences.Editor ed = ctx.getSharedPreferences("NOTIFICATION_STORE", Context.MODE_PRIVATE).edit();
                int f = PendingIntent.FLAG_NO_CREATE | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0);
                for (int i = 0; i < cx.length(); i++) {
                    int id = cx.optInt(i, -1);
                    if (id < 0 || id == nid) continue;
                    Intent ti = new Intent();
                    ti.setClassName(ctx, "com.capacitorjs.plugins.localnotifications.TimedNotificationPublisher");
                    PendingIntent pi = PendingIntent.getBroadcast(ctx, id, ti, f);
                    if (pi != null && am != null) { am.cancel(pi); pi.cancel(); }
                    ed.remove(String.valueOf(id));
                    nm.cancel(id);
                }
                ed.remove(String.valueOf(nid));
                ed.commit();
            }
        } catch (Exception ignored) {}
        if (nid >= 0) nm.cancel(nid);
        try { Toast.makeText(ctx, ok ? "تقبّل الله منك ✓" : "تعذّر قراءة الصلاة من الإشعار؛ افتح التطبيق وسجّلها منه", ok ? Toast.LENGTH_SHORT : Toast.LENGTH_LONG).show(); } catch (Exception ignored) {}
    }
}
