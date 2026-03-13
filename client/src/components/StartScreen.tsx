import { useState, useEffect, useRef, useCallback } from "react";
import { usePerformance, PerformanceMode } from "../contexts/PerformanceContext";

interface StartScreenProps {
    onStart: () => void;
}

// The IntroScreen robot SVG with built-in CSS fart animation
// Using dangerouslySetInnerHTML since the animation uses class toggling
const FART_ROBOT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-5 -5 210 210" fill="none" overflow="visible">
<style>
    @keyframes character-fly {
        0%, 8% { transform: translateY(0px) scale(1); }
        10% { transform: translateY(0px) rotate(-3deg); }
        11% { transform: translateY(0px) rotate(3deg); }
        12% { transform: translateY(0px) rotate(-3deg); }
        13% { transform: translateY(0px) rotate(3deg); }
        14%, 15% { transform: translateY(15px) scaleY(0.85) scaleX(1.1) rotate(0deg); }
        18% { transform: translateY(-80px) scaleY(1.2) scaleX(0.9); }
        40%, 100% { transform: translateY(-2500px) scaleY(1) scaleX(1); }
    }
    @keyframes blur-fart {
        0%, 14% { opacity: 0; transform: scale(0.1) translateY(0); filter: blur(0px); }
        15% { opacity: 1; transform: scale(2) translateY(5px); filter: blur(2px); }
        22% { opacity: 0.8; transform: scale(5) translateY(25px); filter: blur(6px); }
        35%, 100% { opacity: 0; transform: scale(7) translateY(45px); filter: blur(10px); }
    }
    @keyframes puff-left {
        0%, 14% { opacity: 0; transform: translate(0, 0) scale(0.5); }
        16% { opacity: 1; transform: translate(-35px, 15px) scale(1.8); }
        25% { opacity: 0; transform: translate(-65px, 35px) scale(2.5); }
        100% { opacity: 0; }
    }
    @keyframes puff-right {
        0%, 14% { opacity: 0; transform: translate(0, 0) scale(0.5); }
        16% { opacity: 1; transform: translate(35px, 18px) scale(2); }
        26% { opacity: 0; transform: translate(70px, 40px) scale(2.8); }
        100% { opacity: 0; }
    }
    @keyframes shockwave-expand {
        0%, 14% { opacity: 0; transform: scale(0.2); stroke-width: 5px; }
        15% { opacity: 1; transform: scale(1.5); stroke-width: 3px; }
        22% { opacity: 0; transform: scale(6) translateY(5px); stroke-width: 0px; }
        100% { opacity: 0; }
    }
    @keyframes fart-trail {
        0%, 17% { opacity: 0; transform: scaleY(0); }
        18% { opacity: 0.8; transform: scaleY(1); }
        25% { opacity: 0; transform: scaleY(1.5) translateY(20px); }
        100% { opacity: 0; }
    }

    /* Animations only run when .playing is on the wrapper */
    .playing #character { transform-origin: 100px 190px; animation: character-fly 2.5s ease-in-out forwards; }
    .playing #blast-center { transform-origin: 100px 190px; animation: blur-fart 2.5s cubic-bezier(0.1, 0.9, 0.2, 1) forwards; }
    .playing #gas-puff-1 { transform-origin: 100px 190px; animation: puff-left 2.5s cubic-bezier(0.2, 0.8, 0.3, 1) forwards; }
    .playing #gas-puff-2 { transform-origin: 100px 190px; animation: puff-right 2.5s cubic-bezier(0.2, 0.8, 0.3, 1) forwards; animation-delay: 0.05s; }
    .playing #gas-puff-3 { transform-origin: 100px 190px; animation: puff-left 2.5s cubic-bezier(0.2, 0.8, 0.3, 1) forwards; animation-delay: 0.1s; }
    .playing #shockwave { transform-origin: 100px 190px; animation: shockwave-expand 2.5s cubic-bezier(0.1, 0.9, 0.2, 1) forwards; }
    .playing #trail-1, .playing #trail-2, .playing #trail-3 { transform-origin: top center; animation: fart-trail 2.5s linear forwards; }
    .playing #trail-2 { animation-delay: 0.03s; }
    .playing #trail-3 { animation-delay: 0.06s; }
</style>

<g id="fart-fx">
    <ellipse id="shockwave" cx="100" cy="190" rx="20" ry="7" fill="none" stroke="#A8EC46" opacity="0" />
    <path id="trail-1" d="M 90 190 L 85 230 C 80 250 85 260 90 270" fill="none" stroke="#87d656" stroke-width="6" stroke-linecap="round" opacity="0"/>
    <path id="trail-2" d="M 100 190 L 100 240 C 95 260 100 270 105 280" fill="none" stroke="#c0ff4d" stroke-width="8" stroke-linecap="round" opacity="0"/>
    <path id="trail-3" d="M 110 190 L 115 230 C 120 250 115 260 110 270" fill="none" stroke="#6ec83c" stroke-width="5" stroke-linecap="round" opacity="0"/>
    <circle id="blast-center" cx="100" cy="190" r="16" fill="#c0ff4d" opacity="0" />
    <circle id="gas-puff-1" cx="95" cy="192" r="12" fill="#87d656" opacity="0" />
    <circle id="gas-puff-2" cx="106" cy="190" r="14" fill="#a8ec46" opacity="0" />
    <circle id="gas-puff-3" cx="90" cy="188" r="9" fill="#6ec83c" opacity="0" />
</g>

<g id="character">
    <path d="M 63.29,15.49 H 65.67 V 33.18 H 63.91 C 62.15,33.18 61.49,30.12 61.49,23.83 C 61.49,18.74 61.82,15.49 63.29,15.49 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 135.42,15.49 H 136.23 C 138.21,15.49 137.94,20.09 137.94,24.29 C 137.94,28.89 137.32,33.18 136.09,33.18 H 134.33 V 15.49 H 135.42 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 74.53,5.5 H 125.91 C 131.15,5.5 133.96,9.01 133.96,15.31 V 31.31 C 133.96,36.96 129.74,39.92 124.78,39.92 H 75.01 C 69.11,39.92 65.91,36.41 65.91,32.27 V 14.94 C 65.91,8.83 68.71,5.5 74.53,5.5 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 76.91,7.91 H 123.81 C 129.29,7.91 131.29,10.76 131.29,17.18 V 27.72 C 131.29,34.14 129.67,37.51 123.53,37.51 H 77.26 C 71.12,37.51 68.58,35.1 68.58,28.68 V 17.01 C 68.58,11.13 70.41,7.91 76.91,7.91 Z" fill="#363A36" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 83.28,40.73 L 116.27,40.66 L 115.68,45.21 C 115.57,46.06 114.75,46.39 113.63,46.39 H 85.26 C 84.11,46.39 83.69,45.68 83.62,44.76 L 83.28,40.73 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 88.96,46.39 H 110.19 V 53.16 L 102.01,55.43 H 97.71 L 88.96,52.73 V 46.39 Z" fill="#2E302E" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 86.84,49.02 L 87.46,49.23 V 52.73 L 97.22,55.64 L 98.13,55.36 L 98.75,55.64 L 112.43,52.13 V 49.23 L 113.51,48.81 L 115.05,49.23 V 51.92 C 115.05,53.23 116.34,54.53 118.72,54.53 H 122.32 L 128.89,51.99 L 132.21,56.09 L 131.87,68.81 L 134.92,82.79 C 134.44,90.18 133.46,97.43 130.14,102.24 C 127.16,106.71 125.25,107.7 124.06,111.28 C 121.26,118.81 121.71,125.04 123.31,130.62 L 119.22,132.96 C 113.81,134.47 108.12,135.28 100.01,135.28 C 92.48,135.28 85.91,134.22 80.01,132.12 L 76.56,130.41 C 77.86,123.02 77.31,113.75 72.21,107.26 C 66.66,100.28 65.64,97.87 64.62,83.47 L 66.02,76.63 L 66.71,57.01 L 69.76,53.23 L 79.87,48.95 L 84.84,49.23 L 86.84,49.02 Z" fill="#EBEBEB" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 128.61,51.92 L 129.23,52.34 C 129.86,52.77 130.14,53.09 130.14,54.32 V 63.82 C 130.14,70.93 132.15,77.91 134.92,82.23 C 133.83,89.76 133.62,96.94 128.61,103.71 C 126.23,106.97 124.47,107.85 123.03,112.94 C 121.2,119.23 121.41,124.11 122.64,129.62 L 119.7,131.91 C 119.22,128.81 118.94,127.93 119.7,120.54 C 120.33,114.38 121.41,110.09 125.51,105.08 C 130.41,99.13 132.28,95.69 133.51,83.4 C 130.06,78.12 128.61,73.65 128.61,65.11 V 54.04 C 128.61,52.88 128.41,52.34 128.61,51.92 Z" fill="#D7D7D7" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 70.32,52.56 L 71.23,52.06 C 71.64,51.85 71.86,52.2 71.86,53.02 V 60.41 C 71.86,68.08 69.77,76.14 65.61,82.72 C 65.26,77.77 66.42,74.12 67.05,70.16 C 67.96,64.44 67.75,60.48 67.75,55.12 C 67.75,53.96 68.73,53.16 70.32,52.56 Z" fill="#A9A9A6" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 119.98,49.23 L 122.71,49.44 L 127.75,50.92 C 128.81,51.26 129.02,52.06 129.02,53.37 V 61.91 C 129.02,69.65 130.56,76.14 134.44,82.23 C 132.61,81.11 128.54,74.12 128.16,66.13 V 53.65 C 128.16,52.49 127.75,51.64 126.45,51.26 L 122.26,50.02 L 119.98,49.23 Z" fill="#D7D7D7" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 78.96,49.73 L 79.17,53.16 C 78.41,64.61 83.76,74.41 98.96,74.62 C 112.43,74.83 120.33,66.7 120.33,56.91 V 50.01 L 120.85,49.23 L 121.13,49.37 V 56.91 C 121.13,67.31 112.88,75.33 99.55,75.05 C 84.35,74.76 78.14,66.77 78.41,55.33 L 78.55,49.73 H 78.96 Z" fill="black"/>
    <path d="M 97.64,56.91 L 97.92,74.41" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 79.87,56.84 L 120.19,57.12" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 83.56,14.01 C 89.03,14.01 91.34,19.67 91.34,22.36 C 91.34,26.93 87.71,31.24 83.42,31.24 H 83.21 C 78.21,31.24 75.15,26.79 75.15,22.94 C 75.15,18.95 78.41,14.01 83.56,14.01 Z" fill="#B9B9B4" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 116.41,13.94 C 122.16,13.94 124.61,19.67 124.61,22.73 C 124.61,27.72 120.85,31.17 116.76,31.17 H 116.55 C 111.21,31.17 107.76,26.5 107.76,22.8 C 107.76,18.81 110.71,13.94 116.41,13.94 Z" fill="#B9B9B4" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 83.56,15.66 C 87.92,15.66 89.75,20.16 89.75,22.36 C 89.75,26.07 86.77,29.51 83.35,29.51 H 83.14 C 79.03,29.51 76.56,25.79 76.56,22.73 C 76.56,19.41 79.24,15.66 83.56,15.66 Z" fill="#2E302E" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 116.48,15.73 C 120.61,15.73 122.61,20.02 122.61,22.36 C 122.61,26.07 119.42,29.33 116.2,29.33 H 115.99 C 111.77,29.33 109.23,25.44 109.23,22.8 C 109.23,19.41 111.84,15.73 116.48,15.73 Z" fill="#2E302E" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 33.91,101.05 C 32.01,103.43 27.92,106.42 28.06,110.23 C 27.92,112.64 28.55,113.95 30.11,115.73 L 46.72,132.4 L 53.22,137.03 L 50.03,137.66 L 45.13,139.14 L 44.72,140.85 L 43.15,140.64 C 40.55,140.64 37.03,141.31 36.15,144.26 C 34.62,149.39 32.11,155.18 34.69,158.54 L 36.71,160.51 L 36.15,161.74 C 35.74,163.22 38.06,165.06 44.72,168.02 C 50.06,170.5 52.94,171.35 53.85,170.93 L 55.25,170.22 L 56.95,171.28 C 62.12,174.24 68.27,176.93 74.53,178.71 C 76.16,179.21 77.66,177.73 78.41,175.25 L 84.38,161.04 L 85.85,160.3 C 87.01,159.66 87.71,157.95 87.15,156.47 C 86.36,154.92 84.96,154.43 83.62,154.01 L 83.14,152.1 L 80.99,150.62 L 82.22,149.21 L 81.95,132.96 L 77.51,129.41 L 72.21,126.52 L 69.18,124.61 L 65.54,124.82 L 65.26,122.34 L 49.03,106.02 L 49.95,103.36 L 51.42,95.16 L 53.36,94.24 L 60.67,77.56 L 63.43,74.19 C 65.26,70.16 67.16,63.04 66.01,58.75 C 65.12,55.33 60.12,53.02 56.42,53.02 C 50.74,52.73 47.11,57.01 44.6,65.11 C 42.84,70.16 42.77,71.15 43.63,72.07 L 33.46,95.73 C 32.77,97.64 32.91,99.19 33.91,101.05 Z" fill="#848482" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 39.04,81.95 L 48.68,85.66 C 50.25,86.33 50.53,87.07 49.83,89.04 L 45.61,99.55 C 44.14,103.43 41.16,103.71 36.91,101.61 C 33.04,99.76 32.16,98.57 33.32,95.61 C 35.01,91.08 36.91,86.41 39.04,81.95 Z" fill="#8C8C8A" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 44.41,71.22 L 58.79,77.13 C 60.55,77.91 61.18,77.7 62.16,75.63 L 65.26,67.73 C 67.33,62.33 65.74,56.84 58.93,54.11 C 53.43,52.34 49.17,55.64 46.53,63.17 C 44.05,70.01 43.22,70.44 44.41,71.22 Z" fill="#B9B9B4" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 33.91,102.21 C 36.95,101.72 39.04,104.75 40.73,106.62 C 42.14,108.17 45.11,106.83 47.11,106.41 L 48.82,106.06 C 47.16,106.83 46.08,107.05 43.92,108.17 C 42.16,109.09 39.91,106.13 37.82,104.65 C 35.81,103.28 34.05,102.93 32.22,104.06 L 33.91,102.21 Z" fill="black"/>
    <path d="M 54.62,112.72 C 47.16,113.15 42.16,119.02 41.81,126.1" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 64.77,122.41 C 58.03,122.41 53.64,127.15 52.41,132.61 L 53.85,134.92 C 54.97,128.6 59.06,125.17 64.91,124.25 L 65.26,122.81 L 64.77,122.41 Z" fill="#636361" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 45.41,139.28 L 57.23,140.76 L 61.67,143.1 L 59.66,144.26 L 47.52,141.85 C 45.27,141.35 44.21,139.77 45.41,139.28 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 39.93,146.15 L 36.54,159.29 C 35.81,161.81 36.92,162.73 42.22,165.49 C 48.96,168.85 52.91,170.57 53.64,170.07 L 59.66,155.4 L 59.03,155.05 L 42.22,146.15 H 39.93 Z" fill="#B9B9B4" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 46.43,143.1 C 48.12,140.69 53.71,142.34 57.16,143.91 C 62.02,146.15 65.05,148.19 65.05,149.9 L 64.26,152.92 L 61.29,153.42 L 48.09,146.51 C 46.33,145.52 45.67,144.54 46.43,143.1 Z" fill="#2E302E" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 167.92,103.08 C 167.64,101.12 167.16,100.41 166.24,100.06 C 167.57,98.71 167.37,97.16 166.51,94.95 C 164.13,88.76 161.91,83.92 159.37,79.63 L 156.05,71.51 C 156.97,70.52 156.21,68.21 154.12,62.68 C 151.64,56.26 148.32,52.91 142.25,53.44 C 137.96,53.86 134.26,56.41 133.11,58.75 C 131.74,61.71 132.76,68.96 135.52,75.76 L 137.22,78.64 L 138.69,78.22 L 146.07,94.46 L 148.61,94.74 C 147.91,96.15 148.32,98.85 149.66,102.03 L 150.92,105.46 L 135.31,120.91 C 134.16,122.14 133.95,123.23 134.23,124.68 L 132.14,124.33 L 122.44,129.91 L 118.12,136.07 L 117.21,149.21 L 120.33,151.96 L 116.76,153.8 C 114.45,154.92 113.22,156.47 113.43,158.34 L 112.45,159.01 L 110.17,159.36 L 109.12,159.01 C 108.14,157.81 106.81,158.09 105.24,158.66 L 102.15,159.71 C 100.61,160.24 100.19,161.16 100.61,163.13 L 104.17,178.92 L 111.34,194.5 L 114.53,193.72 C 115.83,193.37 116.45,192.81 117.01,191.33 L 121.84,181.32 L 121.56,178.22 L 124.13,178.92 C 125.22,178.92 132.11,175.83 138.01,172.8 L 144.91,170.01 L 146.31,170.93 C 147.46,171.14 150.95,169.2 156.81,166.01 C 162.67,162.91 163.82,161.81 163.26,160.02 L 162.92,158.86 L 164.93,156.92 C 166.94,154.71 166.66,152.02 165.19,146.72 C 163.96,142.41 163.27,141.42 158.76,140.64 L 155.93,140.5 L 155.72,138.53 L 146.66,135.43 L 148.23,133.66 L 169.93,114.2 C 171.62,112.86 171.9,106.27 167.92,103.08 Z" fill="#848482" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 159.37,82.02 L 150.09,86.72 C 148.68,87.5 148.61,88.21 149.31,90.05 L 153.7,99.76 C 155.33,103.5 157.61,103.92 161.63,101.82 C 165.92,99.62 167.01,98.63 165.92,95.44 C 164.23,90.33 162.22,86.05 159.37,82.02 Z" fill="#8C8C8A" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 155.05,71.51 L 141.26,77.91 C 138.91,78.93 137.75,78.51 136.74,76.14 L 134.73,70.93 C 132.25,64.61 133.31,58.61 139.81,54.61 C 145.08,52.42 149.72,54.32 152.63,60.84 C 155.46,67.24 156.44,70.44 155.05,71.51 Z" fill="#B9B9B4" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 166.09,102.21 C 163.81,102.21 160.84,106.91 158.62,107.26 C 156.72,107.54 153.96,106.27 151.61,106.06 L 150.52,105.53 C 152.25,105.71 153.04,106.06 155.39,106.2 C 157.64,106.34 161.73,102.73 163.88,101.75 C 165.04,101.26 166.09,101.4 166.09,102.21 Z" fill="black"/>
    <path d="M 144.49,112.44 C 151.76,112.09 156.76,117.81 157.03,124.96" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 135.49,122.73 C 140.66,122.24 146.14,127.15 146.83,132.61 L 146.07,134.4 C 144.71,129.02 140.62,126.07 135.14,125.11 L 134.65,124.05 L 135.49,122.73 Z" fill="#636361" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 153.71,138.93 L 144.36,137.45 L 140.66,139.14 L 138.69,142.2 L 152.77,139.86 C 154.71,139.43 154.91,139 153.71,138.93 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 158.55,146.51 L 162.57,159.71 C 163.33,162.09 162.43,162.76 156.72,166.05 C 151.31,169.14 147.05,170.93 146.32,170.36 L 141.75,156.05 L 141.33,155.62 L 157.47,146.51 H 158.55 Z" fill="#B9B9B4" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 152.77,143.24 C 150.94,140.83 145.83,142.27 142.03,143.91 C 137.03,146.05 134.33,148.19 134.33,149.97 L 135.31,152.45 L 138.62,153.63 L 151.01,146.65 C 152.91,145.52 153.77,144.75 152.77,143.24 Z" fill="#2E302E" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 80.01,132.61 L 80.64,134.32 L 81.73,137.03 L 81.52,149.62 L 80.93,150.19 C 82.93,151.04 85.15,151.46 88.47,151.46 L 88.75,151.96 C 93.45,152.63 98.86,152.7 104.13,152.21 L 110.06,151.71 L 110.34,150.69 C 112.72,150.83 115.63,150.48 117.26,149.21 L 116.77,135.21 L 118.78,131.36 C 115.39,132.82 111.07,134.22 100.15,134.65 C 91.69,134.86 86.15,133.94 80.01,132.61 Z" fill="#363A36" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 99.03,161.74 L 95.23,179.71 L 88.41,194.5 L 84.78,193.44 C 83.56,193.02 83.07,192.31 82.22,190.34 L 78.41,182.54 C 77.72,180.83 78.14,179.21 79.03,176.72 L 82.94,162.71 L 85.98,161.93 L 87.75,162.14 L 89.93,160.02 C 90.28,158.93 91.04,158.58 92.33,158.93 L 96.94,160.3 C 98.41,160.73 99.03,160.51 99.03,161.74 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 84.04,165.7 L 89.97,175.07 L 92.73,174.29" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 89.16,174.72 L 84.56,192.81" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 101.25,161.04 L 107.91,173.94 L 110.61,174.22 L 116.41,165.06" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 110.13,173.72 L 115.81,192.81" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 62.44,153.35 L 80.64,161.96 L 76.22,177.28 C 75.56,179.06 74.67,178.92 72.07,177.8 C 66.28,175.61 61.42,173.16 56.15,170.07 L 61.25,154.5 C 61.53,153.62 61.67,153.06 62.44,153.35 Z" fill="#2E302E" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 138.14,153.62 L 143.68,169.72 C 137.75,173.44 130.21,177.21 125.05,178.64 C 123.71,179.06 122.73,177.21 122.04,174.72 L 118.13,162.5 L 120.06,160.73 L 136.29,152.92 C 137.31,152.46 137.75,152.63 138.14,153.62 Z" fill="#2E302E" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 55.11,132.12 L 63.15,142.72 L 64.06,143.31 L 63.71,144.76 L 66.02,148.9 L 65.88,149.97 C 66.23,151.24 68.06,151.71 69.46,150.41 L 70.12,150.12 L 71.17,150.41 L 76.3,148.62 L 77.71,148.12 L 78.93,147.14 L 80.4,142.13 L 77.71,133.94 L 67.75,124.68 L 65.26,124.82 C 60.26,126.24 57.03,128.21 55.11,132.12 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 55.46,132.61 L 63.71,141.85 L 78.41,134.32" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 64.06,143.31 L 66.02,142.13 L 76.56,136.74" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 66.78,147.14 L 68.86,141.5 L 70.43,140.62 L 73.04,139.14 L 75.52,137.66 L 77.87,136.6 L 79.81,139.96 L 77.23,147.84 L 74.76,148.9 L 72.06,149.9 L 70.12,150.12 L 68.55,149.41 L 66.78,147.14 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 70.12,142.13 L 72.66,149.41" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 73.04,139.64 L 75.74,147.7" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 120.26,132.12 L 129.92,124.61 L 132.14,124.33 C 137.03,125.11 142.44,128.21 144.56,132.12 L 135.74,143.66 V 144.82 L 133.73,150.41 C 132.75,151.64 130.92,151.22 130.16,149.9 L 128.93,150.12 L 121.62,147.7 L 119.15,145.73 L 118.73,142.2 L 120.26,137.03 V 135.21 L 120.26,132.12 Z" fill="#B9B9B4" stroke="black" stroke-width="0.8" stroke-miterlimit="10"/>
    <path d="M 121.34,133.94 L 135.74,142.2" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 123.27,138.44 L 126.25,139.96 L 128.44,147.14" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 120.12,139.96 L 123.54,138.44 L 126.37,148.62" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
    <path d="M 118.97,143.66 L 121.54,142.2 L 125.11,149.41" stroke="black" stroke-width="0.4" stroke-miterlimit="10"/>
</g>

</svg>
`;

export default function StartScreen({ onStart }: StartScreenProps) {
    const robotWrapperRef = useRef<HTMLDivElement>(null);
    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
    const { mode, setMode } = usePerformance();
    const [showRobot, setShowRobot] = useState(false);
    const [showLogo, setShowLogo] = useState(false);
    const [showTitle, setShowTitle] = useState(false);
    const [showTeaser, setShowTeaser] = useState(false);
    const [showButton, setShowButton] = useState(false);
    const [launched, setLaunched] = useState(false);
    const [gone, setGone] = useState(false);

    const addTimer = useCallback((fn: () => void, ms: number) => {
        const t = setTimeout(fn, ms);
        timersRef.current.push(t);
        return t;
    }, []);

    useEffect(() => {
        const t0 = setTimeout(() => setShowRobot(true), 100);
        const t1 = setTimeout(() => setShowLogo(true), 400);
        const t2 = setTimeout(() => setShowTitle(true), 900);
        const t3 = setTimeout(() => setShowTeaser(true), 1400);
        const t4 = setTimeout(() => setShowButton(true), 1900);
        return () => {
            clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4);
            timersRef.current.forEach(t => clearTimeout(t));
        };
    }, []);

    const handleLetsGo = () => {
        if (launched) return;
        setLaunched(true);

        if (robotWrapperRef.current) {
            robotWrapperRef.current.classList.add('playing');
        }

        const fartSound = new Audio('/assets/audio/fart-with-reverb.mp3');
        fartSound.volume = 0.8;
        fartSound.play().catch(e => console.warn('Audio play failed', e));

        addTimer(() => onStart(), 1500);
        addTimer(() => setGone(true), 2000);
    };

    if (gone) {
        return (
            <div style={{
                position: 'fixed', inset: 0, zIndex: 9999,
                backgroundColor: '#000',
                animation: 'startScreenFadeOut 2s ease-in-out forwards',
            }}>
                <style>{`@keyframes startScreenFadeOut { 0% { opacity: 1; } 50% { opacity: 1; } 100% { opacity: 0; pointer-events: none; } }`}</style>
            </div>
        );
    }

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            backgroundColor: '#000',
            display: 'flex', flexDirection: 'column',
            justifyContent: 'center', alignItems: 'center',
            overflow: 'hidden',
        }}>
            {/* Robot: always the same SVG, .playing class triggers fart animations */}
            <div ref={robotWrapperRef} style={{
                width: '280px', height: '280px',
                opacity: showRobot ? 1 : 0,
                transform: showRobot ? 'translateY(0)' : 'translateY(30px)',
                transition: 'opacity 1s ease, transform 1s ease',
            }}
                dangerouslySetInnerHTML={{ __html: FART_ROBOT_SVG }} />


            {/* YPK Studios logo */}
            <h1 style={{
                color: '#fff',
                fontFamily: 'system-ui, sans-serif',
                fontSize: '2.2rem',
                letterSpacing: '0.2em',
                marginTop: '20px',
                marginBottom: '0',
                fontWeight: 300,
                textTransform: 'uppercase',
                textShadow: '0 0 20px rgba(0,240,255,0.3)',
                opacity: (showLogo && !launched) ? 1 : 0,
                transform: showLogo ? 'translateY(0)' : 'translateY(12px)',
                transition: 'opacity 0.8s ease, transform 0.8s ease',
            }}>
                YPK Studios
            </h1>

            {/* LA PRÉHISTOIRE — gray, smaller, closer to teaser below */}
            <p style={{
                color: '#777',
                fontFamily: 'system-ui, sans-serif',
                fontSize: '0.95rem',
                letterSpacing: '0.4em',
                marginTop: '44px',
                marginBottom: '0',
                fontWeight: 500,
                textTransform: 'uppercase',
                opacity: (showTitle && !launched) ? 1 : 0,
                transform: showTitle ? 'translateY(0)' : 'translateY(10px)',
                transition: 'opacity 0.8s ease, transform 0.8s ease',
            }}>
                LA PRÉHISTOIRE
            </p>

            {/* Teaser */}
            <p style={{
                color: '#555',
                fontFamily: 'system-ui, sans-serif',
                fontSize: '0.85rem',
                letterSpacing: '0.1em',
                marginTop: '8px',
                maxWidth: '460px',
                textAlign: 'center',
                lineHeight: '1.5',
                opacity: (showTeaser && !launched) ? 1 : 0,
                transform: showTeaser ? 'translateY(0)' : 'translateY(10px)',
                transition: 'opacity 0.8s ease, transform 0.8s ease',
            }}>
                Du Big Bang au Néolithique — 13,8 milliards d'années d'évolution en un voyage interactif.
            </p>

            {/* Performance mode selector */}
            <div style={{
                display: 'flex',
                gap: '12px',
                marginTop: '32px',
                opacity: (showButton && !launched) ? 1 : 0,
                transform: showButton ? 'translateY(0)' : 'translateY(15px)',
                transition: 'opacity 0.8s ease, transform 0.8s ease',
                pointerEvents: (showButton && !launched) ? 'auto' : 'none',
            }}>
                {([
                    { key: 'normal' as PerformanceMode, label: 'Version Normale', desc: 'Tous les effets visuels' },
                    { key: 'lite' as PerformanceMode, label: 'PC Ancien', desc: 'Effets allégés' },
                ]).map(({ key, label, desc }) => {
                    const selected = mode === key;
                    return (
                        <button
                            key={key}
                            onClick={() => setMode(key)}
                            style={{
                                padding: '10px 20px',
                                border: `1.5px solid ${selected ? '#00F0FF' : '#333'}`,
                                borderRadius: '8px',
                                background: selected ? 'rgba(0,240,255,0.12)' : 'rgba(255,255,255,0.03)',
                                color: selected ? '#00F0FF' : '#666',
                                fontSize: '0.8rem',
                                fontWeight: selected ? 600 : 400,
                                letterSpacing: '0.05em',
                                cursor: 'pointer',
                                transition: 'all 0.25s ease',
                                textAlign: 'center',
                                lineHeight: '1.4',
                            }}
                            onMouseEnter={(e) => {
                                if (!selected) {
                                    e.currentTarget.style.borderColor = '#555';
                                    e.currentTarget.style.color = '#999';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!selected) {
                                    e.currentTarget.style.borderColor = '#333';
                                    e.currentTarget.style.color = '#666';
                                }
                            }}
                        >
                            {label}
                            <br />
                            <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>{desc}</span>
                        </button>
                    );
                })}
            </div>

            {/* LET'S GO!!!!! — always in DOM to prevent flex layout jump */}
            <button
                onClick={handleLetsGo}
                style={{
                    marginTop: '20px',
                    padding: '14px 48px',
                    border: '2px solid #00F0FF',
                    borderRadius: '50px',
                    background: 'rgba(0,240,255,0.08)',
                    color: '#00F0FF',
                    fontSize: '1.15rem',
                    fontWeight: 'bold',
                    letterSpacing: '0.25em',
                    textTransform: 'uppercase',
                    cursor: launched ? 'default' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 0 25px rgba(0,240,255,0.15)',
                    opacity: (showButton && !launched) ? 1 : 0,
                    transform: showButton ? 'translateY(0)' : 'translateY(20px)',
                    pointerEvents: (showButton && !launched) ? 'auto' : 'none',
                }}
                onMouseEnter={(e) => {
                    if (launched) return;
                    e.currentTarget.style.background = 'rgba(0,240,255,0.2)';
                    e.currentTarget.style.boxShadow = '0 0 40px rgba(0,240,255,0.4)';
                    e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                    if (launched) return;
                    e.currentTarget.style.background = 'rgba(0,240,255,0.08)';
                    e.currentTarget.style.boxShadow = '0 0 25px rgba(0,240,255,0.15)';
                    e.currentTarget.style.transform = 'scale(1)';
                }}
            >
                ▶ LET'S GO!!!!!
            </button>
        </div>
    );
}
