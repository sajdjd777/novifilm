package com.vodu.moviebox;

import android.Manifest;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.Constraints;
import androidx.work.WorkManager;
import java.util.concurrent.TimeUnit;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Environment;
import android.webkit.CookieManager;
import android.webkit.URLUtil;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.animation.Animator;
import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Outline;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.ViewGroup;
import android.view.ViewOutlineProvider;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.content.Intent;
import android.net.Uri;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import com.chaquo.python.PyObject;
import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;

public class MainActivity extends Activity {
    private WebView webView;
    private FrameLayout splash;
    private long splashStart;
    private boolean splashGone = false;
    private TextToSpeech tts;
    private volatile String ttsState = "init"; // init | ready | nolang | fail
    private final List<Voice> arVoices = new ArrayList<>();

    private void initTts() {
        try {
            tts = new TextToSpeech(getApplicationContext(), status -> {
                if (status != TextToSpeech.SUCCESS || tts == null) { ttsState = "fail"; return; }
                int r = tts.setLanguage(new Locale("ar"));
                if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                    r = tts.setLanguage(new Locale("ar", "SA"));
                }
                if (r < TextToSpeech.LANG_AVAILABLE) { ttsState = "nolang"; return; }
                try {
                    if (tts.getVoices() != null) {
                        for (Voice v : tts.getVoices()) {
                            if (v.getLocale() != null && "ar".equals(v.getLocale().getLanguage())) arVoices.add(v);
                        }
                        // offline voices first
                        java.util.Collections.sort(arVoices, (a, b) ->
                                Boolean.compare(a.isNetworkConnectionRequired(), b.isNetworkConnectionRequired()));
                    }
                } catch (Exception ignored) {}
                ttsState = "ready";
            });
        } catch (Exception e) {
            ttsState = "fail";
        }
    }

    private void pickVoice(boolean female) {
        try {
            if (arVoices.isEmpty()) return;
            Voice v = null;
            // 1) try to match by voice name, 2) otherwise use the opposite slot (device order was reversed)
            for (Voice x : arVoices) {
                String n = x.getName() == null ? "" : x.getName().toLowerCase();
                boolean isF = n.contains("female") || n.contains("-arf") || n.contains("-are");
                boolean isM = !isF && n.contains("male");
                if (female && isF) { v = x; break; }
                if (!female && isM) { v = x; break; }
            }
            if (v == null) {
                v = arVoices.size() > 1 ? (female ? arVoices.get(0) : arVoices.get(1)) : arVoices.get(0);
            }
            tts.setVoice(v);
        } catch (Exception ignored) {}
    }

    private void callJs(String fn, String jsonArg) {
        runOnUiThread(() -> webView.evaluateJavascript(
                "window." + fn + "&&window." + fn + "(" + jsonArg + ")", null));
    }

    /** Functions the page can call as window.Android.* */
    private class Bridge {
        @JavascriptInterface
        public void rotate() {
            runOnUiThread(() -> {
                boolean land = getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
                setRequestedOrientation(land
                        ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
                        : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            });
        }

        @JavascriptInterface
        public void unlock() {
            runOnUiThread(() -> setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        }

        @JavascriptInterface
        public void immersive(boolean on) {
            runOnUiThread(() -> getWindow().getDecorView().setSystemUiVisibility(on
                    ? (View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION)
                    : View.SYSTEM_UI_FLAG_VISIBLE));
        }

        @JavascriptInterface
        public String ttsStatus() {
            return ttsState;
        }

        @JavascriptInterface
        public boolean ttsSpeaking() {
            try { return tts != null && tts.isSpeaking(); } catch (Exception e) { return false; }
        }

        @JavascriptInterface
        public void ttsSpeak(String text, boolean female, double rate) {
            runOnUiThread(() -> {
                try {
                    if (tts == null || !"ready".equals(ttsState)) return;
                    pickVoice(female);
                    tts.setPitch(female ? 1.2f : 0.85f);
                    tts.setSpeechRate((float) rate);
                    tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "dub");
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void ttsStop() {
            runOnUiThread(() -> { try { if (tts != null) tts.stop(); } catch (Exception ignored) {} });
        }

        @JavascriptInterface
        public void ttsInstall() {
            runOnUiThread(() -> {
                try {
                    Intent i = "fail".equals(ttsState)
                            ? new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.tts"))
                            : new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    try {
                        Intent s = new Intent("com.android.settings.TTS_SETTINGS");
                        s.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(s);
                    } catch (Exception ignored) {
                        Toast.makeText(MainActivity.this, "افتح إعدادات الجهاز > اللغة والإدخال > تحويل النص إلى كلام", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public String takePending() {
            android.content.SharedPreferences sp = getSharedPreferences(FeedWorker.PREFS, MODE_PRIVATE);
            String p = sp.getString("pending", "[]");
            sp.edit().remove("pending").apply();
            return p;
        }

        @JavascriptInterface
        public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
            catch (Exception e) { return "33"; }
        }

        @JavascriptInterface
        public int versionCode() { return Updater.versionCode(MainActivity.this); }

        @JavascriptInterface
        public void checkUpdate() {
            new Thread(() -> {
                String r;
                try { r = Updater.check(MainActivity.this); }
                catch (Exception e) {
                    r = "{\"error\":" + org.json.JSONObject.quote("تعذر الاتصال: " + e.getMessage()) + "}";
                }
                callJs("__updCheck", r);
            }, "nf-upd-check").start();
        }

        @JavascriptInterface
        public void downloadUpdate(String url) {
            if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                runOnUiThread(() -> {
                    try {
                        startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:" + getPackageName())));
                    } catch (Exception ignored) {}
                });
                callJs("__updDone", "{\"ok\":false,\"perm\":true}");
                return;
            }
            new Thread(() -> {
                try {
                    java.io.File f = Updater.download(MainActivity.this, url, pct -> callJs("__updProg", String.valueOf(pct)));
                    Uri uri = androidx.core.content.FileProvider.getUriForFile(
                            MainActivity.this, getPackageName() + ".fileprovider", f);
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(uri, "application/vnd.android.package-archive");
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                    callJs("__updDone", "{\"ok\":true}");
                } catch (Exception e) {
                    callJs("__updDone", "{\"ok\":false,\"error\":" + org.json.JSONObject.quote(String.valueOf(e.getMessage())) + "}");
                }
            }, "nf-upd-dl").start();
        }

        @JavascriptInterface
        public void keepOn(boolean on) {
            runOnUiThread(() -> webView.setKeepScreenOn(on));
        }
    }

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        initTts();
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        webView.setBackgroundColor(0xFF061A3A);
        webView.addJavascriptInterface(new Bridge(), "Android");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                hideSplash(1900);
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        askNotificationPermission();
        scheduleFeed();
        webView.setDownloadListener((url, ua, cd, mime, len) -> {
            try {
                String name = URLUtil.guessFileName(url, cd, mime);
                DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
                if (mime != null) r.setMimeType(mime);
                String ck = CookieManager.getInstance().getCookie(url);
                if (ck != null) r.addRequestHeader("Cookie", ck);
                if (ua != null) r.addRequestHeader("User-Agent", ua);
                r.setTitle(name);
                r.setDescription("NOVIFILM");
                r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
                ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(r);
                Toast.makeText(this, "بدأ التنزيل: " + name, Toast.LENGTH_LONG).show();
            } catch (Exception e) {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception ignored) {
                    Toast.makeText(this, "تعذر التنزيل", Toast.LENGTH_LONG).show();
                }
            }
        });
        getWindow().getDecorView().setBackgroundColor(0xFF061A3A);
        FrameLayout root = new FrameLayout(this);
        root.addView(webView, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        buildSplash(root);
        setContentView(root);

        new Thread(() -> {
            try {
                if (!Python.isStarted()) {
                    Python.start(new AndroidPlatform(getApplicationContext()));
                }
                PyObject module = Python.getInstance().getModule("server");
                int port = module.callAttr("start_server").toInt();
                runOnUiThread(() -> webView.loadUrl("http://127.0.0.1:" + port + "/"));
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(
                    MainActivity.this,
                    "تعذر تشغيل خادم التطبيق: " + e.getMessage(),
                    Toast.LENGTH_LONG
                ).show());
            }
        }, "VODU-Python-Startup").start();
    }

    /** Animated launch screen: the N logo pulses with a blue glow until the app is ready. */
    private void buildSplash(FrameLayout root) {
        splashStart = System.currentTimeMillis();
        splash = new FrameLayout(this);
        splash.setBackgroundColor(0xFF061A3A);
        float d = getResources().getDisplayMetrics().density;
        int size = (int) (150 * d);

        View glow = new View(this);
        GradientDrawable g = new GradientDrawable();
        g.setGradientType(GradientDrawable.RADIAL_GRADIENT);
        g.setGradientRadius(size * 1.1f);
        g.setColors(new int[]{0xAA3DB8FF, 0x003DB8FF});
        glow.setBackground(g);
        splash.addView(glow, new FrameLayout.LayoutParams((int) (size * 2.2f), (int) (size * 2.2f), Gravity.CENTER));

        final ImageView iv = new ImageView(this);
        try {
            Bitmap bmp = BitmapFactory.decodeStream(getAssets().open("app_icon.png"));
            iv.setImageBitmap(bmp);
        } catch (Exception e) {
            iv.setImageResource(getResources().getIdentifier("ic_launcher", "mipmap", getPackageName()));
        }
        iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
        iv.setClipToOutline(true);
        iv.setOutlineProvider(new ViewOutlineProvider() {
            @Override
            public void getOutline(View v, Outline o) {
                o.setRoundRect(0, 0, v.getWidth(), v.getHeight(), v.getWidth() * 0.22f);
            }
        });
        splash.addView(iv, new FrameLayout.LayoutParams(size, size, Gravity.CENTER));

        AnimatorSet pulse = new AnimatorSet();
        ObjectAnimator sx = ObjectAnimator.ofFloat(iv, "scaleX", 0.88f, 1.06f);
        ObjectAnimator sy = ObjectAnimator.ofFloat(iv, "scaleY", 0.88f, 1.06f);
        ObjectAnimator ga = ObjectAnimator.ofFloat(glow, "alpha", 0.35f, 1f);
        ObjectAnimator gx = ObjectAnimator.ofFloat(glow, "scaleX", 0.8f, 1.15f);
        ObjectAnimator gy = ObjectAnimator.ofFloat(glow, "scaleY", 0.8f, 1.15f);
        for (ObjectAnimator a : new ObjectAnimator[]{sx, sy, ga, gx, gy}) {
            a.setRepeatCount(ValueAnimator.INFINITE);
            a.setRepeatMode(ValueAnimator.REVERSE);
        }
        pulse.setDuration(900);
        pulse.playTogether(sx, sy, ga, gx, gy);
        pulse.start();
        ObjectAnimator spin = ObjectAnimator.ofFloat(iv, "rotationY", -14f, 14f);
        spin.setDuration(1800);
        spin.setRepeatCount(ValueAnimator.INFINITE);
        spin.setRepeatMode(ValueAnimator.REVERSE);
        spin.start();

        root.addView(splash, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        splash.postDelayed(() -> hideSplash(0), 15000); // safety net
    }

    /** Android 13+ hides all notifications until the user allows them; Android <=9 needs storage permission for Downloads. */
    private void askNotificationPermission() {
        try {
            java.util.List<String> need = new java.util.ArrayList<>();
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                need.add(Manifest.permission.POST_NOTIFICATIONS);
            if (Build.VERSION.SDK_INT <= 28 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED)
                need.add(Manifest.permission.WRITE_EXTERNAL_STORAGE);
            if (!need.isEmpty()) requestPermissions(need.toArray(new String[0]), 77);
        } catch (Exception ignored) {}
    }

    private void scheduleFeed() {
        try {
            PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(FeedWorker.class, 15, TimeUnit.MINUTES)
                    .setConstraints(new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                    .build();
            WorkManager.getInstance(getApplicationContext())
                    .enqueueUniquePeriodicWork("newfilms", ExistingPeriodicWorkPolicy.KEEP, req);
        } catch (Exception ignored) {}
    }

    private void hideSplash(long minVisibleMs) {
        if (splash == null || splashGone) return;
        long wait = Math.max(0, minVisibleMs - (System.currentTimeMillis() - splashStart));
        splashGone = true;
        splash.postDelayed(() -> splash.animate().alpha(0f).setDuration(450)
                .withEndAction(() -> splash.setVisibility(View.GONE)).start(), wait);
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.evaluateJavascript("window.saveNow&&window.saveNow()", null);
        }
        try { if (tts != null) tts.stop(); } catch (Exception ignored) {}
        super.onPause();
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript("(window.handleBack?window.handleBack():false)", value -> {
            if (!"true".equals(value)) {
                MainActivity.super.onBackPressed();
            }
        });
    }

    @Override
    protected void onDestroy() {
        try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Exception ignored) {}
        super.onDestroy();
    }
}
