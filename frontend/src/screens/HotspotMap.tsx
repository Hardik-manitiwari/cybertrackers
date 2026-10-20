import React, { useState, useEffect, useRef } from 'react';
import { Language, WardStats } from '../types';
import { translations } from '../translations';
import { mockWardStats } from '../data/mockData';
import {
  MapPin,
  Flame,
  Info,
  Maximize2,
  Minimize2,
  Grid,
  Map as MapIcon,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import L from 'leaflet';

interface HotspotMapProps {
  lang: Language;
  onSelectWard?: (wardNum: number) => void;
}

export const HotspotMap: React.FC<HotspotMapProps> = ({ lang, onSelectWard }) => {
  const t = translations[lang];

  const [viewMode, setViewMode] = useState<'leaflet' | 'schematic'>('leaflet');
  const [selectedWard, setSelectedWard] = useState<WardStats>(mockWardStats[0]);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  // Initialize or re-render Leaflet Map
  useEffect(() => {
    if (viewMode !== 'leaflet') return;

    // Small delay to ensure container DOM is mounted and sized
    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      if (!leafletMapRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [25.602, 85.135],
          zoom: 13,
          zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors | CivicBihar Patna GIS',
          maxZoom: 18,
        }).addTo(map);

        leafletMapRef.current = map;
      }

      const map = leafletMapRef.current;
      map.invalidateSize();

      // Clear existing layers other than tileLayer
      map.eachLayer((layer) => {
        if (layer instanceof L.Circle || layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });

      // Add circles for each ward
      mockWardStats.forEach((ward) => {
        const color =
          ward.sentiment === 'negative'
            ? '#DC2626' // Red
            : ward.sentiment === 'mixed'
            ? '#D97706' // Amber
            : '#16A34A'; // Green

        // Sized proportional to reportVolume
        const radius = Math.max(350, ward.reportVolume * 4.5);

        const circle = L.circle([ward.lat, ward.lng], {
          color: color,
          fillColor: color,
          fillOpacity: 0.45,
          weight: 2.5,
          radius: radius,
        }).addTo(map);

        // Permanent Label on each bubble
        circle.bindTooltip(
          `<strong>Ward ${ward.wardNumber}</strong><br/>${ward.reportVolume} reports`,
          {
            permanent: true,
            direction: 'center',
            className: 'bg-white/95 text-[10px] text-gray-900 font-bold px-1.5 py-0.5 rounded shadow border border-gray-400 text-center',
          }
        );

        circle.on('click', () => {
          setSelectedWard(ward);
          map.setView([ward.lat, ward.lng], 14, { animate: true });
        });
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [viewMode]);

  const handleCenterWard = (ward: WardStats) => {
    setSelectedWard(ward);
    if (leafletMapRef.current && viewMode === 'leaflet') {
      leafletMapRef.current.setView([ward.lat, ward.lng], 14, { animate: true });
    }
  };

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-6 max-w-[1600px] mx-auto w-full">
      
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#002046]">
            {t.mapTitle}
          </h1>
          <p className="text-xs text-gray-600">
            {t.mapSub}
          </p>
        </div>

        {/* View Mode Toggle Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-200 p-[2px] rounded border border-gray-300 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('leaflet')}
              className={`px-3 py-1 rounded font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'leaflet'
                  ? 'bg-[#002046] text-white shadow-xs'
                  : 'text-gray-700 hover:text-black'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>{t.switchToLeaflet}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('schematic')}
              className={`px-3 py-1 rounded font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'schematic'
                  ? 'bg-[#002046] text-white shadow-xs'
                  : 'text-gray-700 hover:text-black'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>{t.switchToSchematic}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Map + Sidebar Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left/Center: Map Canvas (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          
          <div className="bg-white rounded-lg border border-gray-300 p-2 shadow-xs relative overflow-hidden">
            
            {/* Legend Overlay */}
            <div className="absolute top-4 right-4 z-20 bg-white/95 backdrop-blur border border-gray-300 p-2.5 rounded shadow-md text-xs flex flex-col gap-1.5 max-w-[210px]">
              <span className="font-bold text-[#002046] uppercase text-[10px] tracking-wider">
                {lang === 'hi' ? 'जनभावना संकेतक' : 'Sentiment Legend'}
              </span>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-3 h-3 rounded-full bg-red-600 shrink-0"></span>
                <span>{t.mapLegendNegative}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0"></span>
                <span>{t.mapLegendMixed}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-3 h-3 rounded-full bg-emerald-600 shrink-0"></span>
                <span>{t.mapLegendPositive}</span>
              </div>
              <div className="pt-1 border-t border-gray-200 text-[10px] text-gray-500">
                Bubble radius = Grievance report volume
              </div>
            </div>

            {/* Map View Toggle: Leaflet vs Schematic Grid */}
            {viewMode === 'leaflet' ? (
              <div
                ref={mapContainerRef}
                className="w-full h-[520px] rounded border border-gray-200 z-10"
              />
            ) : (
              /* Schematic Grid View of Labelled Circles */
              <div className="w-full h-[520px] bg-[#F8F9FA] rounded border border-gray-200 p-6 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                    {lang === 'hi' ? 'पटना नगर निगम: 12 प्रशासनिक वार्ड क्लस्टर' : 'Patna Municipal Corp: 12 Administrative Ward Clusters'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {mockWardStats.map((ward) => {
                      const colorBg =
                        ward.sentiment === 'negative'
                          ? 'bg-red-50 border-red-500 text-red-900'
                          : ward.sentiment === 'mixed'
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'bg-emerald-50 border-emerald-500 text-emerald-900';

                      const dotColor =
                        ward.sentiment === 'negative'
                          ? 'bg-red-600'
                          : ward.sentiment === 'mixed'
                          ? 'bg-amber-500'
                          : 'bg-emerald-600';

                      const isSelected = selectedWard.wardNumber === ward.wardNumber;

                      return (
                        <div
                          key={ward.wardNumber}
                          onClick={() => setSelectedWard(ward)}
                          className={`p-3 rounded-lg border-2 cursor-pointer transition-all flex flex-col justify-between h-[105px] shadow-xs ${colorBg} ${
                            isSelected ? 'ring-2 ring-[#002046] scale-102 shadow-md' : 'hover:border-gray-600'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs">Ward {ward.wardNumber}</span>
                            <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`}></span>
                          </div>
                          <div>
                            <div className="text-lg font-black">{ward.reportVolume}</div>
                            <div className="text-[10px] text-gray-600 truncate">{ward.wardName}</div>
                          </div>
                          <div className="text-[9.5px] font-bold text-red-700">
                            {ward.overdueIssues} overdue
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="text-xs text-gray-500 bg-white p-2 rounded border border-gray-300">
                  Click any schematic ward circle to view its detailed breakdown on the right panel.
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Ranked List of Wards + Selected Ward Dossier (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          
          {/* Selected Ward Quick Dossier */}
          {selectedWard && (
            <div className="bg-white rounded-lg border-2 border-[#002046] p-3.5 shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <h3 className="font-bold text-sm text-[#002046]">
                    Ward {selectedWard.wardNumber}: {selectedWard.wardName}
                  </h3>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  selectedWard.sentiment === 'negative'
                    ? 'bg-red-600 text-white'
                    : selectedWard.sentiment === 'mixed'
                    ? 'bg-amber-600 text-white'
                    : 'bg-emerald-600 text-white'
                }`}>
                  {selectedWard.sentiment.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 my-2 text-xs">
                <div className="bg-[#F0F2F5] p-2 rounded">
                  <div className="text-gray-500 text-[10px]">Total Reports</div>
                  <div className="text-lg font-extrabold text-gray-900">{selectedWard.reportVolume}</div>
                </div>
                <div className="bg-red-50 border border-red-200 p-2 rounded">
                  <div className="text-red-700 text-[10px] font-bold">Overdue SLA</div>
                  <div className="text-lg font-extrabold text-red-700">{selectedWard.overdueIssues}</div>
                </div>
              </div>

              <div className="text-xs text-gray-700 mb-2">
                <div><strong>Administrative Zone:</strong> {selectedWard.zone}</div>
                <div><strong>Top Grievance Category:</strong> {selectedWard.topCategory}</div>
              </div>

              <button
                type="button"
                onClick={() => handleCenterWard(selectedWard)}
                className="w-full py-1.5 bg-[#002046] text-white text-xs font-bold rounded hover:bg-[#1B365D] flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.viewOnMap}</span>
              </button>
            </div>
          )}

          {/* Ranked List of Wards beside Map */}
          <div className="bg-white rounded-lg border border-gray-300 p-3.5 shadow-xs flex flex-col">
            <h3 className="text-xs font-bold text-[#002046] uppercase tracking-wider mb-2 pb-2 border-b border-gray-200">
              {t.mapRankedWards}
            </h3>

            <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1">
              {mockWardStats
                .slice()
                .sort((a, b) => b.reportVolume - a.reportVolume)
                .map((ward, idx) => {
                  const isNegative = ward.sentiment === 'negative';
                  const isMixed = ward.sentiment === 'mixed';
                  const dotColor = isNegative ? 'bg-red-600' : isMixed ? 'bg-amber-500' : 'bg-emerald-600';

                  return (
                    <div
                      key={ward.wardNumber}
                      onClick={() => handleCenterWard(ward)}
                      className={`p-2 rounded border cursor-pointer transition-colors flex items-center justify-between text-xs ${
                        selectedWard?.wardNumber === ward.wardNumber
                          ? 'bg-blue-50 border-[#002046] font-bold'
                          : 'bg-white border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-800 flex items-center justify-center font-mono font-bold text-[10px]">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-gray-900 text-xs">
                            Ward {ward.wardNumber}
                          </div>
                          <div className="text-[10px] text-gray-500 truncate max-w-[130px]">
                            {ward.wardName}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-right">
                        <div>
                          <div className="font-bold text-gray-900">
                            {ward.reportVolume}
                          </div>
                          <div className="text-[10px] text-red-600 font-semibold">
                            {ward.overdueIssues} {lang === 'hi' ? 'अतिदेय' : 'overdue'}
                          </div>
                        </div>
                        <span className={`w-2.5 h-2.5 rounded-full ${dotColor} shrink-0`}></span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
