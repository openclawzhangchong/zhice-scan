package cn.jiuyeke.zhicescan

import android.content.Context
import android.graphics.Bitmap
import cn.jiuyeke.zhicescan.utils.FunctionCallback
import cn.jiuyeke.zhicescan.utils.ImageUtil
import io.github.hzkitty.RapidOCR
import io.github.hzkitty.entity.RecResult
import org.json.JSONArray
import org.json.JSONObject
import kotlin.concurrent.thread

/**
 * 智策扫描中文 OCR 桥接：RapidOCR（PP-OCRv4 + ONNX Runtime），完全离线。
 * 输出结构与上游 Tesseract 的 OCRData 保持一致，UI/存储层无需改动。
 */
object RapidOcrBridge {
    @Volatile
    private var engine: RapidOCR? = null

    private fun getEngine(context: Context): RapidOCR =
        engine ?: synchronized(this) {
            engine ?: RapidOCR.create(context.applicationContext).also { engine = it }
        }

    @JvmStatic
    fun ocrDocumentFromFile(
        context: Context,
        src: String,
        callback: FunctionCallback,
        options: String = ""
    ) {
        thread(start = true, name = "zhice-rapidocr") {
            var bitmap: Bitmap? = null
            try {
                bitmap = ImageUtil.readBitmapFromFile(context, src, null)
                if (bitmap == null || bitmap!!.byteCount == 0) {
                    throw RuntimeException("无法读取待识别图片: $src")
                }
                runOcr(context, bitmap!!, callback)
            } catch (e: Exception) {
                callback.onResult(e, null)
            } finally {
                bitmap?.recycle()
            }
        }
    }

    @JvmStatic
    fun ocrBitmap(context: Context, bitmap: Bitmap, callback: FunctionCallback) {
        thread(start = true, name = "zhice-rapidocr") {
            runOcr(context, bitmap, callback)
        }
    }

    private fun runOcr(context: Context, image: Bitmap, callback: FunctionCallback) {
        try {
                val result = getEngine(context).run(image)

                val blocks = JSONArray()
                val sb = StringBuilder()
                @Suppress("UNCHECKED_CAST")
                val results = result.recRes as? List<*> ?: emptyList<Any>()
                for (item in results) {
                    val rec = item as? RecResult ?: continue
                    val text = rec.text ?: ""
                    if (text.isNotBlank()) {
                        if (sb.isNotEmpty()) sb.append('\n')
                        sb.append(text)
                    }
                    val points = rec.dtBoxes
                    if (points == null || points.size < 4) continue
                    var minX = Double.MAX_VALUE
                    var minY = Double.MAX_VALUE
                    var maxX = -Double.MAX_VALUE
                    var maxY = -Double.MAX_VALUE
                    for (p in points) {
                        minX = minOf(minX, p.x)
                        minY = minOf(minY, p.y)
                        maxX = maxOf(maxX, p.x)
                        maxY = maxOf(maxY, p.y)
                    }
                    val box = JSONObject()
                        .put("x", minX)
                        .put("y", minY)
                        .put("width", maxX - minX)
                        .put("height", maxY - minY)
                    blocks.put(
                        JSONObject()
                            .put("box", box)
                            .put("text", text)
                            .put("confidence", rec.confidence.toDouble())
                    )
                }

                val output = JSONObject()
                    .put("text", sb.toString())
                    .put("blocks", blocks)
                    .put("imageWidth", image.width)
                    .put("imageHeight", image.height)
            callback.onResult(null, output.toString())
        } catch (e: Exception) {
            callback.onResult(e, null)
        }
    }
}
