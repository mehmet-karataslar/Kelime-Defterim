package com.kelimedefterim.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.view.WindowManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@CapacitorPlugin(name = "PodcastMedia")
public class PodcastMediaPlugin extends Plugin {

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Map<String, Runnable> pendingSleeps = new ConcurrentHashMap<>();

    @Override
    public void load() {
        PodcastForegroundService.setActionListener(action -> {
            JSObject data = new JSObject();
            data.put("action", action);
            notifyListeners("mediaAction", data);
        });
    }

    @Override
    protected void handleOnDestroy() {
        PodcastForegroundService.setActionListener(null);
        for (Runnable r : pendingSleeps.values()) {
            mainHandler.removeCallbacks(r);
        }
        pendingSleeps.clear();
        super.handleOnDestroy();
    }

    @PluginMethod
    public void startOrUpdate(PluginCall call) {
        String title = call.getString("title", "Kelime Defterim");
        String subtitle = call.getString("subtitle", "Favori Podcast");
        boolean playing = Boolean.TRUE.equals(call.getBoolean("playing", true));
        boolean canPrev = Boolean.TRUE.equals(call.getBoolean("canPrev", true));
        boolean canNext = Boolean.TRUE.equals(call.getBoolean("canNext", true));

        try {
            Context ctx = getContext();
            Intent intent = new Intent(ctx, PodcastForegroundService.class);
            intent.setAction(PodcastForegroundService.ACTION_START_OR_UPDATE);
            intent.putExtra(PodcastForegroundService.EXTRA_TITLE, title);
            intent.putExtra(PodcastForegroundService.EXTRA_SUBTITLE, subtitle);
            intent.putExtra(PodcastForegroundService.EXTRA_PLAYING, playing);
            intent.putExtra(PodcastForegroundService.EXTRA_CAN_PREV, canPrev);
            intent.putExtra(PodcastForegroundService.EXTRA_CAN_NEXT, canNext);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ctx.startForegroundService(intent);
            } else {
                ctx.startService(intent);
            }
            call.resolve();
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("warning", e.getMessage());
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        try {
            Context ctx = getContext();
            Intent intent = new Intent(ctx, PodcastForegroundService.class);
            ctx.stopService(intent);
        } catch (Exception ignored) {
        }
        call.resolve();
    }

    @PluginMethod
    public void setKeepScreenOn(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        final Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                if (on) {
                    activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            } catch (Exception ignored) {
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void sleep(PluginCall call) {
        long ms = Math.max(0, call.getInt("ms", 0));
        final String id = call.getString("id", String.valueOf(System.nanoTime()));
        if (ms == 0) {
            JSObject ret = new JSObject();
            ret.put("cancelled", false);
            call.resolve(ret);
            return;
        }
        final Runnable task = () -> {
            pendingSleeps.remove(id);
            JSObject ret = new JSObject();
            ret.put("cancelled", false);
            call.resolve(ret);
        };
        pendingSleeps.put(id, task);
        mainHandler.postDelayed(task, ms);
    }

    @PluginMethod
    public void cancelSleep(PluginCall call) {
        String id = call.getString("id");
        if (id != null) {
            Runnable r = pendingSleeps.remove(id);
            if (r != null) mainHandler.removeCallbacks(r);
        } else {
            for (Runnable r : pendingSleeps.values()) {
                mainHandler.removeCallbacks(r);
            }
            pendingSleeps.clear();
        }
        call.resolve();
    }
}
