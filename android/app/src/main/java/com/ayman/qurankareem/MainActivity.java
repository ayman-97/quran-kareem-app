package com.ayman.qurankareem;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PowerPlugin.class);
        super.onCreate(savedInstanceState);
    }

    // عند خروج التطبيق من الشاشة: تطبيق لون الأيقونة المختار إن تغيّر
    @Override
    public void onStop() {
        super.onStop();
        PowerPlugin.applyIcon(getApplicationContext());
    }
}
