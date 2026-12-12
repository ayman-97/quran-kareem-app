package com.ayman.qurankareem;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* استثناء التطبيق من تحسين البطارية حتى لا يؤخّر النظام تنبيه الأذان */
@CapacitorPlugin(name = "Power")
public class PowerPlugin extends Plugin {
    private static PowerPlugin live;
    @Override
    public void load() { live = this; }
    /* من PrayedReceiver: إبلاغ التطبيق فوراً إن كان يعمل */
    static void notifyPrayed(org.json.JSONObject e) {
        try { PowerPlugin p = live; if (p != null) PrayedReceiver.dbg(p.getContext(), "notify live"); if (p != null) p.notifyListeners("prayed", JSObject.fromJSONObject(e), true); } catch (Exception ignored) {}
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        boolean ign = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            ign = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
        }
        r.put("ignoring", ign);
        r.put("maker", Build.MANUFACTURER);
        r.put("store", BuildConfig.FLAVOR);
        call.resolve(r);
    }

    @PluginMethod
    public void request(PluginCall call) {
        // نسخة المتجر: لا تطلب الاستثناء مباشرة، بل تفتح إعدادات البطارية ليغيّرها المستخدم بنفسه
        if ("play".equals(BuildConfig.FLAVOR)) {
            try {
                Intent i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                call.resolve();
            } catch (Exception e) { call.reject(e.getMessage()); }
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                i.setData(Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            }
            call.resolve();
        } catch (Exception e) {
            try {
                Intent i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                call.resolve();
            } catch (Exception e2) { call.reject(e2.getMessage()); }
        }
    }

    /* تحويل صورة HEIC/HEIF (صيغة بعض الهواتف ولا يفتحها المتصفح) إلى JPG مصغّرة، بفكّ ترميز النظام نفسه */
    @PluginMethod
    public void toJpeg(PluginCall call) {
        String b64 = call.getString("b64");
        int max = call.getInt("max", 1920);
        if (b64 == null) { call.reject("no data"); return; }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) { call.reject("unsupported"); return; }
        try {
            byte[] in = Base64.decode(b64, Base64.DEFAULT);
            ImageDecoder.Source src = ImageDecoder.createSource(ByteBuffer.wrap(in));
            Bitmap bmp = ImageDecoder.decodeBitmap(src, (decoder, info, s) -> {
                int w = info.getSize().getWidth(), h = info.getSize().getHeight();
                float k = Math.min(1f, (float) max / Math.max(w, h));
                decoder.setTargetSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
                decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            });
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.JPEG, 90, out);
            bmp.recycle();
            JSObject r = new JSObject();
            r.put("b64", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP));
            call.resolve(r);
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    /* أيقونة التطبيق بلون البرنامج: يُحفظ اللون المطلوب الآن، ويُطبَّق عند خروج التطبيق من الشاشة (MainActivity.onStop)
       لأن تغيير الأيقونة والتطبيق ظاهر قد يغلقه في بعض الهواتف */
    static final String[][] ICONS = { {"green", "IconGreen"}, {"blue", "IconBlue"}, {"burgundy", "IconBurgundy"}, {"sepia", "IconSepia"} };
    @PluginMethod
    public void setIcon(PluginCall call) {
        String k = call.getString("theme", "green");
        boolean known = false; for (String[] a : ICONS) if (a[0].equals(k)) known = true;
        if (!known) k = "green";
        getContext().getSharedPreferences("app_icon", android.content.Context.MODE_PRIVATE).edit().putString("want", k).commit();
        JSObject r = new JSObject(); r.put("theme", k); call.resolve(r);
    }
    static void applyIcon(android.content.Context ctx) {
        try {
            android.content.SharedPreferences sp = ctx.getSharedPreferences("app_icon", android.content.Context.MODE_PRIVATE);
            String want = sp.getString("want", "green"), have = sp.getString("have", "green");
            if (want.equals(have)) return;
            android.content.pm.PackageManager pm = ctx.getPackageManager();
            String pkg = ctx.getPackageName();
            // المطلوب أولاً ثم تعطيل الباقي، حتى لا يبقى التطبيق بلا أيقونة لحظة
            for (String[] a : ICONS) if (a[0].equals(want)) pm.setComponentEnabledSetting(new android.content.ComponentName(pkg, "com.ayman.qurankareem." + a[1]), android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP);
            for (String[] a : ICONS) if (!a[0].equals(want)) pm.setComponentEnabledSetting(new android.content.ComponentName(pkg, "com.ayman.qurankareem." + a[1]), android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP);
            sp.edit().putString("have", want).commit();
        } catch (Exception ignored) {}
    }

    @PluginMethod
    public void prayedLog(PluginCall call) {
        android.content.SharedPreferences sp = getContext().getSharedPreferences(PrayedReceiver.Q, android.content.Context.MODE_PRIVATE);
        JSObject r = new JSObject();
        r.put("log", sp.getString("log", ""));
        r.put("q", sp.getString("q", "[]"));
        call.resolve(r);
    }

    /* الصلوات المسجّلة من زر «صلّيت» في الإشعار، تُسلَّم مرة واحدة ثم تُمسح */
    @PluginMethod
    public void takePrayed(PluginCall call) {
        android.content.SharedPreferences sp = getContext().getSharedPreferences(PrayedReceiver.Q, android.content.Context.MODE_PRIVATE);
        String q = sp.getString("q", "[]");
        sp.edit().remove("q").commit();
        PrayedReceiver.dbg(getContext(), "takePrayed pid=" + android.os.Process.myPid() + " q=" + q);
        JSObject r = new JSObject();
        try { r.put("items", new org.json.JSONArray(q)); } catch (Exception e) { r.put("items", new org.json.JSONArray()); }
        call.resolve(r);
    }
}
