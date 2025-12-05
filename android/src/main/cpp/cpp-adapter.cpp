#include <jni.h>
#include "NitroSecureStorageOnLoad.hpp"

JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
  return margelo::nitro::nitrosecurestorage::initialize(vm);
}
