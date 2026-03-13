import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { OrbitingRobot } from './RobotAssets';

interface TheiaCinematicProps {
    onComplete?: () => void;
    activationKey?: number;
    onReplay?: () => void;
}

export const TheiaCinematic: React.FC<TheiaCinematicProps> = ({ onComplete, activationKey = 0, onReplay }) => {
    const containerRef = useRef<SVGGElement>(null);
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        if (!containerRef.current || activationKey === 0) return;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                onComplete: () => {
                    if (onCompleteRef.current) {
                        onCompleteRef.current();
                    }
                }
            });

            gsap.set('.theia-scene-container', { opacity: 1 });
            gsap.set('.act4-impact', { opacity: 1 });
            gsap.set('.a4-theia', { x: 150, y: -100, opacity: 1 });
            gsap.set('.a4-flash', { opacity: 0, scale: 0.1, transformOrigin: '50% 50%' });
            gsap.set('.a4-fragments', { opacity: 0, scale: 0.1, transformOrigin: '50% 50%' });
            gsap.set('.a4-moon-orbit', { opacity: 0, scale: 0.5, svgOrigin: '0 0' });
            gsap.set('.a4-robot-orbit', { opacity: 0, scale: 0.2, svgOrigin: '0 0' });
            gsap.set('.a4-fire-ring', { opacity: 0.45 });

            tl
                .fromTo('.a4-theia', { x: 150, y: -100 }, { x: 40, y: -30, duration: 0.72, ease: 'power3.in' }, 0)
                .fromTo('.a4-flash', { opacity: 0, scale: 0.1, transformOrigin: '50% 50%' }, { opacity: 1, scale: 15, duration: 0.12 }, 0.72)
                .to('.a4-flash', { opacity: 0, duration: 1.5 }, 0.84)
                .to('.a4-earth', { fill: '#D84315', scaleX: 1.1, scaleY: 0.9, transformOrigin: '50% 50%', duration: 0.18 }, 0.72)
                .to('.a4-earth', { fill: '#FF7043', scaleX: 1, scaleY: 1, duration: 2.6, ease: 'power2.out' }, 0.9)
                .to('.a4-fire-ring', { opacity: 0.95, duration: 0.25 }, 0.82)
                .to('.a4-fire-ring', { opacity: 0.68, duration: 1.8, ease: 'power2.out' }, 1.07)
                .set('.a4-theia', { opacity: 0 }, 0.8)
                .fromTo('.a4-fragments', { opacity: 0, scale: 0.1, transformOrigin: '50% 50%' }, { opacity: 1, scale: 2, duration: 2.2, ease: 'power1.out' }, 0.8)
                .to('.a4-fragments', { opacity: 0, duration: 1.2 }, 2.9)
                .fromTo('.a4-moon-orbit', { opacity: 0, scale: 0.5, svgOrigin: '0 0' }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 1.85)
                .fromTo('.a4-robot-orbit', { opacity: 0, scale: 0.2, svgOrigin: '0 0' }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 1.95)
                .to('.a4-moon-orbit', {
                    rotation: 360,
                    svgOrigin: '0 0',
                    duration: 20,
                    ease: 'linear',
                    repeat: -1
                }, 3.35)
                .to('.a4-robot-orbit', {
                    rotation: -360,
                    svgOrigin: '0 0',
                    duration: 30,
                    ease: 'linear',
                    repeat: -1
                }, 3.35)
                .call(() => {
                    if (onCompleteRef.current) onCompleteRef.current();
                }, [], 3.5);

        }, containerRef);

        return () => {
            ctx.revert();
        };
    }, [activationKey]);

    return (
        <g ref={containerRef} transform="scale(0.55)" onClick={onReplay} style={{ cursor: onReplay ? 'pointer' : 'default', opacity: activationKey === 0 ? 0 : 1 }}>
            <defs>
                <radialGradient id="impact-flash-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="50%" stopColor="#FFF59D" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#FF8A65" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="earth-fire-ring-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="55%" stopColor="#FF7043" stopOpacity="0" />
                    <stop offset="78%" stopColor="#FFB74D" stopOpacity="0.78" />
                    <stop offset="100%" stopColor="#FF3D00" stopOpacity="0" />
                </radialGradient>
            </defs>

            <g className="theia-scene-container">
                <g className="act4-impact" style={{ opacity: 0 }}>
                    <circle cx="-105" cy="-225" r="1" fill="#FFF" opacity="0.5" />
                    <circle cx="25" cy="-175" r="1.5" fill="#FFF" opacity="0.8" />
                    <circle cx="-175" cy="-45" r="1" fill="#FFF" opacity="0.6" />
                    <circle cx="75" cy="-5" r="2" fill="#FFF" opacity="0.4" />

                    <circle className="a4-earth" cx="0" cy="0" r="100" fill="#1565C0" />
                    <circle className="a4-fire-ring" cx="0" cy="0" r="142" fill="url(#earth-fire-ring-grad)" opacity="0.45" />
                    <circle className="a4-theia" cx="25" cy="-225" r="40" fill="#795548" />
                    <circle className="a4-flash" cx="-25" cy="-100" r="50" fill="url(#impact-flash-grad)" />

                    <g className="a4-fragments">
                        <circle cx="-45" cy="-165" r="5" fill="#FF5722" />
                        <circle cx="15" cy="-185" r="8" fill="#FF7043" />
                        <circle cx="-15" cy="-205" r="4" fill="#FFCC80" />
                        <circle cx="-65" cy="-145" r="6" fill="#D84315" />
                    </g>

                    <g className="a4-moon-orbit">
                        <circle className="a4-moon" cx="-50" cy="-195" r="25" fill="#B0BEC5" />
                        <circle className="a4-moon-crater" cx="-55" cy="-200" r="5" fill="#90A4AE" />
                        <circle className="a4-moon-crater2" cx="-40" cy="-185" r="3" fill="#90A4AE" />
                    </g>

                    <g className="a4-robot-orbit">
                        <OrbitingRobot transform="translate(-200, -25) scale(0.12)" />
                    </g>
                </g>
            </g>
        </g>
    );
};
