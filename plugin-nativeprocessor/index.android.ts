import { ImageSource, Utils } from '@nativescript/core';
import {
    CornersOptions,
    CropOptions,
    CropResult,
    DetectOptions,
    DetectQRCodeOptions,
    GenerateColorOptions,
    GenerateQRCodeOptions,
    LoadImageOptions,
    OCRData,
    PDFImportOptions,
    QRCodeData,
    Quads
} from '.';
import { CropView } from './CropView';
import { wrapNativeException } from '@nativescript/core/utils';

// 智策扫描：中文走 RapidOCR（PP-OCRv4 / ONNX Runtime，离线），其他语言沿用 Tesseract
function useRapidOCR(options?: Partial<DetectOptions>): boolean {
    const language = (options as any)?.language || '';
    return /(chi|zh|cn|han)/i.test(language);
}
function rapidOcrBridge(): any {
    return (globalThis as any).cn.jiuyeke.zhicescan.RapidOcrBridge;
}

function androidFunctionCallbackPromise<T>(onCallback: (calback: cn.jiuyeke.zhicescan.utils.FunctionCallback) => void, transformer = (v) => v, errorHandler = (e) => wrapNativeException(e)) {
    return new Promise<T>((resolve, reject) => {
        onCallback(
            new cn.jiuyeke.zhicescan.utils.FunctionCallback({
                onResult(e, result) {
                    if (e) {
                        reject(errorHandler(e));
                    } else {
                        try {
                            resolve(transformer(result));
                        } catch (error) {
                            reject(error);
                        }
                    }
                }
            })
        );
    });
}

export async function cropDocument(editingImage: ImageSource, quads, transforms = '') {
    return androidFunctionCallbackPromise<any[]>((callback) => {
        cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.cropDocument(editingImage.android, JSON.stringify(quads), callback, transforms);
    });
}
export async function cropDocumentFromFile(src: string, quads, options: CropOptions = {}) {
    return androidFunctionCallbackPromise<CropResult[]>((callback) => {
        cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.cropDocumentFromFile(Utils.android.getApplicationContext(), src, JSON.stringify(quads), callback, JSON.stringify(options));
    }, JSON.parse);
}
export async function getJSONDocumentCorners(editingImage: ImageSource, resizeThreshold = 300, imageRotation = 0) {
    return androidFunctionCallbackPromise<Quads>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.getJSONDocumentCorners(editingImage.android, callback, resizeThreshold, imageRotation);
        },
        (r) => (r ? JSON.parse(r) : [])
    );
}
export async function getJSONDocumentCornersFromFile(src: string, options: CornersOptions = {}) {
    return androidFunctionCallbackPromise<Quads>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.getJSONDocumentCornersFromFile(Utils.android.getApplicationContext(), src, callback, JSON.stringify(options));
        },
        (r) => (r ? JSON.parse(r) : [])
    );
}
export async function processFromFile(src: string, processes: any[], options: LoadImageOptions = {}) {
    return androidFunctionCallbackPromise<any[]>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.processFromFile(Utils.android.getApplicationContext(), src, JSON.stringify(processes), callback, JSON.stringify(options));
        },
        (r) => (r ? JSON.parse(r) : [])
    );
}

export async function getColorPalette(editingImage: ImageSource, options: Partial<GenerateColorOptions> = { resizeThreshold: 100, colorsFilterDistanceThreshold: 20, nbColors: 5, colorPalette: 2 }) {
    return androidFunctionCallbackPromise<Quads>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.getColorPalette(
                editingImage['android'] || editingImage,
                callback,
                options.resizeThreshold,
                options.colorsFilterDistanceThreshold,
                options.nbColors,
                options.colorPalette
            );
        },
        (r) => (r ? JSON.parse(r) : [])
    );
}
export async function getColorPaletteFromFile(
    src: string,
    options: Partial<GenerateColorOptions> = { resizeThreshold: 100, colorsFilterDistanceThreshold: 20, nbColors: 5, colorPalette: 2 },
    strOptions?: string
) {
    return androidFunctionCallbackPromise<Quads>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.getColorPaletteFromFile(
                Utils.android.getApplicationContext(),
                src,
                callback,
                options.resizeThreshold,
                options.colorsFilterDistanceThreshold,
                options.colorPalette,
                strOptions
            );
        },
        (r) => (r ? JSON.parse(r) : [])
    );
}

export async function ocrDocument(editingImage: ImageSource, options?: Partial<DetectOptions>, onProgress?: (progress: number) => void) {
    return androidFunctionCallbackPromise<OCRData>(
        (callback) => {
            if (useRapidOCR(options)) {
                rapidOcrBridge().ocrBitmap(Utils.android.getApplicationContext(), editingImage.android, callback);
                return;
            }
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.ocrDocument(
                editingImage.android,
                callback,
                options ? JSON.stringify(options) : '',
                onProgress
                    ? new cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.FunctionCallbackProgress({
                          onProgress
                      })
                    : undefined
            );
        },
        (r) => (r ? JSON.parse(r) : null)
    );
}
export async function ocrDocumentFromFile(src: string, options?: Partial<DetectOptions>, onProgress?: (progress: number) => void) {
    return androidFunctionCallbackPromise<OCRData>(
        (callback) => {
            if (useRapidOCR(options)) {
                rapidOcrBridge().ocrDocumentFromFile(Utils.android.getApplicationContext(), src, callback, options ? JSON.stringify(options) : '');
                return;
            }
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.ocrDocumentFromFile(
                Utils.android.getApplicationContext(),
                src,
                callback,
                options ? JSON.stringify(options) : '',
                onProgress
                    ? new cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.FunctionCallbackProgress({
                          onProgress
                      })
                    : undefined
            );
        },
        (r) => (r ? JSON.parse(r) : null)
    );
}

export async function detectQRCode(editingImage: ImageSource | android.graphics.Bitmap, options?: Partial<DetectQRCodeOptions>) {
    return androidFunctionCallbackPromise<QRCodeData>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.readQRCode(editingImage['android'] || editingImage, callback, options ? JSON.stringify(options) : '');
        },
        (r) => (r ? JSON.parse(r) : null)
    );
}

export async function detectQRCodeFromFile(src: string, options: Partial<DetectQRCodeOptions> = {}) {
    return androidFunctionCallbackPromise<QRCodeData>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.readQRCodeFromFile(Utils.android.getApplicationContext(), src, callback, JSON.stringify(options));
        },
        (r) => (r ? JSON.parse(r) : null)
    );
}

export async function generateQRCodeImage(text: string, format: string, width: number, height: number, options?: Partial<GenerateQRCodeOptions>) {
    return androidFunctionCallbackPromise<ImageSource>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.generateQRCode(text, format, width, height, callback, options ? JSON.stringify(options) : '');
        },
        (r) => (r ? new ImageSource(r) : null)
    );
}

export async function getSVGFromQRCode(text: string, format: string, hintSize: number, options?: Partial<GenerateQRCodeOptions>) {
    return androidFunctionCallbackPromise<string>(
        (callback) => {
            cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.generateQRCodeSVG(text, format, hintSize, callback, options ? JSON.stringify(options) : '');
        },
        (r) => (r?.length ? r : undefined)
    );
}
export function getSVGFromQRCodeSync(text: string, format: string, hintSize: number, options?: Partial<GenerateQRCodeOptions>) {
    return cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.Companion.generateQRCodeSVGSync(text, format, hintSize, options ? JSON.stringify(options) : '');
}

export function createAutoScanHandler(cropView: CropView, block: (result) => void): any {
    const AutoScanHandler = cn.jiuyeke.zhicescan.AutoScanHandler;
    return new AutoScanHandler(
        Utils.android.getApplicationContext(),
        cropView.nativeViewProtected,
        new AutoScanHandler.OnAutoScan({
            onAutoScan: block
        })
    );
}

export function createQRCodeCallback(onQRCodes): any {
    return onQRCodes
        ? new cn.jiuyeke.zhicescan.CustomImageAnalysisCallback.OnQRCode({
              onQRCodes
          })
        : null;
}

export async function importPdfToTempImages(pdfPath: string, options?: Partial<PDFImportOptions>) {
    return androidFunctionCallbackPromise<string[]>((callback) => {
        cn.jiuyeke.zhicescan.utils.PDFUtils.Companion.importPdfToTempImages(Utils.android.getApplicationContext(), pdfPath, callback, options ? JSON.stringify(options) : '');
    }, JSON.parse);
}

export function printPDF(filePath: string, name: string) {
    const context = Utils.android.getCurrentActivity();
    cn.jiuyeke.zhicescan.utils.PDFUtils.Companion.printPDF(context, filePath, name);
}

export async function getFileName(src: string) {
    return androidFunctionCallbackPromise<string>((callback) => {
        cn.jiuyeke.zhicescan.utils.ImageUtil.Companion.getFileName(Utils.android.getApplicationContext(), src, callback);
    });
}

export function generatePDFASync(destFolder: string, fileName: string, options: string, errorHandler) {
    return androidFunctionCallbackPromise<string>(
        (callback) => {
            // DEV_LOG && console.log('generatePDFASync', destFolder, fileName, options);
            cn.jiuyeke.zhicescan.utils.PDFUtils.Companion.generatePDFASync(Utils.android.getApplicationContext(), destFolder, fileName, options, callback);
        },
        (r) => r,
        errorHandler
    );
}

export async function getImageSize(imagePath: string) {
    return androidFunctionCallbackPromise<{ width: number; height: number; rotation: number }>(
        (callback) => {
            cn.jiuyeke.zhicescan.utils.ImageUtil.Companion.getImageSize(Utils.android.getApplicationContext(), imagePath, callback);
        },
        (r) => ({ width: r[0], height: r[1], rotation: r[2] })
    );
}
