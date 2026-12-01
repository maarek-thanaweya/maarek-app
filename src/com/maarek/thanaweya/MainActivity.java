package com.maarek.thanaweya;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.JavascriptInterface;
import android.content.Intent;
import android.net.Uri;
import android.content.pm.PackageInfo;
import android.webkit.WebViewClient;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;

public class MainActivity extends Activity {
    private WebView web;
    private InterstitialAd interstitial;
    private static final String INTERSTITIAL_ID = "ca-app-pub-1536473711542595/6793404283";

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
        MobileAds.initialize(this, null);
        loadInterstitial();
    }

    private void loadInterstitial() {
        InterstitialAd.load(this, INTERSTITIAL_ID, new AdRequest.Builder().build(),
            new InterstitialAdLoadCallback() {
                @Override
                public void onAdLoaded(InterstitialAd ad) { interstitial = ad; }
                @Override
                public void onAdFailedToLoad(LoadAdError e) { interstitial = null; }
            });
    }

    class Bridge {
        @JavascriptInterface
        public void showInterstitial() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (interstitial == null) { loadInterstitial(); return; }
                    interstitial.setFullScreenContentCallback(new FullScreenContentCallback() {
                        @Override
                        public void onAdDismissedFullScreenContent() { interstitial = null; loadInterstitial(); }
                        @Override
                        public void onAdFailedToShowFullScreenContent(AdError e) { interstitial = null; loadInterstitial(); }
                    });
                    interstitial.show(MainActivity.this);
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
