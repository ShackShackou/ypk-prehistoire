import React from 'react';

// Common animations mapped
export const DINO_ANIM_STYLES = `
  @keyframes bounce-body { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(4px); } }
  @keyframes head-bob { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(3deg); } }
  @keyframes tail-wag { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
  @keyframes run-front { 0%, 100% { transform: rotate(-30deg); } 50% { transform: rotate(30deg); } }
  @keyframes run-back { 0%, 100% { transform: rotate(30deg); } 50% { transform: rotate(-30deg); } }
  @keyframes arm-swing { 0%, 100% { transform: rotate(20deg); } 50% { transform: rotate(-20deg); } }
  @keyframes arm-swing-back { 0%, 100% { transform: rotate(-20deg); } 50% { transform: rotate(20deg); } }
  @keyframes rider-bob { 0%, 100% { transform: rotate(0deg) translateY(0); } 50% { transform: rotate(-3deg) translateY(2px); } }
  
  .anim-bounce-body { animation: bounce-body 0.6s ease-in-out infinite both; }
  .anim-head-bob { animation: head-bob 0.6s ease-in-out infinite both; transform-origin: 140px 140px; }
  .anim-tail-wag { animation: tail-wag 0.6s ease-in-out infinite both; transform-origin: 60px 150px; }
  .anim-run-front { animation: run-front 0.6s ease-in-out infinite both; transform-origin: 110px 155px; }
  .anim-run-back { animation: run-back 0.6s ease-in-out infinite both; transform-origin: 80px 150px; }
  .anim-arm-swing { animation: arm-swing 0.6s ease-in-out infinite both; transform-origin: 155px 135px; }
  .anim-arm-swing-back { animation: arm-swing-back 0.6s ease-in-out infinite both; transform-origin: 165px 125px; }
  .anim-rider-bob { animation: rider-bob 0.6s ease-in-out infinite both; transform-origin: 115px 85px; }
`;

interface DinoProps {
    id?: string;
    className?: string;
    transform?: string;
    isRunning?: boolean;
    isEating?: boolean;
    isReacting?: boolean;
    showSaddle?: boolean;
    showRider?: boolean;
}

export const DinoFull: React.FC<DinoProps> = ({ id, className = '', transform, isRunning = false, isEating = false, isReacting = false, showSaddle = false, showRider = false }) => {
    // Determine classes based on state
    const bodyAnim = isRunning ? "anim-bounce-body" : "";
    const headAnim = isRunning ? "anim-head-bob" : "";
    const tailAnim = isRunning ? "anim-tail-wag" : "";
    const frontLegAnim = isRunning ? "anim-run-front" : "";
    const backLegAnim = isRunning ? "anim-run-back" : "";
    const armAnim = isRunning ? "anim-arm-swing" : "";
    const armBackAnim = isRunning ? "anim-arm-swing-back" : "";
    const riderAnim = isRunning ? "anim-rider-bob" : "";

    // Head transformation based on states (like eating or reacting (looking up))
    let headTransform = "";
    if (isEating) headTransform = "rotate(25deg) translateY(10px) translateX(-10px)";
    if (isReacting) headTransform = "rotate(-25deg) translateY(-10px) translateX(10px)";

    return (
        <g id={id} className={className} transform={transform}>
            <g className={backLegAnim}>
                <path d="M 95 150 A 15 15 0 0 0 65 150 Q 80 190 65 230 L 95 230 Q 80 190 95 150 Z" fill="#386641" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M 93 222 Q 105 222 105 230 L 65 230 Q 65 222 75 222 Z" fill="#386641" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
            </g>

            <g className={bodyAnim}>
                <path className={armBackAnim} d="M 160 115 C 170 130, 180 135, 185 125 C 180 135, 170 140, 160 120 Z" fill="#386641" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />

                <g className={tailAnim}>
                    <path d="M 35 150 L 30 120 L 55 140 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 25 180 L 15 155 L 40 170 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 15 210 L 0 190 L 25 200 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 80 130 Q 25 170 10 210 Q 40 200 80 180 Z" fill="#6A994E" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
                </g>

                <g className={headAnim} style={{ transform: headTransform, transformOrigin: '140px 140px', transition: 'transform 1s ease' }}>
                    <path d="M 160 55 L 175 35 L 180 50 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 140 65 L 155 40 L 165 60 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 130 140 Q 150 40 180 30 Q 210 25 220 55 Q 225 75 190 80 Q 170 85 150 160 Z" fill="#6A994E" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
                    <circle cx="185" cy="46" r={isReacting ? "2" : "4"} fill="#000000" />
                    <circle cx="186" cy="45" r={isReacting ? "1" : "1.5"} fill="#FFFFFF" />
                    <path d="M 195 58 A 4 4 0 0 1 203 58" fill="none" stroke="#BC4749" strokeWidth="2" strokeLinecap="round" />
                    <path d={isReacting ? "M 215 50 Q 205 65 195 50" : "M 215 48 Q 205 55 195 55"} fill="none" stroke="black" strokeWidth="1.5" strokeLinecap="round" />
                    {showSaddle && <path d="M 125 35 Q 160 30 195 55" fill="none" stroke="#2F302C" strokeWidth="2" />}
                </g>

                <g>
                    <path d="M 115 75 L 130 45 L 145 70 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 90 80 L 100 50 L 120 75 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 65 95 L 75 65 L 95 85 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                    <path d="M 50 120 L 50 90 L 70 110 Z" fill="#BC4749" stroke="black" strokeWidth="1" />
                </g>

                <path d="M 55 130 C 45 80, 155 70, 165 130 C 160 185, 80 190, 55 130 Z" fill="#6A994E" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />

                {showSaddle && <path d="M 90 85 Q 115 88 140 85 L 135 95 Q 115 100 95 95 Z" fill="#BC4749" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />}

                {showRider && (
                    <g className={riderAnim}>
                        <RobotFull transform="translate(52, -37) scale(0.53)" isReacting={isReacting} />
                    </g>
                )}

                <path className={armAnim} d="M 140 120 C 150 140, 160 140, 170 130 C 165 135, 155 145, 140 125 Z" fill="#6A994E" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
            </g>

            <g className={frontLegAnim}>
                <path d="M 125 155 A 15 15 0 0 0 95 155 Q 105 200 100 235 L 125 235 Q 115 200 125 155 Z" fill="#6A994E" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M 123 222 Q 135 222 135 230 L 98 230 Q 98 222 108 222 Z" fill="#6A994E" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
        </g>
    );
};

export const RobotFull: React.FC<{ transform?: string; isReacting?: boolean }> = ({ transform, isReacting }) => {
    return (
        <g transform={transform}>
            <path d="M 181.47,237.76 L 175.09,227.61 C 174.07,226.21 173.16,225.71 171.78,225.81 L 163.12,226.51 L 154.99,224.68 C 152.78,224.26 152.01,225.06 151.64,226.9 L 150.96,230.76 C 150.76,232.09 151.38,232.7 152.77,233.69 L 166.88,243.56 L 180.82,241.81 C 182.32,241.61 182.62,240.23 181.47,237.76 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
            <path d="M 167.18,243.16 L 166.98,239.41 L 181.72,237.66 L 181.92,241.11 L 167.18,243.16 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
            <path d="M 167.08,239.41 L 153.14,227.61" stroke="black" strokeWidth="0.9" />
            <path d="M 112.19,230.76 L 111.51,226.9 C 111.14,225.06 110.37,224.26 108.16,224.68 L 100.03,226.51 L 91.37,225.81 C 89.99,225.71 89.08,226.21 88.06,227.61 L 82.82,237.76 C 81.67,240.23 81.97,241.61 83.47,241.81 L 97.41,243.56 L 110.52,233.69 C 111.91,232.7 112.4,232.09 112.19,230.76 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
            <path d="M 83.12,238.16 L 97.26,239.91 L 97.06,243.16 L 82.92,241.41 L 83.12,238.16 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
            <path d="M 97.26,239.91 L 107.81,227.11" stroke="black" strokeWidth="0.9" />
            <path d="M 100.09,190.31 C 97.73,189.81 97.31,190.92 96.38,193.38 L 93.12,205.71 C 92.62,207.76 92.92,208.76 94.07,209.26 L 104.21,213.01 L 110.91,209.01 C 112.73,207.91 115.09,200.31 116.11,196.31 C 116.61,193.71 115.79,193.46 113.72,192.96 L 100.09,190.31 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.7" />
            <path d="M 108.92,223.91 L 112.22,210.41 C 112.64,208.46 111.82,208.11 109.91,207.91 L 96.28,206.61 C 94.61,206.41 93.79,207.21 93.22,209.21 L 90.27,222.01 C 89.77,223.71 90.07,224.21 92.01,224.91 L 102.15,228.66 C 104.81,229.71 107.75,228.41 108.92,223.91 Z" fill="#2F302C" stroke="black" strokeWidth="0.7" />
            <path d="M 105.78,163.21 L 98.68,187.96 C 97.96,190.46 98.47,190.71 100.29,191.41 L 109.12,195.16 C 111.39,196.01 116.31,193.71 117.53,192.61 L 122.45,179.01 C 123.17,176.71 122.25,176.21 120.19,175.41 L 113.69,172.61 L 111.82,159.06 C 111.51,156.81 107.19,158.51 105.78,163.21 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.7" />
            <path d="M 109.83,169.06 L 113.69,174.71 C 115.22,176.96 116.72,177.06 118.04,176.21 L 120.9,175.06 L 121.72,168.11 L 120.8,157.61 L 112.12,157.31 L 109.83,169.06 Z" fill="#1A1A18" stroke="black" strokeWidth="0.7" />
            <path d="M 105.68,212.91 L 109.93,196.01" stroke="black" strokeWidth="0.7" />
            <path d="M 147.16,193.71 C 146.44,195.31 149.7,204.81 150.92,207.76 C 151.94,210.41 153.76,210.41 155.08,210.06 L 168.92,206.06 C 170.99,205.36 170.78,204.51 170.27,202.11 L 167.22,192.41 C 166.3,189.31 165.08,189.71 162.81,190.01 L 150.82,192.21 C 149.09,192.51 147.77,192.31 147.16,193.71 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.7" />
            <path d="M 151.02,208.91 C 150.2,211.71 151.22,218.11 152.34,221.31 C 153.16,223.71 154.68,224.81 156.71,225.61 L 160.46,226.81 L 170.91,223.81 C 173.28,223.01 173.58,222.61 172.86,219.61 L 170.01,208.11 C 169.5,206.21 168.08,206.71 166.46,207.31 L 157.22,210.61 C 154.77,211.51 151.83,210.11 151.02,208.91 Z" fill="#2F302C" stroke="black" strokeWidth="0.7" />
            <path d="M 144.42,176.01 C 142.05,176.31 140.33,176.31 141.65,180.56 L 144.81,190.81 C 145.42,192.71 146.75,192.91 148.78,193.01 L 159.73,190.71 C 163.99,189.51 165.91,189.11 164.99,186.11 L 156.76,159.61 C 155.64,156.41 154.02,155.71 151.17,156.51 L 147.21,158.11 L 144.42,176.01 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.7" />
            <path d="M 146.44,176.21 L 150.92,171.06 C 153.08,168.51 153.7,167.11 152.78,163.71 L 151.25,157.21 C 150.74,155.21 148.08,155.81 146.25,156.21 L 142.2,157.41 L 140.78,171.21 L 142.2,175.21 L 146.44,176.21 Z" fill="#1A1A18" stroke="black" strokeWidth="0.7" />
            <path d="M 157.12,210.41 L 153.16,195.01" stroke="black" strokeWidth="0.7" />
            <path d="M 112.73,157.21 C 116.97,158.11 117.99,158.01 122.72,158.21 L 132.87,158.11 L 143.92,156.81 C 147.37,156.31 152.88,156.01 152.98,152.91 C 151.56,144.21 152.78,135.11 157.9,128.61 C 161.95,124.41 161.95,114.01 161.95,109.61 C 161.95,106.21 160.03,105.21 158.41,100.31 C 155.95,93.21 156.76,81.91 150.36,79.91 C 147.72,79.01 146.29,79.11 143.24,79.31 L 132.19,78.61 L 111.21,81.81 C 107.35,82.21 105.22,82.91 103.7,84.31 C 100.95,86.91 101.46,87.71 99.63,87.71 L 97.17,87.81 L 92.72,82.11 L 83.28,67.01 L 79.13,60.61 L 77.71,58.01 L 77.91,57.01 L 63.97,31.26 C 63.16,29.76 61.83,29.86 60.01,30.56 L 51.17,35.11 C 48.81,36.41 48.2,37.61 49.12,39.81 C 51.17,45.11 58.98,59.71 62.13,65.01 C 63.36,66.91 64.38,66.21 65.2,67.81 L 77.1,88.01 C 77.71,89.21 76.49,89.91 76.89,91.51 C 77.3,93.11 81.16,99.21 82.98,101.41 C 86.13,104.91 90.88,105.01 94.33,103.01 C 95.15,102.61 96.07,103.71 96.17,105.11 C 95.76,108.91 95.05,111.91 96.68,118.71 C 98.4,125.61 99.93,129.61 103.98,133.21 C 110.48,138.91 110.18,147.21 109.36,154.11 C 109.06,156.01 110.18,156.61 112.73,157.21 Z" fill="#EBECEB" stroke="black" strokeWidth="0.9" />
            <path d="M 100.04,103.81 L 95.66,102.61 L 96.68,99.01 C 97.8,95.21 96.58,91.81 93.43,86.11 L 95.97,87.11 L 98.33,87.31 C 100.79,87.31 101.71,88.21 102.73,91.21 C 105.68,99.41 103.65,111.61 98.82,114.91 C 96.27,116.71 96.07,112.71 96.07,106.01 L 100.04,103.81 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
            <path d="M 110.08,82.31 L 113.64,91.91 C 117.09,100.71 123.08,104.11 132.12,103.71 C 142.06,102.91 147.18,97.01 146.77,88.61 L 145.96,80.11 L 142.01,79.01 L 142.82,79.61 C 145.67,81.31 146.59,86.81 146.28,86.81 L 132.14,87.41 L 113.74,85.91 L 110.08,82.31 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.7" />
            <path d="M 132.24,87.41 L 133.76,103.71" stroke="black" strokeWidth="0.7" />
            <path d="M 120.04,74.91 L 119.12,82.51 L 120.04,84.11 L 128.78,86.41 L 132.03,86.21 L 137.64,83.01 L 137.24,73.51 L 120.04,74.91 Z" fill="#2F302C" stroke="black" strokeWidth="0.7" />
            <path d="M 112.73,156.21 C 117.07,157.81 121.11,158.11 124.16,158.21 C 128.81,158.41 136.12,158.21 143.32,156.51 C 147.37,155.61 151.91,155.21 152.63,152.21" stroke="black" strokeWidth="0.7" />
            <path d="M 123.03,158.61 C 124.25,162.81 124.66,170.01 123.13,175.71" stroke="black" strokeWidth="0.7" />

            {/* Robot Tail Group */}
            <g>
                <path d="M 158.21,96.11 L 160.13,97.61 C 163.79,99.41 169.19,97.41 170.91,94.81 L 176.42,85.21 L 176.12,83.11 L 186.77,62.11 C 187.79,59.91 187.28,58.21 186.06,57.21 L 189.01,58.21 C 190.33,58.61 191.35,56.41 192.17,54.41 L 200.91,33.21 C 201.72,31.31 200.91,30.21 199.28,29.01 L 190.03,24.41 C 188.09,23.51 186.77,23.91 185.85,26.01 L 174.8,49.91 L 174.19,54.61 L 170.43,59.91 L 167.88,65.01 L 164.02,68.71 L 160.07,75.91 L 158.75,76.61 L 156.92,82.71 L 157.12,86.01 L 158.21,96.11 Z" fill="#969692" stroke="black" strokeWidth="0.7" />
                <path d="M 163.92,75.61 C 165.04,74.41 166.16,74.61 167.48,75.61 L 175.71,82.11 C 177.84,83.61 178.45,83.11 179.37,81.01" stroke="black" strokeWidth="0.7" />
                <path d="M 180.49,36.41 C 183.64,36.21 187.29,37.11 189.94,38.81 L 195.75,43.41" stroke="black" strokeWidth="0.7" />
                <path d="M 175.21,52.81 C 176.43,50.01 177.95,48.01 180.21,48.71 L 186.71,51.91 C 188.97,53.11 187.95,56.81 186.73,58.91" stroke="black" strokeWidth="0.7" />
                <path d="M 170.78,68.31 L 175.61,57.21 C 177.13,53.81 179.16,53.81 181.32,54.61 L 185.28,56.31 C 187.74,57.41 187.54,59.71 186.22,62.71 L 181.78,72.81 C 178.93,73.31 173.72,71.31 170.78,68.31 Z" fill="#969692" stroke="black" strokeWidth="0.7" />
                <path d="M 157.22,85.71 L 161.95,77.01 C 162.87,75.21 163.89,75.21 165.11,75.71" stroke="black" strokeWidth="0.7" />
                <path d="M 157.73,84.51 L 160.28,76.01 L 158.66,76.91 L 156.31,82.71" stroke="black" strokeWidth="0.7" />
            </g>

            {/* Neck base? */}
            <path d="M 68.71,43.21 L 60.57,46.31 C 57.72,47.51 56.1,48.81 54.67,50.21" stroke="black" strokeWidth="0.7" />

            {/* Robot Tail End */}
            <g>
                <path d="M 190.03,24.41 L 199.58,28.71 C 201.72,29.71 201.31,31.71 202.03,30.21 L 203.75,28.91 L 206.6,24.41 L 210.55,16.01 C 211.37,14.31 210.15,12.61 208.12,12.51 L 206.8,10.71 C 205.78,9.31 203.75,9.51 202.73,10.61 C 201.61,9.11 199.16,8.91 198.04,10.01 C 197.63,7.91 197.23,6 195.2,6 C 193.48,6 192.97,7.7 192.16,10.81 L 189.7,12.01 C 188.18,12.81 187.77,16.11 188.38,18.11 L 189.19,21.61 L 190.03,24.41 Z" fill="#444443" stroke="black" strokeWidth="0.7" />
                <path d="M 190.74,12.11 L 194.09,11.51 L 196.45,10.21" stroke="black" strokeWidth="0.7" />
                <path d="M 197.94,10.21 L 196.01,13.81 C 195.09,15.71 196.42,16.41 197.64,16.11 L 200.99,14.91" stroke="black" strokeWidth="0.7" />
                <path d="M 202.63,10.71 L 200.18,16.11 C 199.57,17.61 200.89,18.71 202.42,18.11 L 204.68,17.11" stroke="black" strokeWidth="0.7" />
                <path d="M 207.21,12.51 L 204.66,18.21 C 203.94,19.91 205.87,20.71 207.09,19.31 L 208.72,17.01" stroke="black" strokeWidth="0.7" />
                <path d="M 188.99,14.81 L 190.92,18.01 C 192.04,19.91 194.17,19.01 195.09,17.11 L 196.21,14.61 C 196.92,12.91 195.1,12.01 193.47,12.11 L 190.22,12.31 L 188.99,14.81 Z" fill="#969692" stroke="black" strokeWidth="0.7" />
            </g>

            {/* Robot Ears */}
            <g>
                <path d="M 49.12,35.41 L 46.67,33.91 L 42.22,27.71 L 38.47,21.71 C 37.86,20.31 38.98,19.21 40.91,18.61 L 42.73,16.21 C 43.85,14.71 45.78,15.01 46.8,15.71 L 48.42,13.21 C 49.85,10.91 53.7,10.91 54.72,12.91 L 56.34,16.11 L 58.7,15.91 C 60.22,15.81 61.85,18.11 61.74,19.71 L 61.34,25.41 L 59.41,29.21 L 59.92,30.71 L 51.28,34.61 L 49.12,35.41 Z" fill="#444443" stroke="black" strokeWidth="0.7" />
                <path d="M 42.22,18.91 L 45.27,24.21 C 46.39,26.21 48.42,25.31 48.32,23.11 L 47.91,17.71 C 47.71,15.81 45.45,15.01 44.23,15.81 L 42.22,17.21 V 18.91 Z" fill="#969692" stroke="black" strokeWidth="0.7" />
                <path d="M 48.21,16.11 L 50.76,18.81 C 52.39,20.51 54.42,20.01 55.44,18.61 L 57.16,16.01 L 55.13,12.31 C 54.11,10.31 50.66,11.01 50.15,12.91 L 48.21,16.11 Z" fill="#969692" stroke="black" strokeWidth="0.7" />
                <path d="M 50.66,17.11 L 56.17,16.81 C 58.33,16.71 58.94,17.91 58.13,19.81 L 56.6,23.41 C 55.68,25.71 57.72,27.81 59.54,27.51 L 61.07,27.21" stroke="black" strokeWidth="0.7" />
            </g>

            {/* Robot Head */}
            <g style={{ transformOrigin: "110px 55px", transform: isReacting ? "rotate(-15deg) translateY(-5px)" : "none", transition: "transform 0.5s ease" }}>
                <path d="M 91.49,52.11 L 99.12,41.31 C 100.65,39.31 102.88,38.91 106.03,38.51 L 144.02,34.41 C 151.22,33.71 153.78,35.01 155.2,40.61 L 157.95,53.91 C 158.87,58.91 157.75,62.61 153.11,66.31 L 147.89,70.11 L 142.28,71.21 L 141.77,72.81 L 137.23,74.51 L 118.62,76.71 L 115.27,79.41 L 104.72,76.41 C 99.01,77.31 96.06,75.91 94.54,70.01 L 91.49,58.61 C 90.78,56.21 90.27,54.51 91.49,52.11 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.9" />
                <path d="M 105.22,40.71 L 144.73,36.01 C 150.24,35.41 152.37,37.21 153.49,42.01 L 156.15,54.71 C 157.17,59.81 154.62,62.61 149.01,63.61 L 110.92,68.21 C 106.08,68.81 103.82,66.31 102.4,60.01 L 100.47,48.91 C 99.66,43.91 101.28,41.21 105.22,40.71 Z" fill="#2F302C" stroke="black" strokeWidth="0.7" />
                <path d={isReacting ? "M 91.8,60 C 94.26,62 96.08,65 97.2,70 C 98.42,75 97.5,78 94.55,78 C 92.31,78 90.27,75 89.56,70 C 88.85,65 89.36,62 91.8,60 Z" : "M 91.8,54.61 C 94.26,53.71 96.08,56.11 97.2,60.91 C 98.42,66.61 97.5,70.11 94.55,70.31 C 92.31,70.41 90.27,67.11 89.56,62.61 C 88.85,58.11 89.36,55.41 91.8,54.61 Z"} fill="#B4B4AF" stroke="black" strokeWidth="0.7" />
                <path d="M 115.88,60.31 C 121.01,59.71 122.63,55.51 122.02,51.71 C 121.31,47.61 118.06,45.51 114.71,46.11 C 110.17,46.91 108.45,50.11 108.75,53.81 C 109.16,57.61 112.42,60.71 115.88,60.31 Z" fill={isReacting ? "#FFF" : "#2F302C"} stroke="#B4B4AF" strokeWidth="0.9" />
                <path d="M 143.11,56.61 C 148.24,56.01 149.16,51.71 148.55,48.41 C 147.73,44.51 144.68,42.61 141.33,43.21 C 137.18,44.01 135.76,47.21 136.17,50.61 C 136.68,54.21 139.63,57.01 143.11,56.61 Z" fill={isReacting ? "#FFF" : "#2F302C"} stroke="#B4B4AF" strokeWidth="0.9" />
            </g>

            {/* Robot Appendages */}
            <path d="M 113.64,72.91 L 142.11,68.21 L 142.72,71.01 L 140.99,72.21 L 117.81,75.71 L 115.45,79.01 L 113.23,79.21 C 111.1,79.11 110.59,77.01 111.71,75.31 L 113.64,72.91 Z" fill="#969692" stroke="black" strokeWidth="0.7" />
            <path d="M 64.99,65.21 L 67.74,58.71 C 69.27,55.81 73.12,55.21 75.15,56.91 L 79.2,60.01 L 81.13,65.01 L 78.48,62.21 C 76.12,59.91 72.07,60.21 70.25,63.11 L 66.8,67.81 L 64.99,65.21 Z" fill="#2F302C" stroke="black" strokeWidth="0.7" />
            <path d="M 65.5,67.11 L 68.95,63.31 C 70.88,61.01 74.93,60.91 76.66,62.61 L 82.17,71.71 C 83.39,73.61 82.78,74.31 81.05,76.01 L 75.14,81.51 L 65.5,67.11 Z" fill="#777776" stroke="black" strokeWidth="0.7" />
            <path d="M 76.79,89.71 L 83.08,86.01 L 89.88,82.21 C 91.3,81.31 92.12,82.61 93.24,84.61 L 96.29,90.01 C 98.94,94.91 97.72,100.91 93.08,103.01 C 88.83,104.91 85.18,103.11 82.82,99.11 L 78.18,92.11 C 77.26,90.61 76.24,90.21 76.79,89.71 Z" fill="#B4B4AF" stroke="black" strokeWidth="0.7" />
        </g>
    );
};
