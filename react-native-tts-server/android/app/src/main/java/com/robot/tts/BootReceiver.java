package com.robot.tts;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

/**
 * BootReceiver - Auto-start TTS server on device boot
 *
 * This receiver listens for BOOT_COMPLETED broadcast and starts
 * the main application and foreground service
 */
public class BootReceiver extends BroadcastReceiver {

    private static final String TAG = "BootReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) {
            return;
        }

        String action = intent.getAction();
        Log.i(TAG, "Received broadcast: " + action);

        if (action.equals(Intent.ACTION_BOOT_COMPLETED) ||
            action.equals("android.intent.action.QUICKBOOT_POWERON")) {

            Log.i(TAG, "Boot completed, starting TTS Server");

            try {
                // Start the main application
                Intent appIntent = new Intent(context, MainActivity.class);
                appIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(appIntent);

                // Start the foreground service
                Intent serviceIntent = new Intent(context, TtsForegroundService.class);
                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                    context.startForegroundService(serviceIntent);
                } else {
                    context.startService(serviceIntent);
                }

                Log.i(TAG, "TTS Server started successfully on boot");

            } catch (Exception e) {
                Log.e(TAG, "Failed to start TTS Server on boot: " + e.getMessage());
            }
        }
    }
}
