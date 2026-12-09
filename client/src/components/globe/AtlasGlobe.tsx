import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import { Color, MeshPhongMaterial } from "three";
import { useIsMobile } from "../../hooks/useIsMobile";
import { hasTouchScreen, isLowPower } from "../../lib/devicePower";
import type { Country } from "../../types/country";
import type { Selection } from "../../types/selection";
import { buildCountryShapes, type CountryShape } from "./countryShapes";
import { CountryNameChip } from "./CountryNameChip";
import { GlobeControls } from "./GlobeControls";
import { createPinElement, createTooltip, pickRandomArcs } from "./globeElements";
import { ARC_COLORS, SELECTED_COLOR, regionColor, visitedColor } from "./globeStyle";

type Props = {
  isActive: boolean;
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
const TOUCH_NAME_DURATION = 1800;
const MAX_PIXEL_RATIO = isLowPower ? 1.25 : 2;

const RENDERER_CONFIG = { antialias: !isLowPower, alpha: true, powerPreference: "high-performance" as const };

const globeMaterial = new MeshPhongMaterial({
  color: new Color("#0b1033"),
  emissive: new Color("#1e1b6b"),
  emissiveIntensity: 0.45,
  shininess: 12,
});

export default function AtlasGlobe({
  isActive,
  width,
  height,
  countries,
  selection,
  visitedCountryCodes,
  onCountryClick,
}: Props) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const selectionRef = useRef(selection);
  const hideNameTimer = useRef<number | undefined>(undefined);
  const isMobile = useIsMobile();
  const [hoveredShape, setHoveredShape] = useState<CountryShape | null>(null);
  const [touchedCountry, setTouchedCountry] = useState<Country | null>(null);

  useEffect(() => {
    selectionRef.current = selection;
  }, [selection]);

  useEffect(() => {
    const globe = globeRef.current;

    if (!globe) {
      return;
    }

    if (isActive) {
      globe.resumeAnimation();
    } else {
      globe.pauseAnimation();
    }
  }, [isActive]);

  useEffect(() => () => window.clearTimeout(hideNameTimer.current), []);

  const shapes = useMemo(() => buildCountryShapes(countries), [countries]);
  const arcs = useMemo(() => pickRandomArcs(countries, isMobile ? 6 : isLowPower ? 9 : 14), [countries, isMobile]);

  const zoomedOutAltitude = isMobile ? 3.9 : 2;
  const zoomedInAltitude = isMobile ? 2.4 : 1.4;

  function handleGlobeReady() {
    const globe = globeRef.current;

    if (!globe) {
      return;
    }

    globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    globe.controls().autoRotate = !selectionRef.current;
    globe.controls().autoRotateSpeed = 0.35;
    globe.controls().enableZoom = false;

    if (!selectionRef.current) {
      globe.pointOfView({ ...START_POSITION, altitude: zoomedOutAltitude });
    }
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

  const selectedCode = selection?.country.code;

  const capColor = useCallback(
    (object: object) => {
      const shape = object as CountryShape;

      if (shape.country && shape.country.code === selectedCode) {
        return SELECTED_COLOR;
      }

      const isHovered = shape === hoveredShape;

      if (shape.country && visitedCountryCodes.has(shape.country.code)) {
        return visitedColor(isHovered ? 0.95 : 0.7);
      }

      return regionColor(shape.country?.region, isHovered ? 0.85 : 0.32);
    },
    [selectedCode, hoveredShape, visitedCountryCodes],
  );

  const raisedShape = isLowPower ? null : hoveredShape;

  const altitude = useCallback(
    (object: object) => {
      const shape = object as CountryShape;

      if (shape.country && shape.country.code === selectedCode) {
        return 0.05;
      }

      return shape === raisedShape ? 0.025 : 0.008;
    },
    [selectedCode, raisedShape],
  );

  const label = useCallback(
    (object: object) => {
      const country = (object as CountryShape).country;
      return country && !hasTouchScreen ? createTooltip(country) : "";
    },
    [],
  );

  const showTouchedName = useCallback((country: Country | undefined) => {
    if (!hasTouchScreen || !country) {
      return;
    }

    window.clearTimeout(hideNameTimer.current);
    setTouchedCountry(country);
    hideNameTimer.current = window.setTimeout(() => setTouchedCountry(null), TOUCH_NAME_DURATION);
  }, []);

  const handleHover = useCallback(
    (object: object | null) => {
      const shape = object as CountryShape | null;
      setHoveredShape(shape);
      showTouchedName(shape?.country);
    },
    [showTouchedName],
  );

  const handleClick = useCallback(
    (object: object, _event: MouseEvent, point: { lat: number; lng: number }) => {
      const country = (object as CountryShape).country;

      if (country) {
        showTouchedName(country);
        onCountryClick(country, { lat: point.lat, lng: point.lng });
      }
    },
    [onCountryClick, showTouchedName],
  );

  const sideColor = useCallback(() => "rgba(255, 255, 255, 0.06)", []);
  const strokeColor = useCallback(() => "rgba(255, 255, 255, 0.28)", []);
  const arcColor = useCallback(() => ARC_COLORS, []);
  const arcGap = useCallback(() => Math.random() * 2, []);
  const ringColor = useCallback(() => (progress: number) => `rgba(253, 224, 71, ${1 - progress})`, []);
  const pinElement = useCallback((item: object) => createPinElement(item as Selection), []);
  const rings = useMemo(() => (selection ? [selection] : []), [selection]);

  return (
    <>
      <GlobeControls onZoomIn={() => zoomBy(0.75)} onZoomOut={() => zoomBy(1.3)} onReset={resetView} />
      <CountryNameChip country={touchedCountry} isRaised={Boolean(selection)} />
      <p className="sr-only" aria-live="polite">
        {selection ? `${selection.country.name} selecionado. Veja filmes e músicas no painel.` : ""}
      </p>
      <Globe
      ref={globeRef}
      width={width}
      height={height}
      backgroundColor="rgba(0,0,0,0)"
      rendererConfig={RENDERER_CONFIG}
      globeMaterial={globeMaterial}
      showAtmosphere
      atmosphereColor="#a78bfa"
      atmosphereAltitude={0.22}
      onGlobeReady={handleGlobeReady}
      polygonsData={shapes}
      polygonCapColor={capColor}
      polygonSideColor={sideColor}
      polygonStrokeColor={strokeColor}
      polygonAltitude={altitude}
      polygonsTransitionDuration={300}
      polygonLabel={label}
      onPolygonHover={handleHover}
      onPolygonClick={handleClick}
      arcsData={arcs}
      arcColor={arcColor}
      arcStroke={0.4}
      arcDashLength={0.35}
      arcDashGap={1.2}
      arcDashInitialGap={arcGap}
      arcDashAnimateTime={3200}
      arcAltitudeAutoScale={0.4}
      ringsData={rings}
      ringLat="lat"
      ringLng="lng"
      ringColor={ringColor}
      ringMaxRadius={5}
      ringPropagationSpeed={2.5}
      ringRepeatPeriod={850}
      htmlElementsData={rings}
      htmlLat="lat"
      htmlLng="lng"
      htmlAltitude={0.06}
      htmlElement={pinElement}
      />
    </>
  );
}
