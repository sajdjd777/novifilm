package com.vodu.moviebox;

import android.content.Context;
import android.content.pm.PackageInfo;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Reads update.json (published by the NOVIFILM Control app) and downloads the new APK. */
class Updater {
    /**
     * رابط ملف update.json الذي يرسله تطبيق التحكم.
     * المستودع: sajdjd777/novifilm (لازم يطابق ما في تطبيق التحكم).
     */
    static final String MANIFEST_URL =
            "https://raw.githubusercontent.com/sajdjd777/novifilm/main/update.json";

    interface Progress { void on(int pct); }

    private static HttpURLConnection open(String u) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "NOVIFILM-Updater");
        c.setRequestProperty("Cache-Control", "no-cache");
        c.setInstanceFollowRedirects(true);
        return c;
    }

    static int versionCode(Context ctx) {
        try {
            PackageInfo pi = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
            return pi.versionCode;
        } catch (Exception e) { return 0; }
    }

    /** Returns a JSON string for the page: {current, latest, hasUpdate, ...} or {error}. */
    static String check(Context ctx) throws Exception {
        if (MANIFEST_URL.contains("YOUR_")) {
            return new JSONObject().put("error", "رابط التحديثات غير مضبوط داخل Updater.java").toString();
        }
        HttpURLConnection c = open(MANIFEST_URL + "?t=" + System.currentTimeMillis());
        if (c.getResponseCode() != 200) {
            return new JSONObject().put("error", "لا يوجد ملف تحديثات بعد (HTTP " + c.getResponseCode() + ")").toString();
        }
        StringBuilder sb = new StringBuilder();
        try (InputStream in = c.getInputStream()) {
            byte[] b = new byte[4096];
            int n;
            while ((n = in.read(b)) > 0) sb.append(new String(b, 0, n, "UTF-8"));
        }
        JSONObject m = new JSONObject(sb.toString());
        int cur = versionCode(ctx);
        int latest = m.optInt("versionCode", 0);
        String apk = m.optString("apkUrl", "");
        JSONObject out = new JSONObject();
        out.put("current", cur);
        out.put("latest", latest);
        out.put("versionName", m.optString("versionName", String.valueOf(latest)));
        out.put("apkUrl", apk);
        out.put("notes", m.optString("notes", ""));
        out.put("force", m.optBoolean("force", false));
        out.put("hasUpdate", latest > cur && apk.startsWith("https://"));
        Object a = m.opt("announcement");
        if (a instanceof JSONObject) out.put("announcement", a);
        return out.toString();
    }

    /** Downloads the APK into cache/updates and validates it. Returns the file. */
    static File download(Context ctx, String url, Progress p) throws Exception {
        if (!url.startsWith("https://")) throw new Exception("رابط التحميل لازم يكون https");
        File dir = new File(ctx.getCacheDir(), "updates");
        if (!dir.exists()) dir.mkdirs();
        File f = new File(dir, "update.apk");
        HttpURLConnection c = open(url);
        if (c.getResponseCode() != 200) throw new Exception("فشل التحميل (HTTP " + c.getResponseCode() + ")");
        long total = c.getContentLengthLong();
        long got = 0;
        int last = -1;
        try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(f)) {
            byte[] b = new byte[16384];
            int n;
            while ((n = in.read(b)) > 0) {
                out.write(b, 0, n);
                got += n;
                if (total > 0) {
                    int pct = (int) (got * 100 / total);
                    if (pct != last) { last = pct; p.on(pct); }
                }
            }
        }
        PackageInfo pi = ctx.getPackageManager().getPackageArchiveInfo(f.getAbsolutePath(), 0);
        if (pi == null) { f.delete(); throw new Exception("الملف المحمّل مو APK صالح"); }
        if (!ctx.getPackageName().equals(pi.packageName)) { f.delete(); throw new Exception("الـ APK لتطبيق ثاني"); }
        if (pi.versionCode <= versionCode(ctx)) { f.delete(); throw new Exception("الـ APK مو أحدث من الإصدار الحالي"); }
        return f;
    }
}
