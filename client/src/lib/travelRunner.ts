import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

const NS = "http://www.w3.org/2000/svg";

function svgEl(tag: string, attrs?: Record<string, string>) {
    const el = document.createElementNS(NS, tag);
    if (attrs) {
        Object.keys(attrs).forEach((key) => {
            el.setAttribute(key, attrs[key]);
        });
    }
    return el;
}

function getRefs(layer: SVGGElement) {
    return {
        glow: layer.querySelector("#travel-path-glow") as SVGPathElement,
        core: layer.querySelector("#travel-path-core") as SVGPathElement,
        runner: layer.querySelector("#travel-runner") as SVGGElement,
        pelvis: layer.querySelector("#travel-runner-pelvis") as SVGGElement,
        torso: layer.querySelector("#travel-runner-torso") as SVGGElement,
        head: layer.querySelector("#travel-runner-head") as SVGGElement,
        fgArm: layer.querySelector("#travel-runner-fg-arm") as SVGGElement,
        bgArm: layer.querySelector("#travel-runner-bg-arm") as SVGGElement,
        fgLeg: layer.querySelector("#travel-runner-fg-leg") as SVGGElement,
        bgLeg: layer.querySelector("#travel-runner-bg-leg") as SVGGElement,
        fgCalf: layer.querySelector("#travel-runner-fg-calf") as SVGGElement,
        bgCalf: layer.querySelector("#travel-runner-bg-calf") as SVGGElement
    };
}

function ensureState(layer: any) {
    if (!layer.__travelRunnerState) {
        layer.__travelRunnerState = {
            motionTween: null,
            drawTween: null,
            fadeTween: null,
            runLoop: null
        };
    }
    return layer.__travelRunnerState;
}

function killState(layer: SVGGElement, hideNow: boolean) {
    const refs = getRefs(layer);
    const state = ensureState(layer);

    ["motionTween", "drawTween", "fadeTween", "runLoop"].forEach((key) => {
        if (state[key] && typeof state[key].kill === "function") {
            state[key].kill();
        }
        state[key] = null;
    });

    if (hideNow && refs.runner) {
        gsap.set(layer, { opacity: 0 });
        gsap.set(refs.runner, { opacity: 0, x: -9999, y: -9999, rotation: 0 });
    }
}

function buildTravelPath(from: { x: number; y: number }, to: { x: number; y: number }, options?: any) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt((dx * dx) + (dy * dy));
    let lift = Math.max(240, Math.min(760, (Math.abs(dx) * 0.18) + (Math.abs(dy) * 0.08) + 160));
    let bend = Math.max(120, Math.min(420, Math.abs(dx) * 0.12));
    const dir = dx >= 0 ? 1 : -1;

    if (options && typeof options.lift === "number") lift = options.lift;
    if (options && typeof options.bend === "number") bend = options.bend;

    const cp1x = from.x + (dx * 0.32) + (bend * dir);
    const cp1y = from.y - lift;
    const cp2x = from.x + (dx * 0.68) - (bend * dir * 0.55);
    const cp2y = to.y - lift;

    return {
        d: `M${from.x},${from.y} C${cp1x},${cp1y} ${cp2x},${cp2y} ${to.x},${to.y}`,
        distance: dist
    };
}

export function buildLayer(svgRoot: SVGSVGElement | SVGGElement) {
    const existing = svgRoot.querySelector("#travel-layer");
    if (existing) return existing as SVGGElement;

    const layer = svgEl("g", {
        id: "travel-layer",
        opacity: "0",
        "pointer-events": "none"
    });

    const glow = svgEl("path", {
        id: "travel-path-glow",
        d: "",
        fill: "none",
        stroke: "#38BDF8",
        "stroke-width": "26",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: "0.28"
    });

    const core = svgEl("path", {
        id: "travel-path-core",
        d: "",
        fill: "none",
        stroke: "#7DD3FC",
        "stroke-width": "9",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: "0.95"
    });

    const runner = svgEl("g", { id: "travel-runner", opacity: "0" });
    const offset = svgEl("g", {
        id: "travel-runner-offset",
        transform: "translate(0,-68) scale(1.12)"
    });

    const shadow = svgEl("ellipse", {
        id: "travel-runner-shadow",
        cx: "0",
        cy: "38",
        rx: "22",
        ry: "7",
        fill: "#0F172A",
        opacity: "0.22"
    });

    const pelvis = svgEl("g", { id: "travel-runner-pelvis", transform: "translate(0,4)" });
    const torso = svgEl("g", { id: "travel-runner-torso", "transform-origin": "0 0" });

    torso.appendChild(svgEl("path", {
        d: "M-12,-16 Q0,-24 12,-16 L14,12 Q0,20 -14,12 Z",
        fill: "#0F172A",
        stroke: "#7DD3FC",
        "stroke-width": "2.5"
    }));
    torso.appendChild(svgEl("path", {
        d: "M-7,-11 L7,-11 L9,8 Q0,12 -9,8 Z",
        fill: "#38BDF8",
        opacity: "0.75"
    }));
    torso.appendChild(svgEl("path", {
        d: "M-4,-4 L4,-4",
        stroke: "#E0F2FE",
        "stroke-width": "2",
        "stroke-linecap": "round"
    }));

    const head = svgEl("g", {
        id: "travel-runner-head",
        transform: "translate(0,-28)",
        "transform-origin": "0 0"
    });
    head.appendChild(svgEl("rect", {
        x: "-11",
        y: "-12",
        width: "22",
        height: "18",
        rx: "6",
        fill: "#0F172A",
        stroke: "#7DD3FC",
        "stroke-width": "2.5"
    }));
    head.appendChild(svgEl("circle", { cx: "-4", cy: "-3", r: "2", fill: "#A5F3FC" }));
    head.appendChild(svgEl("circle", { cx: "4", cy: "-3", r: "2", fill: "#A5F3FC" }));
    head.appendChild(svgEl("path", {
        d: "M-4,3 Q0,6 4,3",
        stroke: "#A5F3FC",
        "stroke-width": "1.6",
        fill: "none",
        "stroke-linecap": "round"
    }));
    head.appendChild(svgEl("path", {
        d: "M0,-12 L0,-17",
        stroke: "#7DD3FC",
        "stroke-width": "2",
        "stroke-linecap": "round"
    }));
    head.appendChild(svgEl("circle", { cx: "0", cy: "-19", r: "2.5", fill: "#38BDF8" }));
    torso.appendChild(head);

    const bgArm = svgEl("g", {
        id: "travel-runner-bg-arm",
        transform: "translate(10,-10)",
        "transform-origin": "0 0"
    });
    bgArm.appendChild(svgEl("path", {
        d: "M0,0 L9,8 L6,18",
        fill: "none",
        stroke: "#67E8F9",
        "stroke-width": "4",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
    }));

    const fgArm = svgEl("g", {
        id: "travel-runner-fg-arm",
        transform: "translate(-10,-10)",
        "transform-origin": "0 0"
    });
    fgArm.appendChild(svgEl("path", {
        d: "M0,0 L-11,10 L-5,20",
        fill: "none",
        stroke: "#E0F2FE",
        "stroke-width": "4.5",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
    }));

    torso.appendChild(bgArm);
    torso.appendChild(fgArm);

    const bgLeg = svgEl("g", {
        id: "travel-runner-bg-leg",
        transform: "translate(7,12)",
        "transform-origin": "0 0"
    });
    bgLeg.appendChild(svgEl("path", {
        d: "M0,0 L2,14",
        fill: "none",
        stroke: "#67E8F9",
        "stroke-width": "4.5",
        "stroke-linecap": "round"
    }));
    const bgCalf = svgEl("g", {
        id: "travel-runner-bg-calf",
        transform: "translate(2,14)",
        "transform-origin": "0 0"
    });
    bgCalf.appendChild(svgEl("path", {
        d: "M0,0 L8,11 L16,11",
        fill: "none",
        stroke: "#67E8F9",
        "stroke-width": "4.5",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
    }));
    bgLeg.appendChild(bgCalf);

    const fgLeg = svgEl("g", {
        id: "travel-runner-fg-leg",
        transform: "translate(-7,12)",
        "transform-origin": "0 0"
    });
    fgLeg.appendChild(svgEl("path", {
        d: "M0,0 L-2,15",
        fill: "none",
        stroke: "#E0F2FE",
        "stroke-width": "5",
        "stroke-linecap": "round"
    }));
    const fgCalf = svgEl("g", {
        id: "travel-runner-fg-calf",
        transform: "translate(-2,15)",
        "transform-origin": "0 0"
    });
    fgCalf.appendChild(svgEl("path", {
        d: "M0,0 L-10,11 L-18,11",
        fill: "none",
        stroke: "#E0F2FE",
        "stroke-width": "5",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
    }));
    fgLeg.appendChild(fgCalf);

    pelvis.appendChild(torso);
    pelvis.appendChild(bgLeg);
    pelvis.appendChild(fgLeg);

    const streaks = svgEl("g", {
        id: "travel-runner-streaks",
        transform: "translate(-26,-8)",
        stroke: "#7DD3FC",
        "stroke-width": "2",
        "stroke-linecap": "round",
        opacity: "0.65"
    });
    streaks.appendChild(svgEl("line", { x1: "-8", y1: "0", x2: "2", y2: "0" }));
    streaks.appendChild(svgEl("line", { x1: "-12", y1: "8", x2: "-1", y2: "8" }));
    streaks.appendChild(svgEl("line", { x1: "-10", y1: "16", x2: "4", y2: "16" }));

    offset.appendChild(shadow);
    offset.appendChild(pelvis);
    offset.appendChild(streaks);
    runner.appendChild(offset);

    layer.appendChild(glow);
    layer.appendChild(core);
    layer.appendChild(runner);
    svgRoot.appendChild(layer);

    return layer as SVGGElement;
}

function startRunLoop(layer: SVGGElement) {
    const refs = getRefs(layer);
    const state = ensureState(layer);

    if (state.runLoop) return state.runLoop;

    const parts = [refs.pelvis, refs.torso, refs.head, refs.fgArm, refs.bgArm, refs.fgLeg, refs.bgLeg, refs.fgCalf, refs.bgCalf];
    gsap.set(parts, { clearProps: "all" });

    const spd = 0.25;
    const tl = gsap.timeline({ repeat: -1 });

    tl.to(refs.pelvis, { y: -8, duration: spd, yoyo: true, repeat: -1, ease: "sine.inOut" }, 0)
        .to(refs.torso, { y: -6, rotation: 5, duration: spd, yoyo: true, repeat: -1, ease: "sine.inOut" }, 0)
        .to(refs.head, { rotation: -3, duration: spd, yoyo: true, repeat: -1, ease: "sine.inOut" }, 0)
        .to(refs.fgArm, { rotation: -40, duration: spd * 2, ease: "sine.inOut" }, 0)
        .to(refs.fgArm, { rotation: 35, duration: spd * 2, ease: "sine.inOut" }, spd * 2)
        .to(refs.bgArm, { rotation: 45, duration: spd * 2, ease: "sine.inOut" }, 0)
        .to(refs.bgArm, { rotation: -30, duration: spd * 2, ease: "sine.inOut" }, spd * 2)
        .to(refs.fgLeg, { rotation: 40, duration: spd * 2, ease: "sine.inOut" }, 0)
        .to(refs.fgCalf, { rotation: -10, duration: spd, ease: "power1.in" }, 0)
        .to(refs.fgCalf, { rotation: 30, duration: spd, ease: "power1.out" }, spd)
        .to(refs.fgLeg, { rotation: -30, duration: spd * 2, ease: "sine.inOut" }, spd * 2)
        .to(refs.fgCalf, { rotation: 45, duration: spd * 1.5, ease: "power1.inOut" }, spd * 2)
        .to(refs.fgCalf, { rotation: -10, duration: spd * 0.5, ease: "power1.in" }, spd * 3.5)
        .to(refs.bgLeg, { rotation: -30, duration: spd * 2, ease: "sine.inOut" }, 0)
        .to(refs.bgCalf, { rotation: 45, duration: spd * 1.5, ease: "power1.inOut" }, 0)
        .to(refs.bgCalf, { rotation: -10, duration: spd * 0.5, ease: "power1.in" }, spd * 1.5)
        .to(refs.bgLeg, { rotation: 40, duration: spd * 2, ease: "sine.inOut" }, spd * 2)
        .to(refs.bgCalf, { rotation: -10, duration: spd, ease: "power1.in" }, spd * 2)
        .to(refs.bgCalf, { rotation: 30, duration: spd, ease: "power1.out" }, spd * 3);

    state.runLoop = tl;
    return tl;
}

export function playTravelRunner(layer: SVGGElement, from: { x: number; y: number }, to: { x: number; y: number }, options?: any) {
    const refs = getRefs(layer);
    const state = ensureState(layer);
    const settings = options || {};

    let pathInfo = { d: "", distance: 1000 };
    if (settings.pathString) {
        pathInfo.d = settings.pathString;
        pathInfo.distance = Math.sqrt(Math.pow(to.x - from.x, 2) + Math.pow(to.y - from.y, 2)) * 1.2;
    } else {
        pathInfo = buildTravelPath(from, to, settings.path);
    }

    // Increase duration for better visibility
    const duration = typeof settings.duration === "number"
        ? settings.duration
        : Math.max(2.5, Math.min(4.5, pathInfo.distance / 800));

    killState(layer, true);

    refs.glow.setAttribute("d", pathInfo.d);
    refs.core.setAttribute("d", pathInfo.d);

    const length = refs.core.getTotalLength();
    gsap.set(layer, { opacity: 1 });
    gsap.set([refs.glow, refs.core], {
        strokeDasharray: length + 24,
        strokeDashoffset: length + 24,
        opacity: 1
    });
    gsap.set(refs.runner, {
        opacity: 1,
        x: -9999,
        y: -9999,
        rotation: 0,
        transformOrigin: "50% 50%"
    });

    startRunLoop(layer);

    state.drawTween = gsap.to([refs.glow, refs.core], {
        strokeDashoffset: 0,
        duration: duration * 0.82,
        ease: "power2.out",
        overwrite: "auto"
    });

    const isRev = !!settings.reverse;
    gsap.set(refs.runner, { scaleX: isRev ? -1 : 1 });

    let motionTween: any = null;
    motionTween = gsap.to(refs.runner, {
        duration: duration,
        ease: "power1.inOut",
        overwrite: "auto",
        motionPath: {
            path: refs.core,
            align: refs.core,
            alignOrigin: [0.5, 0.5],
            autoRotate: isRev ? 180 : true,
            start: isRev ? 1 : 0,
            end: isRev ? 0 : 1
        },
        onUpdate: function () {
            if (typeof settings.followCamera === "function") {
                const tween = motionTween || this;
                const progress = tween.progress();
                const point = refs.core.getPointAtLength(length * progress);
                settings.followCamera({
                    x: point.x,
                    y: point.y,
                    progress: progress,
                    distance: length
                });
            }
        },
        onComplete: function () {
            state.fadeTween = gsap.to(layer, {
                opacity: 0,
                duration: 0.28,
                delay: 0.08,
                onComplete: function () {
                    killState(layer, true);
                }
            });
        }
    });

    state.motionTween = motionTween;
    return motionTween;
}
