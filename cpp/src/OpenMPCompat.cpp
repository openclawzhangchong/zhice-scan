// 智策扫描：opencv-mobile 静态库引用的 OpenMP 符号在部分 NDK libomp 版本中缺失。
// 提供空实现以保证链接通过；该函数只做运行时清理，留空不影响识别结果。
extern "C" void __kmpc_dispatch_deinit(void*) {}
