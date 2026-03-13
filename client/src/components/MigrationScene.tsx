import React, { useState } from 'react';

// Migration routes data — Out of Africa routes for Homo sapiens
const migrationRoutes = [
    {
        id: 'africa-origin', label: 'Apparition Sapiens (Afrique)', date: '~300 000 ans',
        x: 520, y: 280, color: '#FFD700', description: 'Sapiens évolue sur son continent d\'origine (ex: Jebel Irhoud).',
    },
    {
        id: 'out-of-africa-2', label: 'Out of Africa 2', date: '~70 000 ans',
        x: 570, y: 220, color: '#FF4500', description: 'La sortie majeure et définitive d\'Afrique via le Moyen-Orient.',
    },
    {
        id: 'australia', label: 'Asie du Sud & Australie', date: '~65 000 à 50 000 ans',
        x: 720, y: 320, color: '#A855F7', description: 'Migration côtière rapide vers l\'Est jusqu\'au supercontinent Sahul (Australie).',
    },
    {
        id: 'europe', label: 'Arrivée en Europe', date: '~45 000 ans',
        x: 480, y: 180, color: '#00FF64', description: 'Sapiens pénètre en Europe et rencontre Néandertal.',
    },
    {
        id: 'asia', label: 'Asie de l\'Est & Sibérie', date: '~40 000 à 30 000 ans',
        x: 730, y: 170, color: '#00F0FF', description: 'Adaptation progressive aux environnements froids de la Sibérie.',
    },
    {
        id: 'beringia-americas', label: 'Béringie & Amériques', date: '~20 000 à 15 000 ans',
        x: 240, y: 200, color: '#FF6B6B', description: 'Traversée du pont terrestre béringien et colonisation des Amériques.',
    }
];

const CONTINENTS = `
  M 430 180 Q 440 160 460 155 Q 480 150 490 155 Q 510 165 520 165 Q 530 170 535 175
  Q 530 185 520 195 Q 510 200 505 210 Q 500 220 490 230 Q 485 240 475 240
  Q 465 235 460 220 Q 450 210 440 200 Q 435 190 430 180 Z
  M 435 245 Q 450 240 470 245 Q 490 250 510 260 Q 530 275 540 290
  Q 545 310 540 330 Q 530 345 510 350 Q 490 345 475 340 Q 455 330 445 310
  Q 435 290 430 270 Q 432 255 435 245 Z
  M 550 200 Q 570 185 600 180 Q 630 175 660 180 Q 700 190 740 200
  Q 760 210 770 220 Q 780 235 775 250 Q 760 260 740 255 Q 720 245 700 240
  Q 680 235 660 230 Q 640 225 620 220 Q 600 215 580 210 Q 560 205 550 200 Z
  M 760 320 Q 780 310 800 315 Q 820 325 825 345 Q 820 370 800 375
  Q 780 370 770 355 Q 762 340 760 320 Z
  M 150 160 Q 170 150 200 140 Q 230 135 260 140 Q 280 145 290 155
  Q 295 170 290 185 Q 280 200 265 210 Q 250 215 240 205 Q 230 195 220 185
  Q 200 175 180 170 Q 160 168 150 160 Z
  M 230 230 Q 250 220 270 225 Q 285 235 290 250 Q 295 270 290 290
  Q 280 310 270 330 Q 260 350 250 370 Q 245 380 240 375 Q 235 360 230 340
  Q 225 310 220 290 Q 218 260 225 240 Q 228 233 230 230 Z
`;

export const MigrationScene = ({ transform, onSelectRoute }: { transform?: string, onSelectRoute: (desc: string | null) => void }) => {
    const [hoveredRoute, setHoveredRoute] = useState<string | null>(null);
    const [selectedRoute, setSelectedRoute] = useState<typeof migrationRoutes[0] | null>(null);

    return (
        <g transform={transform}>
            <defs>
                <filter id="mig-map-glow">
                    <feMerge><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                <radialGradient id="mig-origin-pulse">
                    <stop offset="0%" stopColor="#FFD700" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
                </radialGradient>
            </defs>

            {/* Scale up the map specifically so it fills the infinite canvas pleasantly */}
            <g transform="scale(3)">
                {/* Background Plate (REMOVED) */}

                {/* Ocean background */}
                <rect x="100" y="100" width="800" height="320" fill="rgba(0, 10, 30, 0.5)" rx="8" />

                {/* Grid lines */}
                {Array.from({ length: 16 }, (_, i) => (
                    <line key={`h${i}`} x1="100" y1={120 + i * 20} x2="900" y2={120 + i * 20}
                        stroke="rgba(0, 240, 255, 0.05)" strokeWidth="0.5" />
                ))}
                {Array.from({ length: 40 }, (_, i) => (
                    <line key={`v${i}`} x1={120 + i * 20} y1="100" x2={120 + i * 20} y2="420"
                        stroke="rgba(0, 240, 255, 0.05)" strokeWidth="0.5" />
                ))}

                {/* Continents */}
                <path d={CONTINENTS} fill="rgba(0, 240, 255, 0.06)" stroke="rgba(0, 240, 255, 0.15)" strokeWidth="1" />

                {/* Migration arrows */}
                <g opacity="0.6">
                    {/* Africa to OOA2 */}
                    <path d="M 520 280 Q 545 250 570 220" fill="none" stroke="#FFD700" strokeWidth="2" strokeDasharray="6 3" />
                    {/* OOA2 to Australia */}
                    <path d="M 570 220 Q 645 270 720 320" fill="none" stroke="#A855F7" strokeWidth="1.5" strokeDasharray="6 3" />
                    {/* OOA2 to Europe */}
                    <path d="M 570 220 Q 525 200 480 180" fill="none" stroke="#00FF64" strokeWidth="1.5" strokeDasharray="6 3" />
                    {/* OOA2 to Asia */}
                    <path d="M 570 220 Q 650 195 730 170" fill="none" stroke="#00F0FF" strokeWidth="1.5" strokeDasharray="6 3" />
                    {/* Asia to Americas */}
                    <path d="M 730 170 Q 550 80 240 200" fill="none" stroke="#FF6B6B" strokeWidth="1.5" strokeDasharray="6 3" />
                </g>

                {/* Origin pulse */}
                <circle cx="520" cy="280" r="20" fill="url(#mig-origin-pulse)">
                    <animate attributeName="r" values="15;30;15" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.8;0.2;0.8" dur="3s" repeatCount="indefinite" />
                </circle>

                {/* Route points */}
                {migrationRoutes.map(route => {
                    const isHovered = hoveredRoute === route.id;
                    const isSelected = selectedRoute?.id === route.id;
                    return (
                        <g key={route.id}
                            onMouseEnter={() => setHoveredRoute(route.id)}
                            onMouseLeave={() => setHoveredRoute(null)}
                            onClick={(e) => {
                                e.stopPropagation();
                                const r = isSelected ? null : route;
                                setSelectedRoute(r);
                                onSelectRoute(r ? `${r.label} — ${r.date}\n${r.description}` : null);
                            }}
                            style={{ cursor: 'pointer' }}
                        >
                            {(isHovered || isSelected) && (
                                <circle cx={route.x} cy={route.y} r={12} fill="none" stroke={route.color} strokeWidth="1" opacity="0.4" filter="url(#mig-map-glow)" />
                            )}
                            <circle cx={route.x} cy={route.y} r={isHovered || isSelected ? 6 : 4} fill={route.color} stroke="rgba(0,0,0,0.5)" strokeWidth="1" style={{ transition: 'r 0.2s' }} />
                            <text x={route.x} y={route.y - 10} textAnchor="middle" fontSize="9" fill={route.color} fontWeight={isHovered || isSelected ? 700 : 400} fontFamily="'Inter', sans-serif" opacity={isHovered || isSelected ? 1 : 0.7}>
                                {route.label}
                            </text>
                            {(isHovered || isSelected) && (
                                <text x={route.x} y={route.y + 16} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.8)" fontFamily="monospace">
                                    {route.date}
                                </text>
                            )}
                        </g>
                    );
                })}
            </g>
        </g >
    );
};
