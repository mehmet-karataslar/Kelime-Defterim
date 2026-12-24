package com.kelimedefterim.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridgePlugin.class);
        registerPlugin(UpdaterPlugin.class);
        registerPlugin(PodcastMediaPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

