package io.github.andoryu07.hevylift;

import android.Manifest;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Bridge for the web app: start / stop the background rest timer. */
@CapacitorPlugin(
    name = "RestTimer",
    permissions = { @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS }) }
)
public class RestTimerPlugin extends Plugin {

    @Override
    public void load() {
        RestTimer.appVisible = true;
        RestTimer.ensureChannels(getContext());
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        RestTimer.appVisible = true;
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        RestTimer.appVisible = false;
    }

    @PluginMethod
    public void start(PluginCall call) {
        Double endsAt = call.getDouble("endsAt");
        if (endsAt == null) {
            call.reject("endsAt is required");
            return;
        }
        RestTimer.start(getContext(), endsAt.longValue(), call.getString("title", "Resting"), call.getString("text", ""));
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        RestTimer.stop(getContext());
        call.resolve();
    }

    @PluginMethod
    public void test(PluginCall call) {
        RestTimer.appVisible = false;
        RestTimer.start(getContext(), System.currentTimeMillis() + 5000, "Test alert", "Lock your phone: it should vibrate in 5 seconds");
        call.resolve();
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject r = new JSObject();
            r.put("granted", true);
            call.resolve(r);
            return;
        }
        requestPermissionForAlias("notifications", call, "permissionResult");
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", getPermissionState("notifications") == PermissionState.GRANTED);
        call.resolve(r);
    }
}
