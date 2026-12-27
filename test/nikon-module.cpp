// A stand-in for Nikon's module, for test/nikon.mjs: one camera, behaving as the real module's code does where it has
// surprised us (#5). A photo is saved in the folder given for it, and only its name is reported; live view that is on
// already isn't started again; and disconnecting leaves it on in the camera, also for the next program. The camera is the
// folder $NIKON_CAMERA: "live" in it means live view is on. $NIKON_SAVES: what each shot saves ("jpg", "nef", "jpg nef").
#include <atomic>
#include <chrono>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <sstream>
#include <string>
#include <thread>
#include <unistd.h>
#include <CoreFoundation/CoreFoundation.h>
#include "Maid3.h"
#include "Maid3d1.h"

namespace fs = std::filesystem;
static NkMAIDCSCallback calls;
static std::thread view;
static std::atomic<bool> viewing{false}, focusing{false};
static fs::path live() { return fs::path(getenv("NIKON_CAMERA")) / "live"; }
static void stopView() { viewing = false; if (view.joinable()) view.join(); }
#define API extern "C" __attribute__((visibility("default")))

API NKERROR InitializeSDK(LPMAIDAllocateMemory, LPMAIDFreeMemory, LPNkMAIDCSCallback c, LPNkMAIDEnumDevices*, LPNkMAIDEnumCapInfo*) { calls = *c; return kNkMAIDResult_NoError; }
API HRESULT FreeSDK() { return 0; }
API NKERROR EnumDevices(LPNkMAIDEnumDevices& d, LPMAIDAsyncCompletionProc, NKREF) {
  d = (LPNkMAIDEnumDevices)calloc(1, sizeof *d);
  d->ulElements = 1;
  auto* one = d->pDeviceData = (LPNkMAIDDeviceInfo)calloc(1, sizeof(NkMAIDDeviceInfo));
  one->ID = 1, one->Availability = true;
  strcpy(one->Name, "Z 7_2");
  return kNkMAIDResult_NoError;
}
API NKERROR ConnectDevice(ULONG, LPNkMAIDEnumCapInfo*) { return kNkMAIDResult_NoError; }
API HRESULT DisconnectDevice() { stopView(); return 0; }
API NKERROR StartLiveView(LPMAIDAsyncCompletionProc, NKREF) {
  if (fs::exists(live())) return kNkMAIDAPIResult_StartLiveViewFailed;
  std::ofstream(live()) << "on";
  viewing = true;
  view = std::thread([] {
    while (viewing) {
      auto* d = (LPNkMAIDLiveViewData)calloc(1, sizeof(NkMAIDLiveViewData));
      d->ulLvImageSize = 4, d->pImageData = strdup("live");
      ((void (*)(NKREF, LPNkMAIDLiveViewData))calls.pLiveViewDataProc)(nullptr, d);
      std::this_thread::sleep_for(std::chrono::milliseconds(50));
    }
  });
  return kNkMAIDResult_NoError;
}
API NKERROR StopLiveView(LPMAIDAsyncCompletionProc, NKREF) {
  stopView();
  return fs::remove(live()) ? kNkMAIDResult_NoError : kNkMAIDAPIResult_LiveViewAlreadyStopped;
}
API NKERROR StartOperation(ULONG, LPMAIDAsyncCompletionProc done, NKREF ref) {
  focusing = true;
  std::thread([=] { std::this_thread::sleep_for(std::chrono::milliseconds(700)); focusing = false; done(ref, kNkMAIDResult_NoError); }).detach();
  return kNkMAIDResult_NoError;
}
API NKERROR StartShooting(MAIDShootingStructure& p, LPMAIDAsyncCompletionProc, NKREF) {
  if (focusing) return kNkMAIDResult_UnexpectedError; // how a real camera takes this isn't known: it shouldn't happen
  std::string folder = p.ImageSavePath, ext;
  std::istringstream kinds(getenv("NIKON_SAVES"));
  while (kinds >> ext) {
    char name[32];
    fs::path file;
    for (int n = 1; n == 1 || fs::exists(file); n++) snprintf(name, sizeof name, "SImage.%03d.%s", n, ext.c_str()), file = folder + "/" + name;
    std::ofstream(file) << "a full-size " << ext;
    ((void (*)(NKREF, ULONG, NKPARAM))calls.pfnEventProc)(nullptr, kNkMAIDEvent_ImageSaved, (NKPARAM)(uintptr_t)strdup(name));
  }
  return kNkMAIDResult_NoError;
}
API NKERROR GetCapability(ULONG, eNkSDKGetSettingRequestType, LPVOID&, eNkMAIDDataType&) { return kNkMAIDResult_NotSupported; }
API NKERROR SetCapability(ULONG, LPVOID, eNkMAIDDataType) { return kNkMAIDResult_NoError; }
