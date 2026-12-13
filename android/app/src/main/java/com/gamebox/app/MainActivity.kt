package com.gamebox.app

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.webkit.WebViewAssetLoader

/**
 * 웹 앱(assets/web/)을 WebView로 연다.
 * https://appassets.androidplatform.net 주소로 열어서 localStorage · fetch · 웹과 똑같이 동작한다.
 * 웹 화면은 window.moumAndroid 로 이 앱에게 업데이트(APK 설치)와 파일 저장을 맡긴다.
 */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var pendingSave: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this)
        setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = false
        web.settings.allowContentAccess = false
        // BGM: 사용자가 누른 직후가 아니어도 소리를 낼 수 있게 한다 (기본값은 화면을 누르지 않으면 막아 모바일에서 BGM 이 안 나왔다)
        web.settings.mediaPlaybackRequiresUserGesture = false

        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                audioResponse(request) ?: loader.shouldInterceptRequest(request.url)

            /**
             * 화면(렌더러)이 죽으면 이걸 처리하지 않을 때 앱 전체가 강제 종료된다(전체화면 · 화면 크기 바뀔 때 GPU 문제 등).
             * WebView 를 새로 만들어 다시 연다. 기록은 localStorage 에 있어 그대로다.
             */
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                recreateWebView()
                return true
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == HOST) return false
                // 바깥 링크(APK 다운로드 등)는 브라우저로
                runCatching { startActivity(Intent(Intent.ACTION_VIEW, request.url)) }
                return true
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                return try {
                    @Suppress("DEPRECATION")
                    startActivityForResult(params.createIntent(), REQ_FILE)
                    true
                } catch (e: Exception) {
                    fileCallback = null
                    false
                }
            }
        }
        web.addJavascriptInterface(Bridge(), "moumAndroid")

        // WebView 상태를 Bundle 에 저장하지 않는다: 커지면 TransactionTooLargeException 으로 강제 종료된다.
        web.loadUrl(START)
    }

    /**
     * mp3 는 Range 요청(부분 재생 · 반복)을 지원해야 WebView 가 끝까지 재생한다.
     * 기본 AssetsPathHandler 는 Range 를 몰라서 BGM 이 안 나오거나 한 번만 나오고 멈췄다.
     */
    private fun audioResponse(request: WebResourceRequest): WebResourceResponse? {
        val url = request.url
        if (url.host != HOST || !url.path.orEmpty().endsWith(".mp3") || !url.path.orEmpty().startsWith("/assets/")) return null
        return try {
            val path = url.path!!.removePrefix("/assets/")
            val bytes = assets.open(path).use { it.readBytes() }
            val total = bytes.size
            val range = request.requestHeaders.entries.firstOrNull { it.key.equals("Range", true) }?.value
            val m = range?.let { Regex("bytes=(\\d*)-(\\d*)").find(it) }
            val headers = mutableMapOf("Accept-Ranges" to "bytes", "Access-Control-Allow-Origin" to "*")
            if (m != null) {
                val a = m.groupValues[1]
                val b = m.groupValues[2]
                var start = if (a.isEmpty()) 0 else a.toInt()
                var end = if (b.isEmpty()) total - 1 else minOf(b.toInt(), total - 1)
                if (a.isEmpty() && b.isNotEmpty()) { start = maxOf(0, total - b.toInt()); end = total - 1 }
                start = minOf(start, total - 1)
                headers["Content-Range"] = "bytes $start-$end/$total"
                headers["Content-Length"] = (end - start + 1).toString()
                WebResourceResponse("audio/mpeg", null, 206, "Partial Content", headers, java.io.ByteArrayInputStream(bytes, start, end - start + 1))
            } else {
                headers["Content-Length"] = total.toString()
                WebResourceResponse("audio/mpeg", null, 200, "OK", headers, java.io.ByteArrayInputStream(bytes))
            }
        } catch (e: Exception) {
            null
        }
    }

    private fun recreateWebView() {
        runOnUiThread {
            (web.parent as? android.view.ViewGroup)?.removeView(web)
            web.destroy()
            recreate()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (web.canGoBack()) web.goBack() else @Suppress("DEPRECATION") super.onBackPressed()
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        @Suppress("DEPRECATION")
        super.onActivityResult(requestCode, resultCode, data)
        when (requestCode) {
            REQ_FILE -> {
                fileCallback?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data))
                fileCallback = null
            }
            REQ_SAVE -> {
                val text = pendingSave
                pendingSave = null
                val uri = data?.data
                if (resultCode == RESULT_OK && uri != null && text != null) {
                    val ok = runCatching { contentResolver.openOutputStream(uri)!!.use { it.write(text.toByteArray()) } }.isSuccess
                    Toast.makeText(this, if (ok) "백업 파일을 저장했습니다" else "저장하지 못했습니다", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    /** 웹 화면에 알린다 (화면 스레드에서 부른다). */
    fun callJs(fn: String, arg: String) {
        val quoted = org.json.JSONObject.quote(arg)
        web.evaluateJavascript("window.$fn && window.$fn($quoted)", null)
    }

    /** 웹 화면(js/updater.js · js/app.js)이 부르는 함수들. 화면 밖 스레드에서 불린다. */
    inner class Bridge {
        @JavascriptInterface
        fun versionCode(): Int = BuildConfig.VERSION_CODE

        @JavascriptInterface
        fun buildLabel(): String = "${BuildConfig.BUILD_LABEL} (${BuildConfig.VERSION_NAME})"

        /** 새 APK 를 받아 설치한다. 진행률은 __moumUpdateProgress(0~100), 실패는 __moumUpdateError(이유). */
        @JavascriptInterface
        fun update(apkUrl: String) {
            if (!apkUrl.startsWith(Updater.ALLOWED_BASE)) {
                runOnUiThread { callJs("__moumUpdateError", "허용되지 않은 업데이트 주소") }
                return
            }
            runOnUiThread { Updater.download(this@MainActivity, apkUrl) }
        }

        /** 백업 JSON 을 '다른 이름으로 저장'한다. */
        @JavascriptInterface
        fun saveText(fileName: String, text: String) {
            runOnUiThread {
                pendingSave = text
                val i = Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE, fileName)
                @Suppress("DEPRECATION")
                startActivityForResult(i, REQ_SAVE)
            }
        }
    }

    companion object {
        const val HOST = "appassets.androidplatform.net"
        const val START = "https://$HOST/assets/web/index.html"
        private const val REQ_FILE = 1
        private const val REQ_SAVE = 2
    }
}
