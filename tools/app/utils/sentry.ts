// 智策扫描：移除崩溃上报。此模块保留为兼容桩，避免改动调用方。
export const Sentry: any = {
    captureMessage: () => '',
    captureUserFeedback: () => {},
    captureException: () => '',
    addBreadcrumb: () => {},
    flush: () => Promise.resolve()
};
export let isSentryEnabled = false;

export async function startSentry() {
    isSentryEnabled = false;
}
export async function stopSentry() {
    isSentryEnabled = false;
}
export function setSentryExtra(key: string, value: any) {}
export function withSentryScope(callback: (scope: any) => void) {}
