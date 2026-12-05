package app.ascacademy;

import android.app.Activity;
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

    @JavascriptInterface
    public void procurarAtualizacao() {
        app.runOnUiThread(new Runnable() { @Override public void run() { updater.verificarManual(); } });
    }
}
