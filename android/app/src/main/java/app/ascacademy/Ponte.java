package app.ascacademy;

import android.app.Activity;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

/** O que a pagina pode pedir ao app: so a versao e a busca de atualizacao. */
public class Ponte {
    private final Activity app;
    private final Updater updater;

    Ponte(Activity app, Updater updater) {
        this.app = app;
        this.updater = updater;
    }

    @JavascriptInterface
    public String versao() { return BuildConfig.VERSION_NAME; }

    /** Mantem a tela acesa enquanto o cronometro da aula roda (o WebView nao tem a API de wake lock do navegador). */
    @JavascriptInterface
    public void manterTela(final boolean ligada) {
        app.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (ligada) app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else app.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    @JavascriptInterface
    public void procurarAtualizacao() {
        app.runOnUiThread(new Runnable() { @Override public void run() { updater.verificarManual(); } });
    }
}
