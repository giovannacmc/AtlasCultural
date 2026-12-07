import type { Country } from "../../types/country";
import type { Selection } from "../../types/selection";

export type Arc = {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
};

export function pickRandomArcs(countries: Country[], amount: number): Arc[] {
  if (countries.length < 2) {
    return [];
  }

  return Array.from({ length: amount }, () => {
    const start = countries[Math.floor(Math.random() * countries.length)];
    const end = countries[Math.floor(Math.random() * countries.length)];

    return {
      startLat: start.lat,
      startLng: start.lng,
      endLat: end.lat,
      endLng: end.lng,
    };
  });
}

export function createPinElement(selection: Selection) {
  const pin = document.createElement("div");
  pin.className =
    "pointer-events-none -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-full border border-amber-200/60 bg-space-950/80 px-3 py-1 text-sm font-medium text-amber-100 shadow-[0_0_24px_rgb(253_224_71/0.5)]";
  pin.innerHTML = `<span class="fi fi-${selection.country.code.toLowerCase()} mr-2 rounded-[2px]"></span>`;
  pin.append(selection.country.name);
  return pin;
}

export function createTooltip(country: Country) {
  return `<div class="rounded-xl border border-white/15 bg-space-950/90 px-3 py-2 text-sm text-white">
    <div class="font-medium"><span class="fi fi-${country.code.toLowerCase()} mr-2 rounded-[2px]"></span>${country.name}</div>
    <div class="text-xs text-white/60">${country.region}</div>
  </div>`;
}
