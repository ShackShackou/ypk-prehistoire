import React, { useEffect, useRef, useState } from 'react';
import { Music, Play, Pause, Repeat, Volume2, VolumeX } from 'lucide-react';

interface MusicPlayerProps {
    isOpen: boolean;
    shouldPlay: boolean;
    trackUrl: string;
    trackName: string;
}

export default function MusicPlayer({ isOpen, shouldPlay, trackUrl, trackName }: MusicPlayerProps) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const autoplayHandledRef = useRef(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.75);
    const [isMuted, setIsMuted] = useState(false);
    const [loopEnabled, setLoopEnabled] = useState(true);

    useEffect(() => {
        const audio = new Audio(trackUrl);
        audio.preload = 'auto';
        audio.loop = loopEnabled;
        audio.volume = volume;
        audioRef.current = audio;

        const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
        const handleLoadedMetadata = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.pause();
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
            audioRef.current = null;
        };
    }, [trackUrl]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.loop = loopEnabled;
    }, [loopEnabled]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.volume = isMuted ? 0 : volume;
        audio.muted = isMuted;
    }, [isMuted, volume]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !shouldPlay || autoplayHandledRef.current) return;

        autoplayHandledRef.current = true;
        audio.currentTime = 0;
        audio.play().catch((error) => {
            autoplayHandledRef.current = false;
            console.warn('Autoplay prevented', error);
        });
    }, [shouldPlay, trackUrl]);

    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            audio.play().catch((error) => console.warn(error));
        } else {
            audio.pause();
        }
    };

    const seek = (e: React.MouseEvent<HTMLDivElement>) => {
        const audio = audioRef.current;
        if (!audio || !duration) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        audio.currentTime = ratio * duration;
        setCurrentTime(audio.currentTime);
    };

    const toggleMute = () => {
        setIsMuted((prev) => !prev);
    };

    const formatTime = (t: number) => {
        const safeTime = Number.isFinite(t) ? t : 0;
        const m = Math.floor(safeTime / 60).toString().padStart(2, '0');
        const s = Math.floor(safeTime % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 72,
            right: 32,
            zIndex: 210,
            width: 340,
            background: 'rgba(6, 15, 30, 0.94)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0, 240, 255, 0.28)',
            borderRadius: 18,
            padding: 20,
            boxShadow: '0 0 30px rgba(0, 0, 0, 0.8), 0 0 18px rgba(0, 240, 255, 0.12)',
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 12,
                paddingBottom: 10,
                borderBottom: '1px solid rgba(0, 240, 255, 0.12)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Music size={14} color="#00F0FF" />
                    <span style={{
                        fontSize: 10,
                        color: '#00F0FF',
                        textTransform: 'uppercase',
                        letterSpacing: 2,
                        fontWeight: 700,
                    }}>
                        Big Bang Soundtrack
                    </span>
                </div>
                <button
                    onClick={() => setLoopEnabled((prev) => !prev)}
                    style={{
                        background: loopEnabled ? 'rgba(168, 85, 247, 0.18)' : 'rgba(255,255,255,0.06)',
                        border: `1px solid ${loopEnabled ? 'rgba(168, 85, 247, 0.45)' : 'rgba(255,255,255,0.1)'}`,
                        color: loopEnabled ? '#D8B4FE' : 'rgba(255,255,255,0.45)',
                        borderRadius: 999,
                        padding: '4px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        cursor: 'pointer',
                        fontSize: 9,
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        fontWeight: 700,
                    }}
                >
                    <Repeat size={12} />
                    Loop
                </button>
            </div>

            <div style={{
                fontSize: 13,
                color: '#E2E8F0',
                fontWeight: 600,
                marginBottom: 12,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
            }}>
                {trackName}
            </div>

            <div
                onClick={seek}
                style={{
                    width: '100%',
                    height: 5,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: 999,
                    cursor: 'pointer',
                    marginBottom: 8,
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                <div style={{
                    width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #00F0FF, #A855F7)',
                    boxShadow: '0 0 12px rgba(0,240,255,0.45)',
                    borderRadius: 999,
                    transition: 'width 0.1s linear',
                }} />
            </div>

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 10,
                color: 'rgba(255,255,255,0.45)',
                fontFamily: 'monospace',
                marginBottom: 14,
            }}>
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <button
                    onClick={toggleMute}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: isMuted ? '#FF0055' : 'rgba(255,255,255,0.55)',
                        cursor: 'pointer',
                        padding: 4,
                    }}
                >
                    {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        style={{ width: '100%' }}
                    />
                    <span style={{
                        minWidth: 38,
                        textAlign: 'right',
                        fontSize: 10,
                        color: 'rgba(255,255,255,0.45)',
                        fontFamily: 'monospace',
                    }}>
                        {Math.round(volume * 100)}%
                    </span>
                </div>

                <button
                    onClick={togglePlay}
                    style={{
                        background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.18), rgba(168, 85, 247, 0.18))',
                        border: '1px solid rgba(0, 240, 255, 0.35)',
                        borderRadius: '50%',
                        width: 46,
                        height: 46,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#00F0FF',
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        boxShadow: isPlaying ? '0 0 18px rgba(0,240,255,0.22)' : 'none',
                    }}
                >
                    {isPlaying ? <Pause size={20} /> : <Play size={20} style={{ marginLeft: 2 }} />}
                </button>
            </div>
        </div>
    );
}
