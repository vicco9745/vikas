package com.vikko.calc;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.*;

public class Main extends Activity {
  WebView w;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    setContentView(w);
    getWindow().setStatusBarColor(0xFFFFFFFF);
    getWindow().setNavigationBarColor(0xFFFFFFFF);
    getWindow().getDecorView().setSystemUiVisibility(0x2010);
    w.getSettings().setJavaScriptEnabled(true);
    w.getSettings().setDomStorageEnabled(true);
    w.getSettings().setAllowFileAccess(true);
    w.addJavascriptInterface(this, "AndroidApp");
    w.loadUrl("https://vicco9745.github.io/vikas/");
  }

  static String type(String name) { return name.endsWith(".pdf") ? "application/pdf" : "image/png"; }

  void toast(final String t) {
    runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show());
  }

  @JavascriptInterface public void save(String name, String data) {
    if (Build.VERSION.SDK_INT < 29) { share(name, data); return; }
    try {
      ContentValues v = new ContentValues();
      v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
      v.put(MediaStore.MediaColumns.MIME_TYPE, type(name));
      Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
      try (OutputStream o = getContentResolver().openOutputStream(u)) {
        o.write(Base64.decode(data, Base64.DEFAULT));
      }
      toast("Download folder mein save ho gaya");
    } catch (Exception e) { toast("Save nahi hua: " + e.getMessage()); }
  }

  @JavascriptInterface public void share(String name, String data) {
    try {
      File f = new File(getCacheDir(), name);
      try (OutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(data, Base64.DEFAULT)); }
      Uri u = FileProvider.getUriForFile(this, "com.vikko.calc.files", f);
      Intent i = new Intent(Intent.ACTION_SEND);
      i.setType(type(name));
      i.putExtra(Intent.EXTRA_STREAM, u);
      i.setClipData(ClipData.newRawUri("", u));
      i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
      startActivity(Intent.createChooser(i, "Share"));
    } catch (Exception e) { toast("Share nahi hua: " + e.getMessage()); }
  }

  @Override public void onBackPressed() {
    w.evaluateJavascript("(function(){var o=document.getElementById('historyOverlay');"
      + "if(o.classList.contains('show')){o.classList.remove('show');return 1}return 0})()",
      r -> { if (!"1".equals(r)) finish(); });
  }
}
