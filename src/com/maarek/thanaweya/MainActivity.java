package com.maarek.thanaweya;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import com.startapp.sdk.adsbase.StartAppAd;
import com.startapp.sdk.adsbase.StartAppSDK;
import com.startapp.sdk.adsbase.adlisteners.AdDisplayListener;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.JavascriptInterface;
import android.content.Intent;
import android.net.Uri;
import android.content.pm.PackageInfo;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView web;
    private StartAppAd interstitial;
    private boolean adsReady = false;
    private static final String STARTIO_APP_ID = "211339938";
    private static final boolean TEST_ADS = false;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 21) {
            w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            w.setStatusBarColor(Color.parseColor("#16237f"));
            w.setNavigationBarColor(Color.parseColor("#070a22"));
        }
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0a0e2a"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        setContentView(web);
        int vc = 0;
        try {
            PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            vc = pi.versionCode;
        } catch (Exception e) { }
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.loadUrl("file:///android_asset/index.html?vc=" + vc);
        try {
            if (android.os.Build.VERSION.SDK_INT >= 23) {
                StartAppSDK.setTestAdsEnabled(TEST_ADS);
                StartAppSDK.init(this, STARTIO_APP_ID, false);
                adsReady = true;
                loadInterstitial();
            }
        } catch (Throwable t) { adsReady = false; }
    }

    private void loadInterstitial() {
        if (!adsReady) return;
        try {
            interstitial = new StartAppAd(this);
            interstitial.loadAd(StartAppAd.AdMode.AUTOMATIC);
        } catch (Throwable t) { interstitial = null; }
    }

    class Bridge {
        @JavascriptInterface
        public void showInterstitial() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (interstitial == null || !interstitial.isReady()) { loadInterstitial(); return; }
                        interstitial.showAd(new AdDisplayListener() {
                            @Override public void adHidden(com.startapp.sdk.adsbase.Ad ad) { loadInterstitial(); }
                            @Override public void adDisplayed(com.startapp.sdk.adsbase.Ad ad) { }
                            @Override public void adClicked(com.startapp.sdk.adsbase.Ad ad) { }
                            @Override public void adNotDisplayed(com.startapp.sdk.adsbase.Ad ad) { loadInterstitial(); }
                        });
                    } catch (Throwable t) { }
                }
            });
        }

        @JavascriptInterface
        public void open(String u) {
            try {
                if (u == null || !u.startsWith("https://")) return;
                Uri uri = Uri.parse(u);
                String h = uri.getHost();
                if (h == null || !(h.equals("github.com") || h.endsWith(".github.com") || h.endsWith(".githubusercontent.com"))) return;
                Intent it = new Intent(Intent.ACTION_VIEW, uri);
                it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(it);
            } catch (Exception e) { }
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){return window.onBack?window.onBack():false})()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (!"true".equals(v)) finish();
            }
        });
    }

    @Override
    protected void onPause() { web.evaluateJavascript("window.__bg&&window.__bg(true)", null); super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.__bg&&window.__bg(false)", null); }
}
