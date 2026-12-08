package com.vodu.moviebox;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashSet;
import java.util.Set;

/** Runs every ~15 min even when the app is closed: looks for new films and posts a system notification. */
public class FeedWorker extends Worker {
    static final String PREFS = "nf", CHANNEL = "newfilms";

    public FeedWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    private static final java.util.regex.Pattern KU = java.util.regex.Pattern.compile("[\\u0695\\u06B5\\u06C6\\u06CE\\u06D5\\u06A4\\u067E\\u0686\\u0698\\u06AF\\u06A9\\u06CC]");
    private static final java.util.regex.Pattern LATIN = java.util.regex.Pattern.compile("[A-Za-z]");

    /** Kurdish (Sorani) titles are skipped: no notification for them. English / Arabic titles pass. */
    static boolean isKurdish(String t) { return !LATIN.matcher(t).find() && KU.matcher(t).find(); }

    @NonNull
    @Override
    public Result doWork() {
        try {
            Context ctx = getApplicationContext();
            synchronized (FeedWorker.class) {
                if (!Python.isStarted()) Python.start(new AndroidPlatform(ctx));
            }
            String json = Python.getInstance().getModule("server").callAttr("feed").toString();
            JSONArray all = new JSONArray(json);
            if (all.length() == 0) return Result.retry();

            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            Set<String> known = new HashSet<>(sp.getStringSet("known", new HashSet<>()));
            boolean first = known.isEmpty();
            JSONArray fresh = new JSONArray();
            for (int i = 0; i < all.length(); i++) {
                JSONObject o = all.getJSONObject(i);
                if (known.add(o.getString("id")) && !isKurdish(o.optString("title", ""))) fresh.put(o);
            }
            if (known.size() > 4000) known.clear(); // safety; next run just re-baselines
            SharedPreferences.Editor ed = sp.edit().putStringSet("known", known);
            if (!first && fresh.length() > 0) {
                JSONArray pend;
                try { pend = new JSONArray(sp.getString("pending", "[]")); } catch (Exception e) { pend = new JSONArray(); }
                for (int i = 0; i < fresh.length(); i++) pend.put(fresh.getJSONObject(i));
                ed.putString("pending", pend.toString());
                notifyFresh(ctx, fresh);
            }
            ed.apply();
            return Result.success();
        } catch (Exception e) {
            return Result.retry();
        }
    }

    private void notifyFresh(Context ctx, JSONArray fresh) throws Exception {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26)
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "أفلام جديدة", NotificationManager.IMPORTANCE_DEFAULT));
        Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        int n = fresh.length();
        String title = n == 1 ? "فيلم جديد" : n + " أفلام جديدة";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(n, 5); i++) sb.append(i > 0 ? "\n" : "").append(fresh.getJSONObject(i).getString("title"));
        String first = fresh.getJSONObject(0).getString("title");
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, CHANNEL) : new Notification.Builder(ctx);
        b.setSmallIcon(R.mipmap.ic_launcher).setContentTitle(title).setContentText(first)
                .setStyle(new Notification.BigTextStyle().bigText(sb.toString()))
                .setContentIntent(pi).setAutoCancel(true);
        nm.notify(1001, b.build());
    }
}
