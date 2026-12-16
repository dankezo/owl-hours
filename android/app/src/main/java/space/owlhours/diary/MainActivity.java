package space.owlhours.diary;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.util.HashMap;
import java.util.Map;

public final class MainActivity extends ComponentActivity {
    private static final String LOCAL = WebViewAssetLoader.DEFAULT_DOMAIN;
    private static final String HOME = "https://" + LOCAL + "/assets/index.html";
    private WebView diary;
    private FrameLayout frame;
    private AlertDialog notice;

    @Override protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        if (Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(false);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        frame = new FrameLayout(this);
        frame.setBackgroundColor(getColor(R.color.paper));
        ViewCompat.setOnApplyWindowInsetsListener(frame, (view, insets) -> {
            Insets pad = insets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            view.setPadding(pad.left, pad.top, pad.right, pad.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        setContentView(frame);
        ViewCompat.requestApplyInsets(frame);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                if (diary != null && diary.canGoBack()) diary.goBack();
                else finish();
            }
        });

        SharedPreferences prefs = getSharedPreferences("intro", MODE_PRIVATE);
        String seen = "shown-v1-" + BuildConfig.API_HOST;
        if (prefs.getBoolean(seen, false)) {
            launchDiary();
            return;
        }
        String body = getString(R.string.notice);
        if (!BuildConfig.API_HOST.isEmpty()) body += "\n\n" + getString(R.string.online_notice);
        notice = new AlertDialog.Builder(this)
                .setTitle(R.string.notice_title)
                .setMessage(body)
                .setPositiveButton(R.string.start, (dialog, which) -> {
                    prefs.edit().putBoolean(seen, true).apply();
                    launchDiary();
                })
                .setNegativeButton(R.string.exit, (dialog, which) -> finish())
                .setOnCancelListener(dialog -> finish()).show();
    }

    private static boolean https(Uri u) {
        return "https".equalsIgnoreCase(u.getScheme()) && u.getUserInfo() == null
                && u.getHost() != null && !u.getHost().isEmpty()
                && (u.getPort() == -1 || u.getPort() == 443);
    }

    private static WebResourceResponse refused() {
        return new WebResourceResponse("text/plain", "UTF-8", 403, "Blocked",
                null, new ByteArrayInputStream(new byte[0]));
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void launchDiary() {
        if (diary != null || isFinishing()) return;
        WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        diary = new WebView(this);
        diary.setBackgroundColor(getColor(R.color.paper));
        frame.addView(diary, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        CookieManager.getInstance().setAcceptThirdPartyCookies(diary, false);
        WebSettings settings = diary.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSafeBrowsingEnabled(true);
        settings.setGeolocationEnabled(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        // No addJavascriptInterface, external page rendering, location or file chooser.
        diary.setWebChromeClient(new WebChromeClient());
        diary.setDownloadListener((url, ua, disposition, type, length) ->
                Toast.makeText(this, R.string.export_help, Toast.LENGTH_LONG).show());
        diary.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!r.isForMainFrame() || !https(u)) return true;
                if (LOCAL.equalsIgnoreCase(u.getHost())) {
                    return !"/assets/index.html".equals(u.getPath()) && !"/assets/privacy.html".equals(u.getPath());
                }
                if (r.hasGesture() && !r.isRedirect() && "GET".equalsIgnoreCase(r.getMethod())) {
                    Intent browser = new Intent(Intent.ACTION_VIEW, u);
                    browser.addCategory(Intent.CATEGORY_BROWSABLE);
                    try {
                        startActivity(browser);
                    } catch (ActivityNotFoundException | SecurityException ex) {
                        Toast.makeText(MainActivity.this, R.string.browser_missing,
                                Toast.LENGTH_LONG).show();
                    }
                }
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!https(u)) return refused();
                if (!LOCAL.equalsIgnoreCase(u.getHost())) {
                    if (!r.isForMainFrame() && !BuildConfig.API_HOST.isEmpty()
                            && BuildConfig.API_HOST.equalsIgnoreCase(u.getHost())) return null;
                    return refused();
                }
                if (!"GET".equals(r.getMethod())) return refused();
                if (r.isForMainFrame() && !"/assets/index.html".equals(u.getPath()) && !"/assets/privacy.html".equals(u.getPath())) return refused();
                WebResourceResponse response = assets.shouldInterceptRequest(u);
                if (response == null) return refused();
                if (r.isForMainFrame()) {
                    String connect = BuildConfig.API_HOST.isEmpty() ? "'self'" :
                            "'self' https://" + BuildConfig.API_HOST;
                    Map<String,String> headers = new HashMap<>();
                    headers.put("Cache-Control", "no-store");
                    headers.put("Referrer-Policy", "no-referrer");
                    headers.put("Content-Security-Policy",
                            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
                            + "img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; "
                            + "frame-src 'none'; base-uri 'none'; form-action 'none'; "
                            + "worker-src 'none'; connect-src " + connect);
                    response.setResponseHeaders(headers);
                }
                return response;
            }

            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail reason) {
                frame.removeView(view);
                if (diary == view) diary = null;
                view.destroy();
                Toast.makeText(MainActivity.this, R.string.page_failure, Toast.LENGTH_LONG).show();
                finish();
                return true;
            }
        });
        diary.loadUrl(HOME);
    }

    @Override protected void onPause() {
        if (diary != null) diary.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (diary != null) diary.onResume();
    }
    @Override protected void onDestroy() {
        if (notice != null) notice.dismiss();
        if (diary != null) {
            frame.removeView(diary);
            diary.stopLoading();
            diary.destroy();
            diary = null;
        }
        super.onDestroy();
    }
}
