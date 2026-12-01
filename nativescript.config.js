const timelineEnabled = !!process.env['NS_TIMELINE'];
const sentryEnabled = false;
const loggingEnabled = !!process.env['NS_LOGGING'];
const playstoreBuild = !!process.env['PLAY_STORE_BUILD'];

const id = process.env['APP_ID'];
const CARD_APP = false;
// the akylas runtime lacks the Mac Catalyst fixes of @nativescript/ios 9.1
const catalystBuild = process.argv.includes('catalyst');
module.exports = {
    ignoredNativeDependencies: [],
    id: id || 'cn.jiuyeke.zhicescan',
    appResourcesPath: process.env['APP_RESOURCES'] || 'App_Resources/documentscanner',
    buildPath: process.env['APP_BUILD_PATH'] || 'build/documentscanner',
    corePackageName: '@akylas/nativescript',
    webpackPackageName: '@akylas/nativescript-webpack',
    webpackConfigPath: 'app.webpack.config.js',
    projectName: process.env['PROJECT_NAME'],
    appPath: 'app',
    forceLog: loggingEnabled,
    profiling: timelineEnabled ? 'timeline' : undefined,
    i18n: {
        defaultLanguage: 'zh_CN'
    },
    ios: {
        // runtimePackageName: catalystBuild ? '@nativescript/ios' : '@akylas/nativescript-ios-runtime'
    },
    android: {
                plugins: {
            'plugin-nativeprocessor': {
                // based on the app the plugin is built with our without qrcode.
                // so both apps cant use the same aar. we use a suffix to differentiate them
                aarSuffix: '-documentscanner'
            }
        },
        runtimePackageName: '@nativescript/android-quickjs-ng',
        gradleVersion: '9.7.1',
        markingMode: 'none',
        codeCache: true,
        // for cardwallet we enable qrcode. and then we filter aar to only use the one we want
        gradleArgs: ['-PwithQRCode'],
        enableMultithreadedJavascript: false,
        handleTimeZoneChanges: true,
        ...(loggingEnabled
            ? {
                  forceLog: true,
                  maxLogcatObjectSize: 40096
              }
            : {})
    },
    cssParser: 'rework',
    hooks: [
        {
            type: 'before-prepareNativeApp',
            script: 'tools/scripts/after-prepareNativeApp.js'
        }
    ]
};
