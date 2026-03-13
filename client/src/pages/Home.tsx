import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import ParticlesBackground from "../components/ParticlesBackground";
import Cursor from "../components/Cursor";
import InfoPanel from "../components/InfoPanel";
import EvolutionTree from "../components/EvolutionTree";
import Timeline from "../components/Timeline";
import PresenterDesk from "../components/PresenterDesk";
import EasterEggs from "../components/EasterEggs";
import Badges from "../components/Badges";
import Quiz from "../components/Quiz";
import MusicPlayer from "../components/MusicPlayer";
import StartScreen from "../components/StartScreen";
import BigBangIntro from "../components/BigBangIntro";
import CreditsScreen from "../components/CreditsScreen";
import TreeNav from "../components/TreeNav";
import BipediePanel from "../components/BipediePanel";
import ClimatePanel from "../components/ClimatePanel";
import LifestylePanel from "../components/LifestylePanel";
import { ChatOverlay } from "../components/ChatOverlay"; // Added ChatOverlay import
import { RobotCompanion } from "../components/RobotCompanion";
import { SubStepRoller } from "../components/SubStepRoller";
import { stepsData } from "../data/evolutionData";
import { soundEngine } from "../lib/soundEngine";
import { CLOSE_VIEW_SCALE, STEP_SCENE_FOCUS_OFFSET_X, STEP_SCENE_FOCUS_OFFSET_Y } from "../utils/travelMath";
import { BookOpen, TreePine, Map, Music, Plus, Award, X, Trophy, Home as HomeIcon, Footprints, ThermometerSun, Utensils, Gamepad2 } from "lucide-react";

export default function Home() {
  const [started, setStarted] = useState(false);
  const [bigBangDone, setBigBangDone] = useState(false);
  const [badgesReady, setBadgesReady] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [targetStep, setTargetStep] = useState<number>(-1);
  const [panelOpen, setPanelOpen] = useState<boolean>(false);
  const [panelHidden, setPanelHidden] = useState<boolean>(false);
  const [quizOpen, setQuizOpen] = useState<boolean>(false);
  const [warpFlash, setWarpFlash] = useState<boolean>(false);
  const [revealedSteps, setRevealedSteps] = useState<Set<number>>(new Set([0]));
  const visitedSteps = useRef<Set<number>>(new Set([0]));
  const [subStepIndex, setSubStepIndex] = useState(0);
  const [subStepMode, setSubStepMode] = useState(false);
  const [isGlobalView, setIsGlobalView] = useState(true);
  const lastViewedStep = useRef<number>(0);

  const [activationKey, setActivationKey] = useState<number>(0);
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicAutoplayRequested, setMusicAutoplayRequested] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [bipedieOpen, setBipedieOpen] = useState(false);
  const [climateOpen, setClimateOpen] = useState(false);
  const [lifestyleOpen, setLifestyleOpen] = useState(false);
  const [treeNavOpen, setTreeNavOpen] = useState(false);
  const [trophyListOpen, setTrophyListOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });

  /* Disabled sounds for performance (User Request)
  useEffect(() => {
    const initAudio = () => {
      soundEngine.init();
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
    window.addEventListener('click', initAudio);
    window.addEventListener('keydown', initAudio);
    return () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
  }, []);
  */

  const updateCamera = (
    x: number,
    y: number,
    scale: number = 1,
    isTargetingNode: boolean = false,
    focusOffsetX: number = 0,
    focusOffsetY: number = 0,
  ) => {
    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    // When targeting a node, the info panel (500px) will slide in from right,
    // so offset the scene left by half the panel width to keep it visually centered
    const panelOffset = isTargetingNode ? 500 : 0;
    // SVG viewBox starts at x=-1500, so SVG coord x maps to pixel (x - (-1500)) = (x + 1500)
    const pixelX = (x + focusOffsetX + 1500) * scale;
    const pixelY = (y - focusOffsetY) * scale;
    const transX = ((vpW - panelOffset) / 2) - pixelX;
    const transY = (vpH / 2) - pixelY;
    setTransform({ x: transX, y: transY, scale });
  };

  const updateCameraToScreenPoint = (
    x: number,
    y: number,
    scale: number,
    screenX: number,
    screenY: number,
    focusOffsetX: number = 0,
    focusOffsetY: number = 0,
  ) => {
    const pixelX = (x + focusOffsetX + 1500) * scale;
    const pixelY = (y - focusOffsetY) * scale;
    setTransform({
      x: screenX - pixelX,
      y: screenY - pixelY,
      scale,
    });
  };

  const focusSubStepScene = (index: number) => {
    if (index < 0 || index >= stepsData.length) return;
    const data = stepsData[index];
    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    const rollerWidth = 724;
    const rollerHeight = 868;
    const markerColumnWidth = 72;
    const markerTopOffset = 142;
    const markerX = (vpW / 2) - (rollerWidth / 2) + (markerColumnWidth / 2);
    const markerY = (vpH / 2) - (rollerHeight / 2) + markerTopOffset;
    const scale = 1.8;
    const screenX = markerX;
    const screenY = markerY - 126;
    updateCameraToScreenPoint(data.x, data.y, scale, screenX, screenY);
  };

  const zoomGlobal = () => {
    setPanelOpen(false);
    setSubStepMode(false);
    setSubStepIndex(0);
    if (currentStep >= 0) lastViewedStep.current = currentStep;
    setCurrentStep(-1);
    setTargetStep(-1);
    setIsTransitioning(false);
    setIsGlobalView(true);
    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    const scale = Math.min(vpW / 7600, vpH / 4200) * 0.82;
    updateCamera(2800, 2100, scale, false);
  };

  const zoomBack = () => {
    setIsGlobalView(false);
    const stepIdx = lastViewedStep.current;
    if (stepIdx >= 0 && stepIdx < stepsData.length) {
      activateStep(stepIdx);
    }
  };

  // If currentStep is -1 and we are not in global view bounding box, we are likely in a Spatial UI
  // transform.x is the screen pan. Since 0 is center, if we pan to +18000 it will be highly negative.
  const isFarAway = transform.x < -8000 || transform.x > 8000;

  const focusStep = (index: number) => {
    if (index < 0 || index >= stepsData.length) return;

    if (currentStep !== index) {
      // soundEngine.playTimeWarp();
      // Warp flash disabled — scenes stay visible
      // setWarpFlash(true);
      // setTimeout(() => setWarpFlash(false), 600);
    }

    setPanelHidden(true);

    const data = stepsData[index];
    // Only move camera directly when NOT traveling between steps
    // (the travel useEffect in EvolutionTree handles the camera pan during travel)
    if (currentStep < 0) {
      updateCamera(data.x, data.y, CLOSE_VIEW_SCALE, false, STEP_SCENE_FOCUS_OFFSET_X, STEP_SCENE_FOCUS_OFFSET_Y);
    }
  };

  const commitArrivedStep = useCallback((index: number) => {
    setCurrentStep(index);
    setTargetStep(index);
    setIsTransitioning(false);
  }, []);

  const activateStep = (index: number) => {
    if (isTransitioning) return;

    setIsGlobalView(false);
    setSubStepMode(false);
    setSubStepIndex(0);
    if (currentStep !== index) focusStep(index);

    const isFirstVisit = !visitedSteps.current.has(index);
    const isNodeToNodeTravel = currentStep >= 0 && currentStep !== index;
    const PRE_ZOOM = 650;
    const TRAVEL = 3350;
    const travelArrivalMs = PRE_ZOOM + TRAVEL;
    const arrivalAnimationDelay = isNodeToNodeTravel ? travelArrivalMs : 800;
    const revealDelay = isNodeToNodeTravel && isFirstVisit
      ? travelArrivalMs
      : currentStep === index ? 0 : 800;

    if (isNodeToNodeTravel) {
      setTargetStep(index);
      setIsTransitioning(true);
    } else {
      commitArrivedStep(index);
    }

    if (index === 2) {
      const replayTheia = () => {
        setActivationKey(prev => prev + 1);
      };

      if (currentStep === 2) {
        replayTheia(); // Replay explicitly when clicked while already focused
      } else {
        setTimeout(replayTheia, arrivalAnimationDelay);
      }
    }

    setTimeout(() => {
      if (isFirstVisit) {
        visitedSteps.current.add(index);
        setRevealedSteps(prev => new Set(prev).add(index));



        // Raptor easter egg
        if (index === 8) {
          setTimeout(() => {
            if (window.triggerRaptor) window.triggerRaptor();
          }, 500);
        }
      }
    }, revealDelay);

    setTimeout(() => {
      // Start destination scene animations only after the travel has visually settled.
      const nodeGroup = document.getElementById('node-' + index);
      if (nodeGroup) {
        const anims = nodeGroup.querySelectorAll('animate, animateTransform, animateMotion');
        anims.forEach((anim: any) => {
          if (typeof anim.beginElement === 'function') {
            try { anim.beginElement(); } catch (e) { }
          }
        });
      }
    }, arrivalAnimationDelay);
    // Panel does NOT auto-open — user clicks the side-tab to open it
  };

  const nextStep = () => {
    if (isTransitioning) return;
    soundEngine.playClick();
    if (subStepMode) {
      setSubStepMode(false);
    }
    setSubStepIndex(0);

    let targetStep = currentStep + 1;
    if (isGlobalView && lastViewedStep.current >= 0) {
      targetStep = lastViewedStep.current + 1;
    }

    if (targetStep < stepsData.length) {
      activateStep(targetStep);
    }
  };

  const addSubStep = () => {
    const step = currentStep >= 0 ? stepsData[currentStep] : null;
    const subs = step?.subSteps || [];
    if (subStepIndex < subs.length) {
      setSubStepIndex(subStepIndex + 1);
    }
  };

  const prevStep = () => {
    if (isTransitioning) return;
    soundEngine.playClick();
    if (subStepMode) setSubStepMode(false);
    setSubStepIndex(0);
    if (currentStep > 0) {
      activateStep(currentStep - 1);
    } else {
      zoomGlobal();
    }
  };

  useEffect(() => {
    if (!started) return;
    // activateStep(0) is now handled by BigBangIntro onComplete
    const handleResize = () => {
      if (currentStep >= 0) {
        if (subStepMode) {
          focusSubStepScene(currentStep);
        } else {
          updateCamera(stepsData[currentStep].x, stepsData[currentStep].y, CLOSE_VIEW_SCALE, false, STEP_SCENE_FOCUS_OFFSET_X, STEP_SCENE_FOCUS_OFFSET_Y);
        }
      } else {
        zoomGlobal();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [started, currentStep, subStepMode]);

  // Camera recenter on panel open/close has been REMOVED as per user request
  // so the scene remains still when the info panel opens.
  useEffect(() => {
    // We only want to log or trigger minor state here if needed, but DO NOT update camera.
  }, [panelOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (quizOpen) return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); nextStep(); }
      if (e.key === 'ArrowLeft') prevStep();
      if (e.key === 'Escape') zoomGlobal();
      if (e.key.toLowerCase() === 'h') {
        soundEngine.playClick();
        setPanelHidden(prev => !prev);
      }
      if (e.key.toLowerCase() === 'f') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => { });
        } else {
          document.exitFullscreen().catch(() => { });
        }
      }
      const num = parseInt(e.key);
      if (!isNaN(num) && num >= 0 && num <= 9) {
        activateStep(num);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep, panelOpen, panelHidden, quizOpen]);

  // Removed camera update depending on panelHidden/panelOpen.
  useEffect(() => {
    // Kept empty to respect constraint: no scene shift.
  }, [panelHidden, panelOpen]);

  useEffect(() => {
    // Play Toasty when the compact Theia impact has settled into the orbit tableau.
    if (currentStep === 2 && !isGlobalView) {
      const toastyTimer = setTimeout(() => {
        if (window.triggerToasty) window.triggerToasty();
      }, 3400);

      return () => clearTimeout(toastyTimer);
    }
  }, [currentStep, isGlobalView, activationKey]);

  return (
    <div className="w-screen h-screen overflow-hidden bg-background font-sans text-foreground">
      {!started && <StartScreen onStart={() => { setStarted(true); }} />}
      {started && !bigBangDone && (
        <BigBangIntro
          onTriggerMusic={() => setMusicAutoplayRequested(true)}
          onComplete={() => {
            setBigBangDone(true);
            setTimeout(() => activateStep(0), 100);
            setTimeout(() => setBadgesReady(true), 5000);
          }}
        />
      )}
      <style>{`@keyframes uiFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>

      {warpFlash && (
        <div className="fixed inset-0 z-[200] pointer-events-none warp-flash" />
      )}

      <ParticlesBackground currentStep={currentStep} />
      {bigBangDone && <Cursor />}
      {bigBangDone && <EasterEggs />}
      {badgesReady && <Badges currentStep={currentStep} showList={trophyListOpen} onCloseList={() => setTrophyListOpen(false)} />}

      {bigBangDone && <Timeline stepsData={stepsData} currentStep={currentStep} onStepClick={activateStep} panelOpen={panelOpen} />}

      <Quiz
        stepIndex={currentStep >= 0 ? currentStep : 0}
        isOpen={quizOpen}
        onClose={() => setQuizOpen(false)}
      />

      {bigBangDone && (
        <header className={`fixed top-8 left-6 z-[100] pointer-events-none transition-all duration-700 ${panelOpen ? 'blur-[3px] opacity-40' : ''}`} style={{ animation: 'uiFadeIn 1s ease forwards' }}>
          <h1 className="m-0 font-display text-2xl text-white drop-shadow-[0_0_15px_#00F0FF] tracking-widest uppercase">
            {currentStep >= 0
              ? stepsData[currentStep]?.title
              : transform.x < -3000
                ? "Arbre Phylogénétique"
                : transform.x > 3000
                  ? "Migrations d'Homo Sapiens"
                  : "L'Arbre de l'Évolution"}
          </h1>
          <h2 className={`m-0 mt-1.5 text-xs tracking-[4px] font-normal uppercase text-neon-cyan`}>
            {currentStep >= 0
              ? stepsData[currentStep]?.date
              : transform.x < -3000
                ? "Des 3 Domaines du Vivant à Homo Sapiens"
                : transform.x > 3000
                  ? "De -300 000 à -10 000 ans"
                  : "Archives Paléontologiques"}
          </h2>
        </header>
      )}

      <div id="tree-container-wrapper"
        className={`absolute inset-0 transition-all duration-700 ${panelOpen ? 'blur-[4px] opacity-80' : ''}`}
        style={{ transformStyle: 'preserve-3d', perspective: '2000px' }}>
        <EvolutionTree
          currentStep={targetStep}
          displayStep={currentStep}
          stepsData={stepsData}
          revealedSteps={revealedSteps}
          onNodeClick={activateStep}
          onNodeActivate={activateStep}
          transform={transform}
          onTransformChange={setTransform}
          onTravelComplete={commitArrivedStep}
          activationKey={activationKey}
          onReplayTheia={() => {
            if (currentStep === 2) setActivationKey(prev => prev + 1);
            else activateStep(2);
          }}
          subStepMode={subStepMode}
          subStepIndex={subStepIndex}
          onSubStepClick={(si: number) => {
            soundEngine.playClick();
            setSubStepIndex(si);
            setPanelOpen(false);
            setPanelHidden(true);
            if (currentStep >= 0) {
              focusSubStepScene(currentStep);
            }
          }}
          onClickBackground={() => {
            if (panelOpen) {
              setPanelOpen(false);
            }
          }}
        />
      </div>

      {bigBangDone && (
        <div className="fixed bottom-[4.5rem] inset-x-0 z-[100] pointer-events-none flex flex-col items-center gap-3" style={{
          animation: 'uiFadeIn 1s ease 0.3s both',
          transition: 'filter 0.5s ease, opacity 0.5s ease',
          filter: panelOpen ? 'blur(4px)' : 'none',
          opacity: panelOpen ? 0.6 : 1
        }}>

          {/* Depth Exploration Button (A part) */}
          {(!isGlobalView && currentStep >= 0 && stepsData[currentStep]?.subSteps && stepsData[currentStep].subSteps.length > 0) && (
            <div className="pointer-events-auto" style={{
              transition: 'filter 0.5s ease',
              filter: panelOpen ? 'blur(3px)' : 'none',
              opacity: panelOpen ? 0.7 : 1,
            }}>
              <button
                className="nav-btn flex items-center justify-center gap-1.5"
                onClick={() => {
                  soundEngine.playClick();
                  if (!subStepMode) {
                    setSubStepMode(true);
                    setSubStepIndex(0);
                    focusSubStepScene(currentStep);
                  } else {
                    setSubStepMode(false);
                    setSubStepIndex(0);
                    const data = stepsData[currentStep];
                    updateCamera(data.x, data.y, CLOSE_VIEW_SCALE, false, STEP_SCENE_FOCUS_OFFSET_X, STEP_SCENE_FOCUS_OFFSET_Y);
                  }
                }}
                onMouseEnter={() => soundEngine.playHover()}
                style={{
                  width: '160px',
                  display: 'flex',
                  justifyContent: 'center',
                  padding: '4px 8px',
                  borderRadius: '30px',
                  fontSize: '13px',
                  borderColor: subStepMode ? '#FF6B6B' : '#00FF88',
                  color: subStepMode ? '#FF6B6B' : '#00FF88',
                  backgroundColor: subStepMode ? 'rgba(255,107,107,0.1)' : 'rgba(0,255,136,0.1)',
                  boxShadow: subStepMode ? '0 0 15px rgba(255,107,107,0.2)' : '0 0 15px rgba(0,255,136,0.2)'
                }}
              >
                {subStepMode ? <><X size={14} /> Fermer l'Explorer</> : <><Plus size={14} /> Explorer l'époque</>}
              </button>
            </div>
          )}

          {/* Main Navigation (Linear) */}
          <div id="controls" className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center pointer-events-auto" style={{
            transition: 'filter 0.5s ease',
            filter: panelOpen ? 'blur(3px)' : 'none',
            opacity: panelOpen ? 0.7 : 1,
            width: '460px'
          }}>
            <div className="flex justify-end">
              <button className="nav-btn" disabled={isTransitioning} onClick={prevStep} onMouseEnter={() => soundEngine.playHover()}>◀ Précédent</button>
            </div>
            <button
              className="nav-btn flex items-center justify-center"
              disabled={isTransitioning}
              onClick={() => {
                if (isTransitioning) return;
                soundEngine.playClick();
                if (isGlobalView) {
                  zoomBack();
                } else {
                  zoomGlobal();
                  setSubStepMode(false);
                }
              }}
              onMouseEnter={() => soundEngine.playHover()}
              style={{
                borderColor: 'var(--color-neon-gold)',
                color: 'var(--color-neon-gold)',
                minWidth: '180px'
              }}
            >
              {isGlobalView ? '🔍 Vue Rapprochée' : '🌍 Vue Globale'}
            </button>
            <div className="flex justify-start">
              <button className="nav-btn" disabled={isTransitioning} onClick={nextStep} onMouseEnter={() => soundEngine.playHover()}>Suivant ▶</button>
            </div>
          </div>
        </div>
      )}

      {/* === SUBSTEP SCROLL MENU (LE ROULEAU) === */}
      {subStepMode && currentStep >= 0 && stepsData[currentStep] && (
        <SubStepRoller 
           step={stepsData[currentStep]} 
           subStepIndex={subStepIndex} 
           setSubStepIndex={setSubStepIndex} 
        />
      )}

      {bigBangDone && <InfoPanel
        step={currentStep >= 0 ? stepsData[currentStep] : null}
        subStepIndex={subStepIndex}
        isOpen={panelOpen}
        isHidden={panelHidden}
        onClose={() => {
          soundEngine.playClick();
          setPanelOpen(false);
          // Camera recenter is handled reactively by the useEffect on panelOpen
        }}
      />}

      {bigBangDone && currentStep >= 0 && (
        <button
          className="fixed top-[calc(50vh-145px)] -translate-y-1/2 bg-neon-cyan/20 border-l border-y border-neon-cyan text-neon-cyan p-3 pr-4 pl-3 rounded-l-xl z-[150] shadow-[0_-0_15px_rgba(0,240,255,0.3)] hover:bg-neon-cyan/40 hover:pr-6 cursor-pointer group"
          onClick={() => {
            soundEngine.playClick();
            if (panelOpen) {
              setPanelOpen(false);
            } else {
              setPanelOpen(true);
              setPanelHidden(false);
            }
          }}
          onMouseEnter={() => soundEngine.playHover()}
          title={panelOpen ? "Fermer les informations" : "Ouvrir les informations"}
          style={{
            right: panelOpen && !panelHidden ? 'min(500px, 100vw)' : '0px',
            transition: 'right 0.7s cubic-bezier(0.16,1,0.3,1), background-color 0.3s, padding-right 0.3s'
          }}
        >
          {panelOpen ? <X size={24} className="group-hover:scale-110 transition-transform" /> : <BookOpen size={24} className="group-hover:scale-110 transition-transform" />}
        </button>
      )}



      {/* === ZOOM BIPEDIE BUTTON MOVED TO TOP RIGHT === */}



      {/* === LIFESTYLE PANEL BUTTON (Accessible during Sapiens & Neolithic, e.g. step 9+) === */}
      {bigBangDone && currentStep >= 9 && !lifestyleOpen && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[120] flex justify-center pointer-events-none" style={{ animation: 'uiFadeIn 1s ease forwards' }}>
          <button
            onClick={() => { soundEngine.playClick(); setLifestyleOpen(true); }}
            onMouseEnter={() => soundEngine.playHover()}
            className="pointer-events-auto bg-purple-900/40 backdrop-blur-md border border-purple-400 text-purple-50 px-5 py-2.5 rounded-full flex items-center gap-3 hover:bg-purple-800/60 hover:scale-105 transition-all duration-300 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
          >
            <Utensils className="text-purple-400" size={20} />
            <span className="font-bold tracking-widest text-sm uppercase">Mode de Vie & Symboles</span>
          </button>
        </div>
      )}

      {/* === SPATIAL UI NAVIGATION BUTTONS === */}
      {bigBangDone && <div className="fixed top-8 z-[100] flex flex-row gap-2" style={{
        right: '32px', // Stay anchored top right
        width: 'max-content',
        transition: 'filter 0.4s ease, opacity 0.4s ease',
        filter: panelOpen ? 'blur(3px)' : 'none',
        opacity: panelOpen ? 0.7 : 1,
      }}>
        {/* === ZOOM CLIMAT BUTTON (Accessible after discovering weather effects, e.g. from step 7 onwards) === */}
        {currentStep >= 7 && (
           <button
             onClick={() => { soundEngine.playClick(); setClimateOpen(true); }}
             onMouseEnter={() => soundEngine.playHover()}
             className="pointer-events-auto bg-panel-glass backdrop-blur-md border border-amber-400/40 text-amber-400 px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/60 hover:scale-105 transition-all duration-300 shadow-[0_0_15px_rgba(255,165,0,0.3)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
              title="Histoire Climatique"
            >
              <ThermometerSun size={14} />
              <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Climat</span>
           </button>
        )}

        {/* Climat Button */}
        <button
          onClick={() => { soundEngine.playClick(); setClimateOpen(true); }}
          onMouseEnter={() => soundEngine.playHover()}
          className="pointer-events-auto bg-panel-glass backdrop-blur-md border border-cyan-500/40 text-cyan-400 px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-cyan-500/20 transition-all duration-300 shadow-[0_0_10px_rgba(0,180,255,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
          title="Histoire Climatique"
        >
          <ThermometerSun size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Climat</span>
        </button>

        {/* Phylogenetic Tree Scene Button */}
        <button
          onClick={() => {
            soundEngine.playClick();
            setPanelOpen(false);
            setSubStepMode(false);
            setCurrentStep(-1);
            setIsGlobalView(false);

            // Fly to East coordinates where PhyloScene is located
            const vpW = window.innerWidth;
            const vpH = window.innerHeight;
            // PhyloScene is located at x=18000, y=1000 with a viewBox of 4000x2000.
            // Center is roughly x=20000, y=2000.
            const scale = Math.min((vpW - 100) / 4500, (vpH - 100) / 2000);
            updateCamera(20000, 2000, scale, false);
          }}
          onMouseEnter={() => soundEngine.playHover()}
          className="bg-panel-glass backdrop-blur-md border border-neon-cyan/40 text-neon-cyan px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-neon-cyan/20 transition-all duration-300 shadow-[0_0_10px_rgba(0,240,255,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
          title="Naviguer vers l'Arbre Phylogénétique"
        >
          <TreePine size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Phylo</span>
        </button>

        {/* Migration Map Scene Button */}
        <button
          onClick={() => {
            soundEngine.playClick();
            setPanelOpen(false);
            setSubStepMode(false);
            setCurrentStep(-1);
            setIsGlobalView(false);

            // Fly to West coordinates where MigrationScene is located
            const vpW = window.innerWidth;
            const vpH = window.innerHeight;
            // MigrationScene is located at x=-16000, y=1000, scaled x3. Effectively 3000x1500.
            // Center is roughly x=-14500, y=1750
            const scale = Math.min((vpW - 100) / 3000, (vpH - 100) / 1500);
            updateCamera(-14500, 1750, scale, false);
          }}
          onMouseEnter={() => soundEngine.playHover()}
          className="bg-panel-glass backdrop-blur-md border border-neon-gold/40 text-neon-gold px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-neon-gold/20 transition-all duration-300 shadow-[0_0_10px_rgba(255,215,0,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
          title="Naviguer vers la Carte des Migrations"
        >
          <Map size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Migrations</span>
        </button>

        {/* Bipedie Button */}
        <button
          onClick={() => { soundEngine.playClick(); setBipedieOpen(true); }}
          onMouseEnter={() => soundEngine.playHover()}
          className="pointer-events-auto bg-panel-glass backdrop-blur-md border border-cyan-400/40 text-cyan-300 px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-cyan-900/60 hover:border-cyan-400 transition-all duration-300 shadow-[0_0_10px_rgba(0,240,255,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
          title="Anatomie de la Bipédie"
        >
          <Footprints size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Bipédie</span>
        </button>

        {/* Quiz Button */}
        <button
          onClick={() => { soundEngine.playClick(); setQuizOpen(true); }}
          onMouseEnter={() => soundEngine.playHover()}
          className="pointer-events-auto bg-panel-glass backdrop-blur-md border border-fuchsia-500/40 text-fuchsia-400 px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-fuchsia-500/20 transition-all duration-300 shadow-[0_0_10px_rgba(217,70,239,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
          title="Quiz Interactif"
        >
          <Gamepad2 size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Quiz</span>
        </button>

        {/* Trophy Button */}
        <button
          onClick={() => { soundEngine.playClick(); setTrophyListOpen(true); }}
          onMouseEnter={() => soundEngine.playHover()}
          className="pointer-events-auto bg-panel-glass backdrop-blur-md border border-yellow-500/40 text-yellow-400 px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-yellow-500/20 transition-all duration-300 shadow-[0_0_10px_rgba(255,215,0,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
          title="Trophées"
        >
          <Trophy size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Trophées</span>
        </button>

        {/* Credits Button */}
        <button
          onClick={() => { soundEngine.playClick(); setCreditsOpen(true); }}
          onMouseEnter={() => soundEngine.playHover()}
          className="bg-panel-glass backdrop-blur-md border border-amber-600/40 text-amber-500 px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-amber-600/20 transition-all duration-300 shadow-[0_0_10px_rgba(255,165,0,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
          title="Crédits"
        >
          <Award size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Crédits</span>
        </button>

        <button
          onClick={() => { soundEngine.playClick(); setMusicOpen((prev) => !prev); }}
          onMouseEnter={() => soundEngine.playHover()}
          className={`${musicOpen ? 'bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-300 shadow-[0_0_14px_rgba(217,70,239,0.22)]' : 'bg-panel-glass border-cyan-400/40 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.1)]'} pointer-events-auto backdrop-blur-md px-2 rounded-lg flex items-center justify-center gap-1.5 hover:scale-105 transition-all duration-300 w-8 lg:w-[120px] h-[28px] whitespace-nowrap`}
          title="Lecteur musique"
        >
          <Music size={14} />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Musique</span>
        </button>

        {/* Return to Tree Button */}
        {isFarAway && (
          <button
            onClick={() => {
              soundEngine.playClick();
              zoomGlobal();
              setSubStepMode(false);
              setPanelOpen(false);
            }}
            onMouseEnter={() => soundEngine.playHover()}
            className="bg-panel-glass backdrop-blur-md border border-neon-green/40 text-neon-green px-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-neon-green/20 transition-all duration-300 shadow-[0_0_10px_rgba(0,255,136,0.1)] w-8 lg:w-[120px] h-[28px] whitespace-nowrap"
            title="Retour à l'Arbre Principal"
          >
            <HomeIcon size={14} />
            <span className="text-[10px] font-bold tracking-wider uppercase hidden lg:inline">Retour à l'Arbre</span>
          </button>
        )}
      </div>}

      {/* === OVERLAY COMPONENTS === */}
      {/* PhylogeneticTree and MigrationMap components are now rendered directly in the SVG */}

      <MusicPlayer
        isOpen={musicOpen}
        shouldPlay={musicAutoplayRequested}
        trackUrl="/audio/dragon-ball-z-soundtrack-5.mp3"
        trackName="Dragon ball Z soundtrack 5"
      />

      <CreditsScreen
        isOpen={creditsOpen}
        onClose={() => setCreditsOpen(false)}
      />

      <BipediePanel
        isOpen={bipedieOpen}
        onClose={() => setBipedieOpen(false)}
      />

      <ClimatePanel
        isOpen={climateOpen}
        onClose={() => setClimateOpen(false)}
      />

      <LifestylePanel
        isOpen={lifestyleOpen}
        onClose={() => setLifestyleOpen(false)}
      />

      {treeNavOpen && (
        <TreeNav
          stepsData={stepsData}
          currentStep={currentStep}
          revealedSteps={revealedSteps}
          onStepClick={activateStep}
          onClose={() => setTreeNavOpen(false)}
        />
      )}

      {/* Persistent Chat Overlay */}
      {started && <ChatOverlay />}
    </div>
  );
}