package com.forma.tracker;

import android.graphics.Color;
import android.os.Build;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* Колір верхньої (годинник, батарея) і нижньої (кнопки) смуг Android під тему «Форми». */
@CapacitorPlugin(name = "SystemBars")
public class SystemBarsPlugin extends Plugin {

    @PluginMethod
    public void set(final PluginCall call) {
        final String top = call.getString("top", "#000000");
        final String bottom = call.getString("bottom", top);
        final Boolean lightValue = call.getBoolean("light", false);
        final boolean light = lightValue != null && lightValue;
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    Window window = getActivity().getWindow();
                    /* Темні значки на світлому тлі є лише з Android 6 (угорі) і Android 8 (унизу).
                       На старіших телефонах для світлих тем смуга лишається чорною, щоб значки було видно. */
                    boolean darkIconsTop = Build.VERSION.SDK_INT >= 23;
                    boolean darkIconsBottom = Build.VERSION.SDK_INT >= 26;
                    window.setStatusBarColor(!light || darkIconsTop ? Color.parseColor(top) : Color.BLACK);
                    window.setNavigationBarColor(!light || darkIconsBottom ? Color.parseColor(bottom) : Color.BLACK);
                    WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
                    controller.setAppearanceLightStatusBars(light && darkIconsTop);
                    controller.setAppearanceLightNavigationBars(light && darkIconsBottom);
                    call.resolve();
                } catch (Exception e) {
                    call.reject("Не вдалося змінити колір смуг: " + e.getMessage());
                }
            }
        });
    }
}
