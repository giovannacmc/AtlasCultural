import { useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import { Color, MeshPhongMaterial } from "three";
import { useIsMobile } from "../../hooks/useIsMobile";
import type { Country } from "../../types/country";
import type { Selection } from "../../types/selection";
import { buildCountryShapes, type CountryShape } from "./countryShapes";
import { GlobeControls } from "./GlobeControls";
import { createPinElement, createTooltip, pickRandomArcs } from "./globeElements";
import { ARC_COLORS, SELECTED_COLOR, regionColor, visitedColor } from "./globeStyle";

type Props = {
  width: number;
  height: number;
  countries: Country[];
  selection: Selection | null;
  visitedCountryCodes: Set<string>;
  onCountryClick: (country: Country, point: { lat: number; lng: number }) => void;
};

const START_POSITION = { lat: 5, lng: -40 };
const FLIGHT_DURATION = 1600;
const ZOOM_DURATION = 500;
const MIN_ALTITUDE = 0.9;
const MAX_ALTITUDE = 4;

const globeMaterial = new MeshPhongMaterial({
  color: new Color("#0b1033"),
  emissive: new Color("#1e1b6b"),
  emissiveIntensity: 0.45,
  shininess: 12,
});

export default function AtlasGlobe({ width, height, countries, selection, visitedCountryCodes, onCountryClick }: Props) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const isMobile = useIsMobile();
  const [hoveredShape, setHoveredShape] = useState<CountryShape | null>(null);

  const shapes = useMemo(() => buildCountryShapes(countries), [countries]);
  const arcs = useMemo(() => pickRandomArcs(countries, isMobile ? 6 : 14), [countries, isMobile]);
  const rings = selection ? [selection] : [];
  const pins = selection ? [selection] : [];

  const zoomedOutAltitude = isMobile ? 3.9 : 2;
  const zoomedInAltitude = isMobile ? 2.4 : 1.4;

  function handleGlobeReady() {
    const globe = globeRef.current;

    if (!globe) {
      return;
    }

    globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    globe.controls().autoRotate = true;
    globe.controls().autoRotateSpeed = 0.35;
    globe.controls().enableZoom = false;
    globe.pointOfView({ ...START_POSITION, altitude: zoomedOutAltitude });
  }

  function zoomBy(factor: number) {
    const globe = globeRef.current;

    if (!globe) {
      return;
    }

    const currentAltitude = globe.pointOfView().altitude;
    const nextAltitude = Math.min(Math.max(currentAltitude * factor, MIN_ALTITUDE), MAX_ALTITUDE);
    globe.pointOfView({ altitude: nextAltitude }, ZOOM_DURATION);
  }

  function resetView() {
    globeRef.current?.pointOfView({ ...START_POSITION, altitude: zoomedOutAltitude }, FLIGHT_DURATION);
  }

  useEffect(() => {
    const globe = globeRef.current;

    if (!globe) {
      return;
    }

    globe.controls().autoRotate = !selection;

    if (!selection) {
      globe.pointOfView({ altitude: zoomedOutAltitude }, FLIGHT_DURATION);
      return;
    }

    const latShift = isMobile ? -22 : 0;
    const lngShift = isMobile ? 0 : 22;

    globe.pointOfView(
      { lat: selection.lat + latShift, lng: selection.lng + lngShift, altitude: zoomedInAltitude },
      FLIGHT_DURATION,
    );
  }, [selection, isMobile, zoomedInAltitude, zoomedOutAltitude]);

  function capColor(shape: CountryShape) {
    if (shape.country && shape.country.code === selection?.country.code) {
      return SELECTED_COLOR;
    }

    const isHovered = shape === hoveredShape;

    if (shape.country && visitedCountryCodes.has(shape.country.code)) {
      return visitedColor(isHovered ? 0.95 : 0.7);
    }

    const opacity = isHovered ? 0.85 : 0.32;
    return regionColor(shape.country?.region, opacity);
  }

  function altitude(shape: CountryShape) {
    if (shape.country && shape.country.code === selection?.country.code) {
      return 0.05;
    }

    return shape === hoveredShape ? 0.025 : 0.008;
  }

  return (
    <>
      <GlobeControls onZoomIn={() => zoomBy(0.75)} onZoomOut={() => zoomBy(1.3)} onReset={resetView} />
      <Globe
      ref={globeRef}
      width={width}
      height={height}
      backgroundColor="rgba(0,0,0,0)"
      rendererConfig={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      globeMaterial={globeMaterial}
      showAtmosphere
      atmosphereColor="#a78bfa"
      atmosphereAltitude={0.22}
      onGlobeReady={handleGlobeReady}
      polygonsData={shapes}
      polygonCapColor={(shape) => capColor(shape as CountryShape)}
      polygonSideColor={() => "rgba(255, 255, 255, 0.06)"}
      polygonStrokeColor={() => "rgba(255, 255, 255, 0.28)"}
      polygonAltitude={(shape) => altitude(shape as CountryShape)}
      polygonsTransitionDuration={300}
      polygonLabel={(shape) => {
        const country = (shape as CountryShape).country;
        return country && !isMobile ? createTooltip(country) : "";
      }}
      onPolygonHover={(shape) => setHoveredShape(shape as CountryShape | null)}
      onPolygonClick={(shape, _event, point) => {
        const country = (shape as CountryShape).country;

        if (country) {
          onCountryClick(country, { lat: point.lat, lng: point.lng });
        }
      }}
      arcsData={arcs}
      arcColor={() => ARC_COLORS}
      arcStroke={0.4}
      arcDashLength={0.35}
      arcDashGap={1.2}
      arcDashInitialGap={() => Math.random() * 2}
      arcDashAnimateTime={3200}
      arcAltitudeAutoScale={0.4}
      ringsData={rings}
      ringLat="lat"
      ringLng="lng"
      ringColor={() => (progress: number) => `rgba(253, 224, 71, ${1 - progress})`}
      ringMaxRadius={5}
      ringPropagationSpeed={2.5}
      ringRepeatPeriod={850}
      htmlElementsData={pins}
      htmlLat="lat"
      htmlLng="lng"
      htmlAltitude={0.06}
      htmlElement={(item) => createPinElement(item as Selection)}
      />
    </>
  );
}
