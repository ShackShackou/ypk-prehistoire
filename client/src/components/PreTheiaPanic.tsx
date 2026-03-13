import React, { useEffect } from 'react';

export const PreTheiaPanic = () => {
    return (
        <svg x="-300" y="-120" width="600" height="600" viewBox="0 0 250 250" style={{ overflow: 'visible' }}>
            <defs>
                <radialGradient id="comet-glow-panic" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF" stopOpacity="1" />
                    <stop offset="40%" stopColor="#FFFF00" stopOpacity="0.9" />
                    <stop offset="70%" stopColor="#FF4500" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#8B0000" stopOpacity="0" />
                </radialGradient>

                <filter id="shake-filter-panic">
                    <feMerge><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>

            {/* Sky & Comet Background */}
            <rect x="-250" y="-250" width="750" height="750" fill="#2A0800" opacity="0.9">
                <animate attributeName="fill" values="#2A0800;#FF4500;#FFF" dur="4.2s" begin="0s" fill="freeze" />
            </rect>

            {/* Ground */}
            <rect x="-250" y="200" width="750" height="350" fill="#000" />

            <g id="speedlines-bg">
                <rect x="250" y="30" width="100" height="2" fill="#B4B4AF" rx="1">
                    <animate attributeName="x" values="250;-400" dur="0.35s" begin="0.1s" repeatCount="indefinite" />
                </rect>
                <rect x="250" y="90" width="150" height="4" fill="#EBECEB" rx="2" opacity="0.6">
                    <animate attributeName="x" values="250;-500" dur="0.45s" begin="0.3s" repeatCount="indefinite" />
                </rect>
                <rect x="250" y="150" width="70" height="2" fill="#777776" rx="1">
                    <animate attributeName="x" values="250;-300" dur="0.3s" begin="0s" repeatCount="indefinite" />
                </rect>
                <rect x="250" y="220" width="180" height="3" fill="#B4B4AF" rx="1.5">
                    <animate attributeName="x" values="250;-450" dur="0.4s" begin="0.2s" repeatCount="indefinite" />
                </rect>
            </g>

            {/* Giant Comet Approaching */}
            <g>
                <circle cx="350" cy="-150" r="10" fill="url(#comet-glow-panic)">
                    <animate attributeName="cx" values="350;0" dur="4.2s" begin="0s" fill="freeze" />
                    <animate attributeName="cy" values="-150;200" dur="4.2s" begin="0s" fill="freeze" />
                    <animate attributeName="r" values="10;600" dur="4.2s" begin="0s" fill="freeze" />
                </circle>
            </g>

            <g filter="url(#shake-filter-panic)">
                <animate attributeName="opacity" values="1;1;0" dur="4.5s" keyTimes="0;0.9;1" begin="0s" fill="freeze" />

                {/* SVG DINO RIDER EMBEDDED RAW (SVG 4 converted logic) */}
                <g style={{ animation: "dino-bounce 0.25s ease-in-out infinite both", transformOrigin: "125px 150px" }}>
                    <style dangerouslySetInnerHTML={{
                        __html: `
                        @keyframes dino-bounce { 0%, 100% { transform: translateY(0) scaleY(1); } 50% { transform: translateY(-4px) scaleY(0.98); } }
                        @keyframes dino-run-fr { 0%, 100% { transform: rotate(-35deg) translateX(-5px); } 50% { transform: rotate(35deg) translateX(5px); } }
                        @keyframes dino-run-br { 0%, 100% { transform: rotate(35deg) translateX(5px); } 50% { transform: rotate(-35deg) translateX(-5px); } }
                        @keyframes rider-bounce { 0%, 100% { transform: matrix(0.55, 0, 0, 0.55, 30, 0) rotate(5deg); } 50% { transform: matrix(0.55, 0, 0, 0.55, 30, -5) rotate(2deg); } }
                        @keyframes panic-head { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(-15deg); } }
                    `}} />

                    {/* Background Arm */}
                    <path d="M 160,140 C 170,135 180,145 185,155 L 182,158" fill="none" stroke="#21867A" strokeWidth="5" strokeLinecap="round" />

                    {/* Background Leg */}
                    <path d="M 95,175 C 115,170 125,185 110,205 L 105,225 L 120,230 L 125,235 L 100,235 L 95,205 C 85,195 85,185 95,175 Z" fill="#21867A" stroke="#1A1A18" strokeWidth="1.5" strokeLinejoin="round" style={{ animation: "dino-run-br 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) infinite", transformOrigin: "105px 175px" }} />

                    {/* Dinosaur Body & Head Top */}
                    <path d="M 50,185 C 60,195 80,185 100,180 C 130,170 140,165 145,140 C 150,110 160,105 185,105 C 200,105 215,110 220,120 L 210,125 C 190,123 185,130 180,145 C 175,155 160,190 140,200 C 110,210 70,205 30,195 L 40,185 Z" fill="#2A9D8F" stroke="#1A1A18" strokeWidth="2" strokeLinejoin="round" />

                    {/* Mouth Inside */}
                    <path d="M 180,145 C 195,125 205,123 210,125 L 215,138 C 200,142 190,145 180,145 Z" fill="#FF5252" stroke="#1A1A18" strokeWidth="1.5" />

                    {/* Lower Jaw */}
                    <path d="M 175,145 C 195,145 210,140 215,138 L 220,142 C 205,152 185,150 175,145 Z" fill="#2A9D8F" stroke="#1A1A18" strokeWidth="1.5" strokeLinejoin="round" />

                    <ellipse cx="195" cy="112" rx="6" ry="8" fill="#FFF" stroke="#1A1A18" strokeWidth="1" />
                    <circle cx="197" cy="112" r="2.5" fill="#000" />

                    <path d="M 115,165 C 120,150 135,143 145,143 L 150,150 C 135,150 120,160 122,170 Z" fill="#FFC107" stroke="#1A1A18" strokeWidth="1.5" />

                    <path d="M 155,145 C 165,145 175,150 180,160 L 178,162" fill="none" stroke="#2A9D8F" strokeWidth="5.5" strokeLinecap="round" />

                    <path d="M 125,175 C 145,170 155,185 140,205 L 135,225 L 150,230 L 155,235 L 130,235 L 125,205 C 115,195 115,185 125,175 Z" fill="#2A9D8F" stroke="#1A1A18" strokeWidth="1.5" strokeLinejoin="round" style={{ animation: "dino-run-fr 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) infinite", transformOrigin: "135px 175px" }} />
                </g>

                {/* Robot Rider Scale wrapper */}
                <g style={{ animation: "rider-bounce 0.25s ease-in-out infinite both", transformOrigin: "125px 125px" }}>
                    {/* Head */}
                    <g style={{ animation: "panic-head 0.2s ease-in-out infinite both", transformOrigin: "110px 55px" }}>
                        <path d="M 91.49,52.11 L 99.12,41.31 C 100.65,39.31 102.88,38.91 106.03,38.51 L 144.02,34.41 C 151.22,33.71 153.78,35.01 155.2,40.61 L 157.95,53.91 C 158.87,58.91 157.75,62.61 153.11,66.31 L 147.89,70.11 L 142.28,71.21 L 141.77,72.81 L 137.23,74.51 L 118.62,76.71 L 115.27,79.41 L 104.72,76.41 C 99.01,77.31 96.06,75.91 94.54,70.01 L 91.49,58.61 C 90.78,56.21 90.27,54.51 91.49,52.11 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
                        <path d="M 105.22,40.71 L 144.73,36.01 C 150.24,35.41 152.37,37.21 153.49,42.01 L 156.15,54.71 C 157.17,59.81 154.62,62.61 149.01,63.61 L 110.92,68.21 C 106.08,68.81 103.82,66.31 102.4,60.01 L 100.47,48.91 C 99.66,43.91 101.28,41.21 105.22,40.71 Z" fill="#2F302C" stroke="black" strokeWidth="0.7" />
                        <path d="M 115.88,60.31 C 121.01,59.71 122.63,55.51 122.02,51.71 C 121.31,47.61 118.06,45.51 114.71,46.11 C 110.17,46.91 108.45,50.11 108.75,53.81 C 109.16,57.61 112.42,60.71 115.88,60.31 Z" fill="#FFF" stroke="#B4B4AF" strokeWidth="0.9" />
                        <path d="M 143.11,56.61 C 148.24,56.01 149.16,51.71 148.55,48.41 C 147.73,44.51 144.68,42.61 141.33,43.21 C 137.18,44.01 135.76,47.21 136.17,50.61 C 136.68,54.21 139.63,57.01 143.11,56.61 Z" fill="#FFF" stroke="#B4B4AF" strokeWidth="0.9" />
                    </g>
                    {/* Body */}
                    <path d="M 112.73,157.21 C 116.97,158.11 117.99,158.01 122.72,158.21 L 132.87,158.11 L 143.92,156.81 C 147.37,156.31 152.88,156.01 152.98,152.91 C 151.56,144.21 152.78,135.11 157.9,128.61 C 161.95,124.41 161.95,114.01 161.95,109.61 C 161.95,106.21 160.03,105.21 158.41,100.31 C 155.95,93.21 156.76,81.91 150.36,79.91 C 147.72,79.01 146.29,79.11 143.24,79.31 L 132.19,78.61 L 111.21,81.81 C 107.35,82.21 105.22,82.91 103.7,84.31 C 100.95,86.91 101.46,87.71 99.63,87.71 L 97.17,87.81 L 92.72,82.11 L 83.28,67.01 L 79.13,60.61 L 77.71,58.01 L 77.91,57.01 L 63.97,31.26 C 63.16,29.76 61.83,29.86 60.01,30.56 L 51.17,35.11 C 48.81,36.41 48.2,37.61 49.12,39.81 C 51.17,45.11 58.98,59.71 62.13,65.01 C 63.36,66.91 64.38,66.21 65.2,67.81 L 77.1,88.01 C 77.71,89.21 76.49,89.91 76.89,91.51 C 77.3,93.11 81.16,99.21 82.98,101.41 C 86.13,104.91 90.88,105.01 94.33,103.01 C 95.15,102.61 96.07,103.71 96.17,105.11 C 95.76,108.91 95.05,111.91 96.68,118.71 C 98.4,125.61 99.93,129.61 103.98,133.21 C 110.48,138.91 110.18,147.21 109.36,154.11 C 109.06,156.01 110.18,156.61 112.73,157.21 Z" fill="#EBECEB" stroke="black" strokeWidth="0.9" />
                    <path d="M 100.04,103.81 L 95.66,102.61 L 96.68,99.01 C 97.8,95.21 96.58,91.81 93.43,86.11 L 95.97,87.11 L 98.33,87.31 C 100.79,87.31 101.71,88.21 102.73,91.21 C 105.68,99.41 103.65,111.61 98.82,114.91 C 96.27,116.71 96.07,112.71 96.07,106.01 L 100.04,103.81 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
                    <path d="M 112.19,230.76 L 111.51,226.9 C 111.14,225.06 110.37,224.26 108.16,224.68 L 100.03,226.51 L 91.37,225.81 C 89.99,225.71 89.08,226.21 88.06,227.61 L 82.82,237.76 C 81.67,240.23 81.97,241.61 83.47,241.81 L 97.41,243.56 L 110.52,233.69 C 111.91,232.7 112.4,232.09 112.19,230.76 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
                </g>
            </g>

            <g id="speedlines-fg">
                <rect x="250" y="50" width="120" height="3" fill="#EBECEB" rx="1.5">
                    <animate attributeName="x" values="250;-500" dur="0.35s" begin="0.15s" repeatCount="indefinite" />
                </rect>
                <rect x="250" y="180" width="90" height="2" fill="#777776" rx="1">
                    <animate attributeName="x" values="250;-400" dur="0.5s" begin="0.25s" repeatCount="indefinite" />
                </rect>
            </g>
        </svg>
    );
};
