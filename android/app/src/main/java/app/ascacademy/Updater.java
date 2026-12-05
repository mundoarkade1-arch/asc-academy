package app.ascacademy;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.*;
import android.content.pm.PackageInstaller;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.webkit.WebView;
import android.widget.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;

/** Compara a versao instalada com o ultimo release do GitHub e obriga a atualizar. */
class Updater {
    private static final String ACAO = "app.ascacademy.INSTALACAO";
    private final Activity app;
    private final FrameLayout raiz;
    private final WebView web;
    private final SharedPreferences memoria;
    private LinearLayout tela;
    private TextView aviso;
    private Button botao;
    private String link;
    private boolean ocupado;
    // id da sessao de instalacao em andamento; so resultados dessa sessao sao aceitos
    private volatile int sessaoAtual = -1;

    private final BroadcastReceiver resultado = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            // antes do Android 13 o receiver nao pode ser fechado para outros apps:
            // ignora qualquer aviso que nao seja da nossa sessao de instalacao
            if (sessaoAtual < 0 || i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1) != sessaoAtual) return;
            int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent confirmar = Build.VERSION.SDK_INT >= 33
                        ? i.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class)
                        : i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (confirmar != null) app.startActivity(confirmar);
                liberarBotao("Confirme a instalação na tela do Android.");
            } else if (status != PackageInstaller.STATUS_SUCCESS) {
                sessaoAtual = -1;
                liberarBotao("A instalação não terminou. Toque para tentar de novo.");
            }
        }
    };

    Updater(Activity app, FrameLayout raiz, WebView web) {
        this.app = app;
        this.raiz = raiz;
        this.web = web;
        memoria = app.getSharedPreferences("atualizacao", Context.MODE_PRIVATE);
        IntentFilter filtro = new IntentFilter(ACAO);
        if (Build.VERSION.SDK_INT >= 33) app.registerReceiver(resultado, filtro, Context.RECEIVER_NOT_EXPORTED);
        else app.registerReceiver(resultado, filtro);
    }

    void encerrar() { app.unregisterReceiver(resultado); }

    boolean bloqueado() { return tela != null; }

    void verificar() { verificar(false); }

    /** Chamado pelo botao "Procurar atualizacao" da tela de configuracoes: responde para a pagina. */
    void verificarManual() { verificar(true); }

    private void avisar(String resultado) {
        app.runOnUiThread(() -> web.evaluateJavascript("window.ascAtualizacao&&window.ascAtualizacao('" + resultado + "')", null));
    }

    private void verificar(boolean manual) {
        // atualizacao ja conhecida continua obrigatoria, mesmo sem internet
        if (memoria.getInt("versao", 0) > BuildConfig.VERSION_CODE) {
            link = memoria.getString("link", null);
            bloquear();
        }
        if (BuildConfig.REPO.isEmpty()) { if (manual) avisar("erro"); return; }
        new Thread(() -> {
            try {
                HttpURLConnection c = abrir("https://api.github.com/repos/" + BuildConfig.REPO + "/releases/latest");
                StringBuilder texto = new StringBuilder();
                try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"))) {
                    String linha;
                    while ((linha = r.readLine()) != null) texto.append(linha);
                }
                JSONObject release = new JSONObject(texto.toString());
                int nova = Integer.parseInt(release.getString("tag_name").replace("v", ""));
                if (nova <= BuildConfig.VERSION_CODE) { if (manual) avisar("atual"); return; }
                JSONArray arquivos = release.getJSONArray("assets");
                for (int i = 0; i < arquivos.length(); i++) {
                    JSONObject a = arquivos.getJSONObject(i);
                    if (!a.getString("name").endsWith(".apk")) continue;
                    String url = a.getString("browser_download_url");
                    if (!url.startsWith("https://")) continue;
                    memoria.edit().putInt("versao", nova).putString("link", url).apply();
                    app.runOnUiThread(() -> { link = url; bloquear(); });
                    return;
                }
                if (manual) avisar("erro");
            } catch (Exception ignored) {
                // sem internet ou sem release: o app abre normalmente
                if (manual) avisar("erro");
            }
        }).start();
    }

    private HttpURLConnection abrir(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "ASCAcademy");
        if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
        return c;
    }

    private void bloquear() {
        if (tela != null) return;
        web.onPause();
        web.setVisibility(View.INVISIBLE);
        tela = new LinearLayout(app);
        tela.setOrientation(LinearLayout.VERTICAL);
        tela.setGravity(Gravity.CENTER);
        tela.setPadding(64, 64, 64, 64);
        tela.setBackgroundColor(Color.parseColor("#080b14"));
        tela.setClickable(true);
        TextView titulo = new TextView(app);
        titulo.setText("Nova versão do ASC Academy");
        titulo.setTextSize(22);
        titulo.setTextColor(Color.WHITE);
        titulo.setGravity(Gravity.CENTER);
        aviso = new TextView(app);
        aviso.setText("Atualize para continuar usando o app.");
        aviso.setTextColor(Color.parseColor("#9aa6c4"));
        aviso.setGravity(Gravity.CENTER);
        aviso.setPadding(0, 32, 0, 48);
        botao = new Button(app);
        botao.setText("Atualizar agora");
        botao.setOnClickListener(v -> atualizar());
        tela.addView(titulo);
        tela.addView(aviso);
        tela.addView(botao);
        raiz.addView(tela, new FrameLayout.LayoutParams(-1, -1));
    }

    private void liberarBotao(String texto) {
        ocupado = false;
        if (tela == null) return;
        aviso.setText(texto);
        botao.setEnabled(true);
    }

    private void atualizar() {
        if (ocupado || link == null) return;
        if (!app.getPackageManager().canRequestPackageInstalls()) {
            aviso.setText("Permita instalar apps desta fonte, volte e toque em Atualizar.");
            app.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + app.getPackageName())));
            return;
        }
        ocupado = true;
        botao.setEnabled(false);
        aviso.setText("Baixando...");
        new Thread(() -> {
            PackageInstaller instalador = app.getPackageManager().getPackageInstaller();
            int id = -1;
            try {
                PackageInstaller.SessionParams p =
                        new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                p.setAppPackageName(app.getPackageName());
                if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                id = instalador.createSession(p);
                sessaoAtual = id;
                try (PackageInstaller.Session sessao = instalador.openSession(id)) {
                    HttpURLConnection c = abrir(link);
                    try (InputStream in = c.getInputStream();
                         OutputStream out = sessao.openWrite("app.apk", 0, -1)) {
                        byte[] bloco = new byte[65536];
                        int n;
                        while ((n = in.read(bloco)) > 0) out.write(bloco, 0, n);
                        sessao.fsync(out);
                    }
                    Intent retorno = new Intent(ACAO).setPackage(app.getPackageName());
                    int bandeiras = PendingIntent.FLAG_UPDATE_CURRENT
                            | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    sessao.commit(PendingIntent.getBroadcast(app, id, retorno, bandeiras).getIntentSender());
                }
            } catch (Exception e) {
                sessaoAtual = -1;
                if (id >= 0) try { instalador.abandonSession(id); } catch (Exception ignored) { }
                app.runOnUiThread(() -> liberarBotao("Falhou o download. Confira a internet e tente de novo."));
            }
        }).start();
    }
}
