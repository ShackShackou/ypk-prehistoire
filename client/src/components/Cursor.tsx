import { useEffect, useRef } from "react";

export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }

      const target = e.target as HTMLElement;
      if (cursorRef.current) {
        if (target.closest('button, .node-group, .close-btn, #info-panel, .timeline-node')) {
          cursorRef.current.classList.add('hover');
        } else {
          cursorRef.current.classList.remove('hover');
        }
      }
    };

    const handleMouseDown = () => {
      if (cursorRef.current) cursorRef.current.classList.add('clicking');
    };

    const handleMouseUp = () => {
      if (cursorRef.current) {
        cursorRef.current.classList.remove('clicking');
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  return (
    <>
      <div
        ref={cursorRef}
        id="custom-cursor"
        className="fixed top-0 left-0 pointer-events-none z-[99999] will-change-transform"
        style={{ marginLeft: '-2px', marginTop: '-1px' }}
      >
        <svg className="cursor-svg" width="16" height="34" viewBox="-2 -2 18 36" xmlns="http://www.w3.org/2000/svg">
          <circle cx="7" cy="0" r="3" fill="none" stroke="#00F0FF" strokeWidth="1" className="cursor-ring" opacity="0" />
          <polygon points="7,0 3,8 5,8 5,6 9,6 9,8 11,8" fill="#78909C" stroke="#546E7A" strokeWidth="0.6" strokeLinejoin="round" className="cursor-tip" />
          <rect x="5" y="6" width="4" height="3" fill="#8D6E63" opacity="0.7" />
          <line x1="7" y1="8" x2="7" y2="32" stroke="#8D6E63" strokeWidth="2.5" strokeLinecap="round" className="cursor-shaft" />
        </svg>
      </div>

      <style>{`
        /* --- DEFAULT STATE --- */
        .cursor-svg {
          transform: scale(1.4) rotate(-35deg);
          transform-origin: 7px 0px;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .cursor-tip {
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), fill 0.2s ease;
          transform-origin: 7px 4px;
        }
        .cursor-shaft {
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), stroke 0.2s ease;
          transform-origin: 7px 8px;
        }

        /* --- HOVER: tip grows = coming toward us (false 3D perspective) --- */
        #custom-cursor.hover .cursor-svg {
          transform: scale(1.4) rotate(-35deg);
        }
        #custom-cursor.hover .cursor-tip {
          transform: scale(1.6);
          fill: #E0E0E0;
          filter: drop-shadow(0 0 6px rgba(0,240,255,0.7));
        }
        #custom-cursor.hover .cursor-shaft {
          transform: scaleY(0.85) scaleX(0.9);
          stroke: #A1887F;
          filter: drop-shadow(0 0 3px rgba(0,240,255,0.3));
        }
        #custom-cursor.hover .cursor-ring {
          animation: cursorPing 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        /* --- CLICK: tip shrinks = pushing away from us (false 3D depth) --- */
        #custom-cursor.clicking .cursor-tip {
          transform: scale(0.5) !important;
          fill: #00F0FF !important;
          filter: drop-shadow(0 0 10px rgba(0,240,255,1)) !important;
          transition: transform 0.1s ease-in, fill 0.1s ease !important;
        }
        #custom-cursor.clicking .cursor-shaft {
          transform: scaleY(1.15) scaleX(1.1) !important;
          stroke: #BCAAA4 !important;
          transition: transform 0.1s ease-in !important;
        }

        @keyframes cursorPing {
          0% { transform: scale(0.5); opacity: 1; stroke-width: 2px; }
          100% { transform: scale(3.5); opacity: 0; stroke-width: 0px; }
        }
      `}</style>
    </>
  );
}