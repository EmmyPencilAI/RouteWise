import React, { useEffect, useRef, useState } from 'react';
import { 
  CityConfig, 
  Landmark, 
  TransitStop, 
  IncidentReport, 
  DemandCell, 
  SosEvent, 
  RouteOption 
} from '../types';
import { 
  Layers, 
  MapPin, 
  Bus, 
  ShieldAlert, 
  Sparkles, 
  Activity, 
  Radio, 
  AlertTriangle,
  Compass,
  Navigation
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapComponentProps {
  city: CityConfig;
  landmarks: Landmark[];
  stops: TransitStop[];
  incidents: IncidentReport[];
  demandCells: DemandCell[];
  sosEvents: SosEvent[];
  selectedRoute?: RouteOption | null;
  selectedSegmentId?: string | null;
  onSelectLandmark?: (landmark: Landmark) => void;
  onSelectStop?: (stop: TransitStop) => void;
}

export const MapComponent: React.FC<MapComponentProps> = ({
  city,
  landmarks,
  stops,
  incidents,
  demandCells,
  sosEvents,
  selectedRoute,
  selectedSegmentId,
  onSelectLandmark,
  onSelectStop,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{ [key: string]: L.LayerGroup }>({});

  // Layer toggles
  const [showRoutes, setShowRoutes] = useState(true);
  const [showStops, setShowStops] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [showDemandHex, setShowDemandHex] = useState(true);
  const [showSos, setShowSos] = useState(true);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: city.center,
        zoom: city.zoom,
        zoomControl: false,
      });

      // CartoDB Positron clean map tiles for high contrast brutalist architectural look
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'topright' }).addTo(map);

      layersRef.current = {
        routes: L.layerGroup().addTo(map),
        stops: L.layerGroup().addTo(map),
        landmarks: L.layerGroup().addTo(map),
        incidents: L.layerGroup().addTo(map),
        demand: L.layerGroup().addTo(map),
        sos: L.layerGroup().addTo(map),
      };

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView(city.center, city.zoom);
    }
  }, [city]);

  // Update Layers when data or toggles change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !layersRef.current.routes) return;

    // Clear existing
    Object.values(layersRef.current).forEach((g) => (g as L.LayerGroup).clearLayers());

    // 1. Demand & Supply Hexagons
    if (showDemandHex && demandCells.length > 0) {
      demandCells.forEach((cell) => {
        const color =
          cell.demandLevel === 'Surge'
            ? '#dc2626'
            : cell.demandLevel === 'High'
            ? '#ea580c'
            : cell.demandLevel === 'Medium'
            ? '#2563eb'
            : '#16a34a';

        const polygon = L.polygon(cell.bounds, {
          color: '#1a1a1a',
          weight: 1.5,
          fillColor: color,
          fillOpacity: 0.18,
        });

        polygon.bindPopup(`
          <div class="font-sans p-1">
            <div class="font-mono text-[9px] uppercase font-bold text-black/50">${cell.id}</div>
            <strong class="font-black text-sm uppercase text-black block">${cell.name}</strong>
            <div class="mt-2 text-xs font-mono space-y-1">
              <div>Demand Level: <strong class="text-black uppercase">${cell.demandLevel}</strong></div>
              <div>Supply Ratio: <strong class="text-orange-600 font-bold">${cell.ratio}x</strong></div>
              <div>Estimated Wait: <strong>~${cell.expectedWaitMin} min</strong></div>
              <div>Active Fleet: <strong>${cell.activeVehicles} units</strong></div>
            </div>
          </div>
        `);
        layersRef.current.demand.addLayer(polygon);
      });
    }

    // 2. Multimodal Route Polylines
    if (showRoutes && selectedRoute && selectedRoute.segments) {
      selectedRoute.segments.forEach((seg, idx) => {
        let color = '#ea580c';
        let dashArray: string | undefined = undefined;

        if (seg.mode === 'brt') color = '#2563eb';
        if (seg.mode === 'danfo') color = '#eab308';
        if (seg.mode === 'keke') color = '#16a34a';
        if (seg.mode === 'ferry') color = '#0891b2';
        if (seg.mode === 'walking') {
          color = '#111111';
          dashArray = '6, 6';
        }

        const isHighlight = !selectedSegmentId || selectedSegmentId === seg.id;

        const polyline = L.polyline(seg.pathPolyline, {
          color: '#1a1a1a',
          weight: isHighlight ? 8 : 4,
          opacity: 1,
        });

        const innerPolyline = L.polyline(seg.pathPolyline, {
          color: color,
          weight: isHighlight ? 5 : 2,
          opacity: isHighlight ? 1 : 0.4,
          dashArray: dashArray,
        });

        polyline.bindPopup(`
          <div class="font-sans p-1">
            <div class="font-mono text-[9px] uppercase font-bold text-black/50">LEG 0${idx + 1} // ${seg.mode.toUpperCase()}</div>
            <strong class="font-black text-sm uppercase text-black block">${seg.originName} → ${seg.destinationName}</strong>
            <div class="mt-2 text-xs font-mono space-y-1">
              <div>Tariff: <strong class="text-orange-600">₦${seg.minFare}–₦${seg.maxFare}</strong></div>
              <div>Duration: <strong>~${seg.estimatedMinutes} min</strong></div>
              <div class="text-[11px] text-black/70 font-sans mt-1">"${seg.humanInstruction}"</div>
            </div>
          </div>
        `);

        layersRef.current.routes.addLayer(polyline);
        layersRef.current.routes.addLayer(innerPolyline);
      });
    }

    // 3. Transit Stops
    if (showStops && stops.length > 0) {
      stops.forEach((stop) => {
        const marker = L.circleMarker([stop.latitude, stop.longitude], {
          radius: stop.isTransferHub ? 7 : 5,
          fillColor: '#ffffff',
          color: '#111111',
          weight: 2.5,
          fillOpacity: 1,
        });

        marker.bindPopup(`
          <div class="font-sans p-1">
            <div class="font-mono text-[9px] uppercase font-bold text-black/50">${stop.code} // CONCOURSE STOP</div>
            <strong class="font-black text-sm uppercase text-black block">${stop.name}</strong>
            <div class="mt-1 text-xs font-mono">
              Modes: <strong class="text-black uppercase">${stop.modes.join(', ')}</strong>
            </div>
            ${stop.isTransferHub ? '<div class="mt-1 font-mono text-[10px] text-orange-600 font-bold uppercase">⚡ Multi-Line Transfer Hub</div>' : ''}
          </div>
        `);

        marker.on('click', () => onSelectStop && onSelectStop(stop));
        layersRef.current.stops.addLayer(marker);
      });
    }

    // 4. Cultural & Concourse Landmarks
    if (showLandmarks && landmarks.length > 0) {
      landmarks.forEach((lm) => {
        const marker = L.circleMarker([lm.latitude, lm.longitude], {
          radius: 6,
          fillColor: '#111111',
          color: '#ffffff',
          weight: 1.5,
          fillOpacity: 1,
        });

        marker.bindPopup(`
          <div class="font-sans p-1">
            <div class="font-mono text-[9px] uppercase font-bold text-black/50">[ LANDMARK // ${lm.category.toUpperCase()} ]</div>
            <strong class="font-black text-sm uppercase text-black block">${lm.name}</strong>
            <p class="text-xs text-black/70 mt-1">${lm.description}</p>
            ${lm.localTips ? `<div class="mt-2 text-[11px] font-mono text-black bg-[#F4F4F4] p-1.5 border border-black">💡 ${lm.localTips}</div>` : ''}
          </div>
        `);

        marker.on('click', () => onSelectLandmark && onSelectLandmark(lm));
        layersRef.current.landmarks.addLayer(marker);
      });
    }

    // 5. Active Threats & Incidents
    if (showIncidents && incidents.length > 0) {
      incidents
        .filter((i) => i.status !== 'RESOLVED')
        .forEach((inc) => {
          const marker = L.circleMarker([inc.latitude, inc.longitude], {
            radius: 8,
            fillColor: '#dc2626',
            color: '#111111',
            weight: 2,
            fillOpacity: 0.9,
          });

          marker.bindPopup(`
            <div class="font-sans p-1">
              <div class="font-mono text-[9px] uppercase font-bold text-red-600">[ THREAT ALERT // ${inc.category.toUpperCase()} ]</div>
              <strong class="font-black text-sm uppercase text-black block">${inc.incidentType}</strong>
              <div class="text-xs font-mono text-black/70 my-1">${inc.locationName} • ${inc.timeReported}</div>
              <p class="text-xs text-black bg-[#FFF1F2] border border-red-300 p-1.5">${inc.description}</p>
              <div class="text-[10px] font-mono text-amber-800 font-bold mt-1">👍 ${inc.corroborationsCount} Commuters Corroborated</div>
            </div>
          `);

          layersRef.current.incidents.addLayer(marker);
        });
    }

    // 6. SOS Distress Beacons
    if (showSos && sosEvents.length > 0) {
      sosEvents
        .filter((s) => s.status === 'ACTIVE' || s.status === 'DISPATCHED')
        .forEach((sos) => {
          const marker = L.circleMarker([sos.latitude, sos.longitude], {
            radius: 11,
            fillColor: '#dc2626',
            color: '#ffffff',
            weight: 3,
            fillOpacity: 1,
          });

          marker.bindPopup(`
            <div class="font-sans p-1">
              <div class="font-mono text-[9px] uppercase font-bold text-red-600 animate-pulse">EMERGENCY SOS DISTRESS</div>
              <strong class="font-black text-sm uppercase text-black block">${sos.incidentCategory}</strong>
              <div class="text-xs font-mono my-1">Location: <strong>${sos.locationName}</strong></div>
              <div class="text-xs font-mono text-red-600 font-bold">Status: ${sos.status}</div>
            </div>
          `);

          layersRef.current.sos.addLayer(marker);
        });
    }
  }, [
    showRoutes,
    showStops,
    showLandmarks,
    showIncidents,
    showDemandHex,
    showSos,
    selectedRoute,
    selectedSegmentId,
    landmarks,
    stops,
    incidents,
    demandCells,
    sosEvents,
  ]);

  return (
    <div className="relative w-full h-full border-2 border-black shadow-[4px_4px_0px_#000] bg-white overflow-hidden">
      {/* Top Filter HUD Bar in Brutalist Theme */}
      <div className="absolute top-3 left-3 right-3 z-400 bg-white/95 backdrop-blur-xs border-2 border-black p-2 shadow-[3px_3px_0px_#000] flex items-center justify-between gap-2 overflow-x-auto scrollbar-none text-[10px] font-mono font-bold uppercase">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowRoutes(!showRoutes)}
            className={`px-2.5 py-1 border transition cursor-pointer ${
              showRoutes ? 'bg-black text-white border-black font-black' : 'bg-white text-black/50 border-black/30'
            }`}
          >
            🛣️ Route Corridors
          </button>

          <button
            onClick={() => setShowDemandHex(!showDemandHex)}
            className={`px-2.5 py-1 border transition cursor-pointer ${
              showDemandHex ? 'bg-black text-white border-black font-black' : 'bg-white text-black/50 border-black/30'
            }`}
          >
            🔷 H3 Demand Grid
          </button>

          <button
            onClick={() => setShowStops(!showStops)}
            className={`px-2.5 py-1 border transition cursor-pointer ${
              showStops ? 'bg-black text-white border-black font-black' : 'bg-white text-black/50 border-black/30'
            }`}
          >
            🚏 Transit Stops
          </button>

          <button
            onClick={() => setShowLandmarks(!showLandmarks)}
            className={`px-2.5 py-1 border transition cursor-pointer ${
              showLandmarks ? 'bg-black text-white border-black font-black' : 'bg-white text-black/50 border-black/30'
            }`}
          >
            📍 Landmarks
          </button>

          <button
            onClick={() => setShowIncidents(!showIncidents)}
            className={`px-2.5 py-1 border transition cursor-pointer ${
              showIncidents ? 'bg-red-600 text-white border-black font-black' : 'bg-white text-black/50 border-black/30'
            }`}
          >
            ⚠️ Threat Radar ({incidents.filter((i) => i.status !== 'RESOLVED').length})
          </button>

          {sosEvents.filter((s) => s.status === 'ACTIVE').length > 0 && (
            <button
              onClick={() => setShowSos(!showSos)}
              className={`px-2.5 py-1 border border-black transition cursor-pointer animate-pulse ${
                showSos ? 'bg-red-700 text-white font-black' : 'bg-white text-red-600'
              }`}
            >
              🚨 Active SOS ({sosEvents.filter((s) => s.status === 'ACTIVE').length})
            </button>
          )}
        </div>
      </div>

      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Floating Bottom Legend */}
      <div className="absolute bottom-3 left-3 z-400 bg-white border-2 border-black px-3 py-1.5 shadow-[2px_2px_0px_#000] hidden sm:flex items-center gap-3 text-[10px] font-mono font-bold uppercase">
        <span className="text-black/50">[ ATLAS KEY ]</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#eab308] border border-black"></span> Danfo</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#2563eb] border border-black"></span> BRT</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#16a34a] border border-black"></span> Keke</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#0891b2] border border-black"></span> Ferry</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-600 border border-black"></span> Threat</span>
      </div>
    </div>
  );
};
