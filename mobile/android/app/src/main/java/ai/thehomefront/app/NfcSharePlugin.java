package ai.thehomefront.app;

import android.nfc.NfcAdapter;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NfcShare")
public class NfcSharePlugin extends Plugin {
    @PluginMethod
    public void status(PluginCall call) {
        NfcAdapter adapter = NfcAdapter.getDefaultAdapter(getContext());
        JSObject result = new JSObject();
        result.put("enabled", adapter != null && adapter.isEnabled());
        call.resolve(result);
    }

    @PluginMethod
    public void setUrl(PluginCall call) {
        ShareNdefPayload.setUrl(call.getString("url", ""));
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) {
        ShareNdefPayload.setUrl("");
        call.resolve();
    }
}
