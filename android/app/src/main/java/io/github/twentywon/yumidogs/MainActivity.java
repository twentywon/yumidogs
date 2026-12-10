package io.github.twentywon.yumidogs;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * The whole app is one full-screen web view showing the game page that is packed into the APK.
 *
 * The page is served from the app's own files under a private https address, so it gets an ordinary
 * web origin: its saved game (localStorage) stays with the app, and it can fetch its models and
 * pictures the way it does on the web. The few things the page asks other hosts for (the 3D library
 * and the display font) are handed over from the app's files as well, so nothing needs the network.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final String THREE = "/npm/three@0.147.0/";
    private static final int NIGHT = 0xff1d2826;

    private WebView web;
    private FrameLayout root;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        root = new FrameLayout(this);
        root.setBackgroundColor(NIGHT);
        web = new WebView(this);
        web.setBackgroundColor(NIGHT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);

        web.setWebViewClient(new Pages());
        keyboardRoom();
        if (saved == null || web.restoreState(saved) == null) web.loadUrl(HOME);
    }

    /** Serves the packed files, and opens any other link in the phone's browser. */
    private final class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            String file = packed(request.getUrl());
            if (file == null) return null;
            Map<String, String> head = new HashMap<>();
            head.put("Access-Control-Allow-Origin", "*");
            head.put("Cache-Control", "no-cache");
            try {
                return new WebResourceResponse(mime(file), text(file) ? "utf-8" : null, 200, "OK", head,
                        getAssets().open(file));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", head,
                        new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (HOST.equals(u.getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, u));
            } catch (Exception e) {
                // no app can open it: stay in the game
            }
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            // the system took the page's process (usually for memory): start the screen again instead of closing the app
            recreate();
            return true;
        }
    }

    /** The packed file a request stands for, or null when the request should go to the network. */
    private static String packed(Uri u) {
        String host = u.getHost(), path = u.getPath();
        if (host == null || path == null || path.contains("..")) return null;
        if (HOST.equals(host)) return "www" + (path.equals("/") ? "/index.html" : path);
        if ("cdn.jsdelivr.net".equals(host) && path.startsWith(THREE))
            return "www/vendor/three/" + path.substring(path.lastIndexOf('/') + 1);
        if ("fonts.googleapis.com".equals(host)) return "www/vendor/fonts/fonts.css";
        return null;
    }

    private static boolean text(String file) {
        String m = mime(file);
        return m.startsWith("text/") || m.equals("application/javascript") || m.equals("application/json");
    }

    private static String mime(String file) {
        String x = file.substring(file.lastIndexOf('.') + 1).toLowerCase();
        switch (x) {
            case "html": return "text/html";
            case "js": return "application/javascript";
            case "css": return "text/css";
            case "txt": return "text/plain";
            case "json": return "application/json";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "svg": return "image/svg+xml";
            case "woff2": return "font/woff2";
            case "wasm": return "application/wasm";
            default: return "application/octet-stream";
        }
    }

    /** Full screen hides the bars, and then the system no longer makes room for the keyboard: do it here. */
    private void keyboardRoom() {
        root.getViewTreeObserver().addOnGlobalLayoutListener(() -> {
            Rect seen = new Rect();
            root.getWindowVisibleDisplayFrame(seen);
            int[] at = new int[2];
            root.getLocationOnScreen(at);
            int covered = at[1] + root.getHeight() - seen.bottom;
            if (covered < root.getHeight() / 6) covered = 0;
            FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) web.getLayoutParams();
            if (p.bottomMargin != covered) {
                p.bottomMargin = covered;
                web.setLayoutParams(p);
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void fullScreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            android.view.WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(android.view.WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) fullScreen();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        fullScreen();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    /** Back leaves the game running in the background rather than ending it. */
    @Override
    public void onBackPressed() {
        moveTaskToBack(true);
    }

    @Override
    protected void onDestroy() {
        root.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
