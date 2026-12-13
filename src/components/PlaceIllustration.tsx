import React from 'react';
import { ConquestStatus, IconKey } from '../data/types';

export function resolveDestinationIcon(params: {
  icon?: IconKey;
  continent?: string;
  category?: string;
}): IconKey {
  if (params.icon) return params.icon;
  if (params.category === 'museum') return 'museum';
  if (params.category === 'market') return 'market';
  if (params.category === 'park') return 'park';
  if (params.category === 'vibe') return 'music';
  if (params.continent === '中東・アフリカ') return 'safari';
  if (params.continent === '中南米') return 'mountain';
  if (params.continent === 'オセアニア') return 'beach';
  if (params.continent === 'アジア') return 'torii';
  if (params.continent === 'ヨーロッパ') return 'castle';
  return 'compass';
}

interface PlaceGlyphSvgProps {
  icon: IconKey;
  size?: number;
  stroke?: string;
  accent?: string;
}

export const PlaceGlyphSvg: React.FC<PlaceGlyphSvgProps> = ({
  icon,
  size = 16,
  stroke = '#1E242B',
  accent = '#D97706',
}) => {
  const common = {
    fill: 'none',
    stroke,
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {icon === 'bigben' && (
        <g {...common}>
          <path d="M9 21V9.5L12 3l3 6.5V21" />
          <path d="M8 21h8" />
          <circle cx="12" cy="11.5" r="2" fill={accent} fillOpacity={0.25} />
          <path d="M12 10.6v1l.7.5" />
          <path d="M9.5 16.5v4.5M14.5 16.5v4.5" />
        </g>
      )}
      {icon === 'bridge' && (
        <g {...common}>
          <path d="M3 16h18" />
          <path d="M7 20V8l1.5-2.5L10 8v12M14 20V8l1.5-2.5L17 8v12" />
          <path d="M3 12c2.5 0 3.5-2.5 4-4m3 2c1.5 2 2.5 2 4 0m3-2c.5 1.5 1.5 4 4 4" />
          <path d="M3 19c2 .8 4-.8 6 0s4-.8 6 0 4-.8 6 0" stroke={accent} strokeWidth={1.4} />
        </g>
      )}
      {icon === 'ferris' && (
        <g {...common}>
          <circle cx="12" cy="10.5" r="6.8" />
          <circle cx="12" cy="10.5" r="1.4" fill={accent} />
          <path d="M12 3.7v13.6M5.2 10.5h13.6M7.2 5.7l9.6 9.6M16.8 5.7l-9.6 9.6" strokeWidth={1.25} />
          <path d="M9 21l3-6 3 6" />
        </g>
      )}
      {icon === 'eiffel' && (
        <g {...common}>
          <path d="M12 2.5v3" />
          <path d="M10.8 5.5c-.4 5.5-2 10.5-4.8 15.5h3.2a2.8 2.8 0 0 1 5.6 0H18c-2.8-5-4.4-10-4.8-15.5z" />
          <path d="M9.2 14.5h5.6M10.1 10.2h3.8" stroke={accent} />
        </g>
      )}
      {icon === 'museum' && (
        <g {...common}>
          <path d="M3 9l9-5 9 5H3z" fill={accent} fillOpacity={0.18} />
          <path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9" />
          <path d="M3 18h18M2.5 20.5h19" />
        </g>
      )}
      {icon === 'colosseum' && (
        <g {...common}>
          <path d="M4 19V11c0-3 3.5-5 8-5s8 2 8 5v8H4z" />
          <path d="M4 12.5h16M4 16h16" strokeWidth={1.3} />
          <path d="M8 19v-2.2a1 1 0 0 1 2 0V19m2 0v-2.2a1 1 0 0 1 2 0V19m2 0v-2.2a1 1 0 0 1 2 0V19" />
          <path d="M14 6.5L18 4.5" stroke={accent} />
        </g>
      )}
      {icon === 'cathedral' && (
        <g {...common}>
          <path d="M6 20V8l2-4 2 4v12M14 20V8l2-4 2 4v12" />
          <path d="M10 12h4v8h-4z" />
          <circle cx="12" cy="14.8" r="1.4" stroke={accent} />
          <path d="M4 20h16" />
        </g>
      )}
      {icon === 'castle' && (
        <g {...common}>
          <path d="M5 20v-8h14v8H5z" />
          <path d="M5 12V7l2-3 2 3v5M15 12V7l2-3 2 3v5M10 12V8.5L12 5l2 3.5V12" />
          <path d="M10.5 20v-3a1.5 1.5 0 0 1 3 0v3" fill={accent} fillOpacity={0.3} />
        </g>
      )}
      {icon === 'canal' && (
        <g {...common}>
          <path d="M5 14V7l2.5-2.5L10 7v7M10 14V8l2.5-2.5L15 8v6M15 14V7l2.5-2.5L20 7v7" />
          <path d="M3 14h18" />
          <path d="M3.5 17.5c2 1 3.5-1 5.5 0s3.5-1 5.5 0 3.5-1 6 0" stroke={accent} />
          <path d="M4.5 20.5c2 1 3.5-1 5.5 0s3.5-1 5.5 0 3.5-1 5 0" stroke={accent} strokeWidth={1.3} />
        </g>
      )}
      {icon === 'windmill' && (
        <g {...common}>
          <path d="M9 20l1.2-10h3.6L15 20H9z" />
          <path d="M10.5 10l1.5-2 1.5 2" />
          <path d="M6.5 4.5l11 11M17.5 4.5l-11 11" stroke={accent} strokeWidth={1.9} />
          <circle cx="12" cy="10" r="1.2" fill={stroke} />
        </g>
      )}
      {icon === 'mountain' && (
        <g {...common}>
          <path d="M2.5 19L9 7l4.2 7 2.8-4 5.5 9H2.5z" />
          <path d="M6.8 11l2.2 1.4 2.1-1.3" stroke={accent} />
          <circle cx="18" cy="5.5" r="1.5" fill={accent} stroke="none" />
        </g>
      )}
      {icon === 'waterfall' && (
        <g {...common}>
          <path d="M4 5h8v11M9 5v11M13 8h6v8" />
          <path d="M3 19c2 .8 4-.8 6 0s4-.8 6 0 4-.8 6 0" stroke={accent} />
          <path d="M6 16.2c.6.8 1.4.8 2 0m3 0c.6.8 1.4.8 2 0" stroke={accent} strokeWidth={1.4} />
        </g>
      )}
      {icon === 'bluedome' && (
        <g {...common}>
          <path d="M12 3v3M10.8 4.2h2.4" />
          <path d="M6 13a6 6 0 0 1 12 0z" fill={accent} fillOpacity={0.32} />
          <path d="M5 13h14v5H5z" />
          <path d="M10.5 18v-2.2a1.5 1.5 0 0 1 3 0V18" />
          <path d="M3 20.5c2.2.8 4-.8 6 0s4-.8 6 0 4-.8 6 0" stroke={accent} />
        </g>
      )}
      {icon === 'beach' && (
        <g {...common}>
          <circle cx="17.5" cy="6.5" r="2.2" fill={accent} stroke={accent} />
          <path d="M9.5 18c-.2-4.5 1-8.5 2.5-11.5" />
          <path d="M12 6.5c-2.8-1-5.2 0-6.5 2m6.5-2c2.5-1.5 5-.8 6.2 1m-6.2-1c-2.5 1.2-3.5 3-3.8 4.8" />
          <path d="M3 19.5c2.5 1 4.5-1 7 0s4.5-1 7 0 2.5-.5 4 0" stroke={accent} />
        </g>
      )}
      {icon === 'wine' && (
        <g {...common}>
          <path d="M7.5 4h9v4.5a4.5 4.5 0 0 1-9 0V4z" />
          <path d="M8 9.2h8" stroke={accent} />
          <path d="M12 13v7M8.5 20h7" />
        </g>
      )}
      {icon === 'moorish' && (
        <g {...common}>
          <path d="M5 20V6h14v14H5z" />
          <path d="M9.5 20v-4.2a3.2 3.2 0 1 1 5 0V20" fill={accent} fillOpacity={0.22} />
          <path d="M5 9.5h14" strokeDasharray="2 2" strokeWidth={1.3} />
        </g>
      )}
      {icon === 'aurora' && (
        <g {...common}>
          <path d="M3.5 8.5c2.5-3 4.5 2.5 7.5-1s4.5 2 9.5-2" stroke={accent} strokeWidth={2} />
          <path d="M5 12c2.5-2 4.5 1.8 7-.6s4 1.6 7-1" stroke={accent} strokeWidth={1.3} />
          <path d="M7 20l2-4.5L11 20M13.5 20l2-5.5L17.5 20" />
          <path d="M3 20h18" />
        </g>
      )}
      {icon === 'thermal' && (
        <g {...common}>
          <path d="M8 10c0-1.5 1.5-2 1.5-3.5S8 4.5 8 3.5M12 10c0-1.5 1.5-2 1.5-3.5S12 4.5 12 3.5M16 10c0-1.5 1.5-2 1.5-3.5S16 4.5 16 3.5" stroke={accent} />
          <path d="M4 15.5c2.5 1 4-1 6.5 0s4-1 6.5 0 2-.5 3 0" />
          <path d="M5 19c2.5 1 4-1 6.5 0s4-1 6.5 0" />
        </g>
      )}
      {icon === 'mosque' && (
        <g {...common}>
          <path d="M5 20V9m14 11V9" />
          <path d="M4 9l1-2 1 2M18 9l1-2 1 2" stroke={accent} />
          <path d="M8 14c0-3 4-5.5 4-5.5s4 2.5 4 5.5v6H8v-6z" fill={accent} fillOpacity={0.2} />
          <path d="M12 5.5v3" />
          <path d="M4 20h16" />
        </g>
      )}
      {icon === 'pyramid' && (
        <g {...common}>
          <path d="M3 19L9.5 7l6.5 12H3z" fill={accent} fillOpacity={0.18} />
          <path d="M13 19l4.5-8 4.5 8H13z" />
          <circle cx="17.5" cy="5.5" r="1.7" fill={accent} stroke="none" />
        </g>
      )}
      {icon === 'liberty' && (
        <g {...common}>
          <path d="M8.5 20l1-8h5l1 8h-7z" />
          <path d="M7.5 12l2-3h5l2 3" />
          <path d="M12 6V4M9.5 7L8 5M14.5 7L16 5" stroke={accent} />
          <path d="M6.5 15L5.5 7" />
          <circle cx="5.5" cy="5.5" r="1.2" fill={accent} stroke="none" />
        </g>
      )}
      {icon === 'canyon' && (
        <g {...common}>
          <path d="M3 19l2-8h3.5l1.5 8M13.5 19l1-10h4l2 10" fill={accent} fillOpacity={0.18} />
          <path d="M2.5 19h19" />
          <circle cx="10.5" cy="6" r="2" stroke={accent} />
        </g>
      )}
      {icon === 'torii' && (
        <g {...common}>
          <path d="M4 6.5c4.5 1.2 11.5 1.2 16 0" strokeWidth={2.1} />
          <path d="M5.5 10.5h13" stroke={accent} />
          <path d="M7.5 7v13M16.5 7v13M12 7.2V10.5" />
        </g>
      )}
      {icon === 'crown' && (
        <g {...common}>
          <path d="M4 17l1.5-8.5 4.5 4 2-6 2 6 4.5-4L20 17H4z" fill={accent} fillOpacity={0.22} />
          <path d="M5 19.5h14" />
        </g>
      )}
      {icon === 'park' && (
        <g {...common}>
          <circle cx="9.5" cy="9" r="4" fill={accent} fillOpacity={0.2} />
          <circle cx="15" cy="10.5" r="3.2" />
          <path d="M9.5 13v7M15 13.7V20M4 20h16" />
        </g>
      )}
      {icon === 'market' && (
        <g {...common}>
          <path d="M4 9l1.5-4h13L20 9" />
          <path d="M4 9a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0" stroke={accent} />
          <path d="M5.5 10.5V19h13v-8.5" />
          <path d="M9.5 19v-4.5h5V19" />
        </g>
      )}
      {icon === 'train' && (
        <g {...common}>
          <rect x="6" y="4" width="12" height="12" rx="3" fill={accent} fillOpacity={0.16} />
          <path d="M6 10.5h12" />
          <circle cx="9" cy="13.5" r="0.9" fill={stroke} />
          <circle cx="15" cy="13.5" r="0.9" fill={stroke} />
          <path d="M8 16l-2 4M16 16l2 4M7.5 18.5h9" />
        </g>
      )}
      {icon === 'safari' && (
        <g {...common}>
          <circle cx="17.5" cy="6.5" r="2.2" fill={accent} stroke="none" />
          <path d="M6 19v-4.5c0-1.5 1-2.5 2.5-2.5H13l1.2-4.8 1.8-.4-.5 1.8" />
          <path d="M8.5 19v-3.5M12.5 19v-3.5M4 19h16" />
        </g>
      )}
      {icon === 'music' && (
        <g {...common}>
          <circle cx="7.5" cy="17.5" r="2.5" fill={accent} fillOpacity={0.3} />
          <circle cx="16.5" cy="15.5" r="2.5" fill={accent} fillOpacity={0.3} />
          <path d="M10 17.5V6l9-2v11.5M10 9.5l9-2" />
        </g>
      )}
      {icon === 'compass' && (
        <g {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" fill={accent} fillOpacity={0.35} />
          <circle cx="12" cy="12" r="0.8" fill={stroke} />
        </g>
      )}
    </svg>
  );
};

export const PlaceIllustrationBadge: React.FC<{
  icon: IconKey;
  status: ConquestStatus;
  size?: number;
}> = ({ icon, status, size = 44 }) => {
  const palette =
    status === 'both'
      ? { bg: '#F3ECFE', border: '#CBB4FA', stroke: '#6D28D9', accent: '#F59E0B' }
      : status === 'kaori'
        ? { bg: '#FDECEE', border: '#F6B8C1', stroke: '#C9354A', accent: '#E1495E' }
        : status === 'me'
          ? { bg: '#EAF3FE', border: '#B2D1F9', stroke: '#1D64CC', accent: '#2B7AE8' }
          : { bg: '#F7F4EC', border: '#D3CBB9', stroke: '#1E242B', accent: '#D97706' };

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        background: palette.bg,
        border: `1.5px solid ${palette.border}`,
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      <PlaceGlyphSvg
        icon={icon}
        size={Math.round(size * 0.56)}
        stroke={palette.stroke}
        accent={palette.accent}
      />
    </div>
  );
};
