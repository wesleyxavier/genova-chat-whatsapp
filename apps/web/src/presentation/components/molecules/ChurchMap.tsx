import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface ChurchMapProps {
  churchName: string;
  street: string;
  city: string;
  mapsUrl: string;
  latitude?: number | null;
  longitude?: number | null;
  openMapsLabel: string;
}

const PIN_ICON_HTML = `
  <div style="display:flex;flex-direction:column;align-items:center;gap:4px;transform:translateY(-14px);">
    <span style="
      background:#1C1917;
      color:#FFFFFF;
      font-size:11px;
      font-weight:700;
      padding:3px 9px;
      border-radius:9999px;
      white-space:nowrap;
      box-shadow:0 4px 10px rgba(28,25,23,0.28);
    ">IPB Jardim Alvorada</span>
    <div style="
      width:30px;
      height:30px;
      border-radius:50% 50% 50% 0;
      background:linear-gradient(145deg,#C2410C 0%,#9A3412 100%);
      transform:rotate(-45deg);
      display:flex;
      align-items:center;
      justify-content:center;
      border:2.5px solid #FFFFFF;
      box-shadow:0 6px 14px rgba(154,52,18,0.35);
    ">
      <span style="
        width:9px;
        height:9px;
        border-radius:9999px;
        background:#FFFFFF;
        transform:rotate(45deg);
        display:block;
      "></span>
    </div>
  </div>
`;

export function ChurchMap({
  churchName,
  street,
  city,
  mapsUrl,
  latitude,
  longitude,
  openMapsLabel,
}: ChurchMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasCoords =
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !hasCoords) {
      return;
    }

    const map = L.map(container, {
      center: [latitude, longitude],
      zoom: 16,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const icon = L.divIcon({
      className: 'church-map-pin',
      html: PIN_ICON_HTML,
      iconSize: [140, 60],
      iconAnchor: [70, 56],
      popupAnchor: [0, -56],
    });

    const marker = L.marker([latitude, longitude], {
      icon,
      title: `${churchName} — ${street}`,
    }).addTo(map);

    marker.on('click', () => {
      window.open(mapsUrl, '_blank', 'noopener,noreferrer');
    });

    return () => {
      map.remove();
    };
  }, [hasCoords, latitude, longitude, mapsUrl, churchName, street]);

  if (!hasCoords) {
    return null;
  }

  return (
    <div className="relative z-0 isolate mt-5 overflow-hidden rounded-2xl border border-[#E5DEC9] bg-[#EFE9DC]">
      <div
        ref={containerRef}
        className="h-[220px] w-full sm:h-[250px]"
        aria-label={`${churchName} — ${street}, ${city}`}
      />
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="sr-only"
      >
        {openMapsLabel}
      </a>
    </div>
  );
}
