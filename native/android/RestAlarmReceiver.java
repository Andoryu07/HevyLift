package io.github.andoryu07.hevylift;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Fires when the rest period ends, even if the app is closed or the screen is off. */
public class RestAlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        RestTimer.finish(context);
    }
}
