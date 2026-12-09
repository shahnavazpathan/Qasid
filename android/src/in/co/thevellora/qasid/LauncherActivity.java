package in.co.thevellora.qasid;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;

import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

/**
 * Opens Qasid full screen in the phone's browser as a Trusted Web Activity (TWA).
 *
 * The site runs in Chrome itself, not in a WebView, so Google sign-in works, the signed-in cookie is
 * kept like in the browser, and push alerts and the service worker work as on the website.
 * Chrome hides its address bar once it has checked https://qasid.thevellora.co.in/.well-known/assetlinks.json,
 * which names this app's package and signing key.
 */
public class LauncherActivity extends Activity {
    private static final String HOST = "qasid.thevellora.co.in";
    private static final Uri HOME = Uri.parse("https://" + HOST + "/#/home");
    private static final int NAVY = Color.parseColor("#0F1638");

    private CustomTabsServiceConnection connection;
    private boolean launched;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        final Uri url = startUrl(getIntent());

        // The default browser if it can show a TWA, otherwise any installed one that can
        String browser = CustomTabsClient.getPackageName(this, null);
        if (browser == null) { openInBrowser(url); return; }

        connection = new CustomTabsServiceConnection() {
            @Override
            public void onCustomTabsServiceConnected(ComponentName name, CustomTabsClient client) {
                if (launched) return;
                launched = true;
                client.warmup(0);
                CustomTabsSession session = client.newSession(null);
                if (session == null) { openInBrowser(url); return; }
                CustomTabColorSchemeParams colors = new CustomTabColorSchemeParams.Builder()
                        .setToolbarColor(NAVY)
                        .setNavigationBarColor(NAVY)
                        .build();
                try {
                    new TrustedWebActivityIntentBuilder(url)
                            .setDefaultColorSchemeParams(colors)
                            .build(session)
                            .launchTrustedWebActivity(LauncherActivity.this);
                    finish();
                    overridePendingTransition(0, 0);
                } catch (RuntimeException e) {
                    openInBrowser(url);
                }
            }

            @Override
            public void onServiceDisconnected(ComponentName name) { }
        };
        if (!CustomTabsClient.bindCustomTabsService(this, browser, connection)) {
            connection = null;
            openInBrowser(url);
        }
    }

    // A Qasid link opened from another app (WhatsApp, Google...) opens that page; everything else opens home
    private static Uri startUrl(Intent intent) {
        Uri data = intent != null ? intent.getData() : null;
        if (data != null && "https".equals(data.getScheme()) && HOST.equalsIgnoreCase(data.getHost())) return data;
        return HOME;
    }

    // No browser that can show a TWA: open the site as a normal browser tab
    private void openInBrowser(Uri url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (RuntimeException ignored) {
        }
        finish();
    }

    @Override
    protected void onDestroy() {
        if (connection != null) {
            try { unbindService(connection); } catch (RuntimeException ignored) { }
            connection = null;
        }
        super.onDestroy();
    }
}
