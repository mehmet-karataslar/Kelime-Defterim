package com.kelimedefterim.app;

import android.content.Intent;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.List;

@CapacitorPlugin(name = "ShareInbox")
public class ShareInboxPlugin extends Plugin {

    private static final List<String> pendingTexts = new ArrayList<>();
    private static volatile ShareInboxPlugin activeInstance;

    public static void enqueueIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        String type = intent.getType();
        if (!Intent.ACTION_SEND.equals(action) || type == null || !type.startsWith("text/")) {
            return;
        }
        String shared = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (shared == null) return;
        String clean = shared.trim();
        if (clean.isEmpty()) return;

        // Avoid re-handling same intent
        intent.removeExtra(Intent.EXTRA_TEXT);

        ShareInboxPlugin inst = activeInstance;
        if (inst != null) {
            JSObject data = new JSObject();
            data.put("text", clean);
            inst.notifyListeners("sharedText", data, true);
        } else {
            synchronized (pendingTexts) {
                pendingTexts.add(clean);
            }
        }
    }

    @Override
    public void load() {
        activeInstance = this;
    }

    @Override
    protected void handleOnDestroy() {
        if (activeInstance == this) {
            activeInstance = null;
        }
        super.handleOnDestroy();
    }

    @PluginMethod
    public void consumePending(PluginCall call) {
        JSArray arr = new JSArray();
        synchronized (pendingTexts) {
            for (String s : pendingTexts) {
                arr.put(s);
            }
            pendingTexts.clear();
        }
        JSObject ret = new JSObject();
        ret.put("items", arr);
        call.resolve(ret);
    }
}
