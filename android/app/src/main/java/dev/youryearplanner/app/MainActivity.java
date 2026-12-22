package dev.youryearplanner.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import dev.youryearplanner.app.widgets.WidgetBridgePlugin;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(HealthConnectPlugin.class);
        registerPlugin(WidgetBridgePlugin.class);
        super.onCreate(savedInstanceState);
        handleWidgetRoute(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleWidgetRoute(intent);
    }

    private void handleWidgetRoute(Intent intent) {
        if (intent == null) return;
        String route = intent.getStringExtra("route");
        if (route != null && !route.isEmpty() && getBridge() != null && getBridge().getWebView() != null) {
            final String safeRoute = route.replace("'", "");
            getBridge().getWebView().post(() ->
                getBridge().getWebView().evaluateJavascript("location.hash='" + safeRoute + "';", null)
            );
        }
    }
}
