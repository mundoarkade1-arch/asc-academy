package app.ascacademy;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.IOException;
import java.io.InputStream;

public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int PEDIDO_WEB = 1;      // microfone pedido pela pagina (afinador)
    private static final int PEDIDO_INICIO = 2;   // microfone pedido ao abrir o app pela primeira vez
    private WebView web;
    private Updater updater;
    private Ponte ponte;
    private PermissionRequest pedidoMic;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        FrameLayout raiz = new FrameLayout(this);
        web = new WebView(this);
        raiz.addView(web);
        setContentView(raiz);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);

        web.setWebViewClient(new WebViewClient() {
            // os arquivos do app sao servidos em https para o microfone funcionar
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String nome = u.getPath().substring(1);
                String tipo = nome.endsWith(".html") ? "text/html" : nome.endsWith(".js") ? "text/javascript" : nome.endsWith(".png") ? "image/png" : "application/json";
                try {
                    InputStream in = getAssets().open(nome);
                    return new WebResourceResponse(tipo, "UTF-8", in);
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest p) {
                boolean soAudio = p.getResources().length == 1
                        && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(p.getResources()[0])
                        && HOST.equals(p.getOrigin().getHost());
                if (!soAudio) { p.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    p.grant(p.getResources());
                } else {
                    pedidoMic = p;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PEDIDO_WEB);
                }
            }
        });

        updater = new Updater(this, raiz, web);
        ponte = new Ponte(this, updater);
        web.addJavascriptInterface(ponte, "AscApp");
        web.loadUrl("https://" + HOST + "/index.html");
        pedirMicrofoneNaPrimeiraVez();
    }

    /** Pede o microfone ao abrir o app, uma unica vez. Depois disso o botao do afinador volta a pedir se preciso. */
    private void pedirMicrofoneNaPrimeiraVez() {
        SharedPreferences prefs = getSharedPreferences("permissoes", Context.MODE_PRIVATE);
        if (prefs.getBoolean("pediu_microfone", false)) return;
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) return;
        prefs.edit().putBoolean("pediu_microfone", true).apply();
        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PEDIDO_INICIO);
    }

    @Override
    public void onRequestPermissionsResult(int codigo, String[] nomes, int[] r) {
        if (codigo != PEDIDO_WEB || pedidoMic == null) return;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) pedidoMic.grant(pedidoMic.getResources());
        else pedidoMic.deny();
        pedidoMic = null;
    }

    @Override protected void onResume() { super.onResume(); updater.verificar(); }

    @Override protected void onDestroy() { updater.encerrar(); ponte.encerrar(); super.onDestroy(); }

    private AlertDialog dialogoSair;

    /** Seta de voltar do celular: volta uma tela dentro do app; so no inicio pergunta se quer sair. */
    @Override
    public void onBackPressed() {
        if (updater.bloqueado()) return;
        web.evaluateJavascript("(window.ascBack?window.ascBack():'home')", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String r) {
                if ("\"ok\"".equals(r)) return;   // a pagina voltou uma tela
                if (dialogoSair != null && dialogoSair.isShowing()) return;
                dialogoSair = new AlertDialog.Builder(MainActivity.this)
                        .setMessage("Quer sair do app?")
                        .setPositiveButton("Sair", new android.content.DialogInterface.OnClickListener() {
                            @Override public void onClick(android.content.DialogInterface d, int w) { finish(); }
                        })
                        .setNegativeButton("Ficar", null)
                        .show();
            }
        });
    }
}
