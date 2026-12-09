type NavigatorWithMemory = Navigator & { deviceMemory?: number };

const LOW_CORE_COUNT = 4;
const LOW_MEMORY_IN_GB = 4;

function detectLowPower() {
  const browser = navigator as NavigatorWithMemory;
  const hasTouchScreen = window.matchMedia("(pointer: coarse)").matches;
  const hasFewCores = (browser.hardwareConcurrency ?? LOW_CORE_COUNT) <= LOW_CORE_COUNT;
  const hasLittleMemory = (browser.deviceMemory ?? LOW_MEMORY_IN_GB) <= LOW_MEMORY_IN_GB;

  return hasTouchScreen || hasFewCores || hasLittleMemory;
}

export const isLowPower = detectLowPower();
export const hasTouchScreen = window.matchMedia("(pointer: coarse)").matches;

if (isLowPower) {
  document.documentElement.classList.add("low-power");
}
