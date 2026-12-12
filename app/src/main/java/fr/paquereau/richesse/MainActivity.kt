package fr.paquereau.richesse

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

// Une WebView qui affiche assets/index.html depuis une origine https fixe
// (localStorage persistant + fetch vers les API de prix sans souci de CORS).
class MainActivity : Activity() {
    private lateinit var web: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.parseColor("#0f1115")
        window.navigationBarColor = Color.parseColor("#0f1115")
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        web = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#0f1115"))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? =
                    loader.shouldInterceptRequest(r.url)
            }
        }
        web.addJavascriptInterface(Net(), "NativeNet")
        setContentView(web)
        if (savedInstanceState == null) web.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        else web.restoreState(savedInstanceState)
    }

    // Téléchargement côté Android (pas de CORS) : utile pour les cours d'actions (Yahoo, Stooq)
    inner class Net {
        @JavascriptInterface
        fun get(id: String, url: String) {
            if (!url.startsWith("https://")) return
            thread {
                var ok = false; var body: String
                try {
                    val c = URL(url).openConnection() as HttpURLConnection
                    c.connectTimeout = 8000; c.readTimeout = 8000
                    c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36")
                    c.setRequestProperty("Accept", "*/*")
                    body = (if (c.responseCode in 200..299) c.inputStream else c.errorStream)?.bufferedReader()?.readText() ?: ""
                    ok = c.responseCode in 200..299
                } catch (e: Exception) { body = e.toString() }
                val js = "window.__net&&window.__net(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(body) + ")"
                web.post { web.evaluateJavascript(js, null) }
            }
        }
    }

    override fun onSaveInstanceState(out: Bundle) { super.onSaveInstanceState(out); web.saveState(out) }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() { if (web.canGoBack()) web.goBack() else super.onBackPressed() }
}
