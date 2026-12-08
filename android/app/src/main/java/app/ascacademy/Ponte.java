package app.ascacademy;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import android.view.WindowManager;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import java.util.Locale;

/** O que a pagina pode pedir ao app: so a versao e a busca de atualizacao. */
public class Ponte {
    private final Activity app;
    private final Updater updater;

    Ponte(Activity app, Updater updater) {
        this.app = app;
        this.updater = updater;
        tts = new TextToSpeech(app, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) {
                if (status != TextToSpeech.SUCCESS) return;
                tts.setLanguage(new Locale("pt", "BR"));
                escolherVoz();
                pronto = true;
                if (pendente != null) { falarAgora(pendente); pendente = null; }
            }
        });
    }

    private TextToSpeech tts;
    private boolean pronto;
    private String pendente;

    /** Fixa sempre a mesma voz pt-BR (preferindo as que funcionam sem internet) e a lembra entre aberturas do app. */
    private void escolherVoz() {
        try {
            Set<Voice> todas = tts.getVoices();
            if (todas == null) return;
            List<Voice> ok = new ArrayList<Voice>();
            for (Voice v : todas) {
                Locale l = v.getLocale();
                if (l == null || !"pt".equals(l.getLanguage()) || !"BR".equals(l.getCountry())) continue;
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                ok.add(v);
            }
            if (ok.isEmpty()) return;
            SharedPreferences sp = app.getSharedPreferences("voz", Context.MODE_PRIVATE);
            String salva = sp.getString("nome", null);
            Voice escolhida = null;
            for (Voice v : ok) if (v.getName().equals(salva)) escolhida = v;
            if (escolhida == null) {
                Collections.sort(ok, new Comparator<Voice>() {
                    @Override public int compare(Voice a, Voice b) {
                        boolean ra = a.isNetworkConnectionRequired(), rb = b.isNetworkConnectionRequired();
                        if (ra != rb) return ra ? 1 : -1;
                        return a.getName().compareTo(b.getName());
                    }
                });
                escolhida = ok.get(0);
                sp.edit().putString("nome", escolhida.getName()).apply();
            }
            tts.setVoice(escolhida);
        } catch (Exception e) { /* mantem a voz padrao do aparelho */ }
    }

    private void falarAgora(String texto) { tts.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "aula"); }

    void encerrar() { if (tts != null) tts.shutdown(); }

    /** Le em voz alta as instrucoes da aula (o WebView nao fala sozinho). */
    @JavascriptInterface
    public void falar(final String texto) {
        app.runOnUiThread(new Runnable() {
            @Override public void run() { if (pronto) falarAgora(texto); else pendente = texto; }
        });
    }

    @JavascriptInterface
    public void pararFala() {
        app.runOnUiThread(new Runnable() {
            @Override public void run() { pendente = null; if (pronto) tts.stop(); }
        });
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
