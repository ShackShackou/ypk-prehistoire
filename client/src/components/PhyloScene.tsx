import React, { useState, useMemo } from 'react';
import { getFlatTree, FlatPhyloNode } from '../data/phylogeneticData';

export const PhyloScene = ({ transform }: { transform?: string }) => {
    const [hoveredNode, setHoveredNode] = useState<string | null>(null);

    // Filter to only keep the main evolutionary path and arrange linearly
    const mainNodes = useMemo(() => {
        const nodes = getFlatTree().filter(n => n.isMainPath).sort((a, b) => a.depth - b.depth);
        return nodes.map((n, i) => ({ ...n, x: i * 280, y: 0 }));
    }, []);

    const PADDING = 60;
    const centerY = PADDING + 40;

    return (
        <g transform={transform}>
            <defs>
                <filter id="phylo-glow-main">
                    <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
                <filter id="phylo-glow-sapiens">
                    <feGaussianBlur stdDeviation="12" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            <g transform="translate(0, 150)">
                {/* Main continuous horizontal line (Chemin de fer) */}
                {mainNodes.length > 0 && (
                    <line
                        x1={mainNodes[0].x + PADDING + 100}
                        y1={centerY}
                        x2={mainNodes[mainNodes.length - 1].x + PADDING}
                        y2={centerY}
                        stroke="#00F0FF"
                        strokeWidth={4}
                        opacity={0.6}
                        filter="url(#phylo-glow-main)"
                    />
                )}

                {/* Draw nodes */}
                {mainNodes.map((node, index) => {
                    const nx = node.x + PADDING;
                    const ny = centerY - 25; // Center box vertically on the line
                    const isHovered = hoveredNode === node.id;
                    const isSapiens = node.id === 'homo_sapiens';
                    const isHomo = node.id === 'homo';

                    let bgColor = 'rgba(0, 30, 60, 0.9)';
                    let borderColor = 'rgba(0, 240, 255, 0.4)';
                    let textColor = '#E2E8F0';
                    let labelSize = 16;

                    if (isSapiens) {
                        bgColor = 'rgba(0, 240, 255, 0.15)';
                        borderColor = '#00F0FF';
                        textColor = '#00F0FF';
                        labelSize = 18;
                    } else if (isHomo) {
                        bgColor = 'rgba(168, 85, 247, 0.15)';
                        borderColor = '#A855F7';
                        textColor = '#A855F7';
                    }

                    if (isHovered) {
                        bgColor = 'rgba(0, 60, 100, 0.95)';
                        borderColor = '#00F0FF';
                    }

                    const boxW = 200;
                    const boxH = node.sublabel ? 54 : 40;
                    const boxY = centerY - boxH / 2;

                    return (
                        <g
                            key={node.id}
                            onMouseEnter={() => setHoveredNode(node.id)}
                            onMouseLeave={() => setHoveredNode(null)}
                            style={{ cursor: 'pointer' }}
                        >
                            {/* Connection node point */}
                            <circle cx={nx} cy={centerY} r={6} fill="#00F0FF" opacity={0.8} filter="url(#phylo-glow-main)" />

                            {/* Node box */}
                            <rect
                                x={nx - boxW / 2}
                                y={boxY}
                                width={boxW}
                                height={boxH}
                                rx={12}
                                fill={bgColor}
                                stroke={borderColor}
                                strokeWidth={isSapiens ? 3 : 2}
                                filter={isSapiens || isHovered ? 'url(#phylo-glow-sapiens)' : 'none'}
                                style={{ transition: 'all 0.3s' }}
                            />

                            {/* Label */}
                            <text
                                x={nx}
                                y={boxY + (node.sublabel ? 22 : boxH / 2 + 5)}
                                textAnchor="middle"
                                fontSize={labelSize}
                                fontWeight={700}
                                fill={textColor}
                                fontFamily="'Inter', 'Montserrat', sans-serif"
                                style={{ transition: 'fill 0.3s' }}
                            >
                                {node.label}
                            </text>

                            {/* Sublabel */}
                            {node.sublabel && (
                                <text
                                    x={nx}
                                    y={boxY + 42}
                                    textAnchor="middle"
                                    fontSize={12}
                                    fill="rgba(0, 240, 255, 0.6)"
                                    fontFamily="'Inter', sans-serif"
                                    fontStyle="italic"
                                >
                                    {node.sublabel}
                                </text>
                            )}

                            {/* Sapiens final marker */}
                            {isSapiens && (
                                <g transform={`translate(${nx}, ${boxY - 40})`}>
                                    <text textAnchor="middle" fontSize={28}>⭐</text>
                                    <text y={-30} textAnchor="middle" fontSize={14} fill="#FFD700" fontWeight={700} fontFamily="'Orbitron', sans-serif" letterSpacing={3}>
                                        NOUS
                                    </text>
                                </g>
                            )}
                        </g>
                    );
                })}
            </g>
        </g>
    );
};
