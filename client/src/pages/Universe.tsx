import {
  readPresentation,
  savePresentation,
  removePresentation,
} from "@/lib/presentationStorage";
// ============================================================
// UNIVERSO: Mapa estelar 3D interativo com Three.js
// Cada cientista = uma estrela com tamanho e cor temáticos
// Hover: card flutuante | Click: navegar para a cientista
// ============================================================

import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { scientists, fieldColors, getScientistImage } from "@/data/scientists";
import {
  presentationEvent,
  type PresentationCommand,
} from "@/lib/presentation";
import { helcy } from "@/data/helcy";
import { starAction, isTap } from "@/lib/universeInteraction";
import { ArrowLeft, Info, ChevronRight, X } from "lucide-react";

interface HoveredStar {
  scientist: (typeof scientists)[0];
  screenX: number;
  screenY: number;
  pinned?: boolean;
}

export default function Universe() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hoveredStar, setHoveredStar] = useState<HoveredStar | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [, navigate] = useLocation();
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameRef = useRef<number>(0);
  const starsRef = useRef<THREE.Mesh[]>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const isDraggingRef = useRef(false);
  const targetRotationRef = useRef({ x: 0, y: 0 });
  const currentRotationRef = useRef({ x: 0, y: 0 });
  const hoveredMeshRef = useRef<THREE.Mesh | null>(null);
  const selectedSlugRef = useRef<string | null>(null);
  const centralPointerRef = useRef("keyboard");
  const clearPreview = useCallback(() => {
    selectedSlugRef.current = null;
    setHoveredStar(null);
  }, []);
  const activateStar = useCallback(
    (
      scientist: (typeof scientists)[0],
      x: number,
      y: number,
      pointer: string,
    ) => {
      savePresentation("presentation-selected", scientist.slug);
      if (
        starAction(selectedSlugRef.current, scientist.slug, pointer) ===
        "navigate"
      ) {
        navigate(`/cientistas/${scientist.slug}`);
      } else {
        selectedSlugRef.current = scientist.slug;
        const mesh = starsRef.current.find(
          (m) => m.userData.scientist.slug === scientist.slug,
        );
        if (mesh) {
          const { x, y, z } = mesh.position;
          targetRotationRef.current.y = Math.atan2(-x, z);
          targetRotationRef.current.x = Math.atan2(y, Math.hypot(x, z));
        }
        setHoveredStar({ scientist, screenX: x, screenY: y, pinned: true });
      }
    },
    [navigate],
  );

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ---- SETUP ----
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(
      60,
      mount.clientWidth / mount.clientHeight,
      0.1,
      2000,
    );
    camera.position.z = 80;
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setIsLoading(false);
      return;
    }
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 1);
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ---- BACKGROUND STARS ----
    const bgStarsGeo = new THREE.BufferGeometry();
    const bgPositions = new Float32Array(3000 * 3);
    for (let i = 0; i < 3000; i++) {
      bgPositions[i * 3] = (Math.random() - 0.5) * 1000;
      bgPositions[i * 3 + 1] = (Math.random() - 0.5) * 1000;
      bgPositions[i * 3 + 2] = (Math.random() - 0.5) * 1000;
    }
    bgStarsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(bgPositions, 3),
    );
    const bgStarsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.3,
      transparent: true,
      opacity: 0.5,
    });
    scene.add(new THREE.Points(bgStarsGeo, bgStarsMat));

    // ---- SCIENTIST STARS ----
    const starMeshes: THREE.Mesh[] = [];
    const constellation = new THREE.Group();
    scene.add(constellation);
    const universeScientists = scientists.filter((s) => s.slug !== helcy.slug);

    // Distribuir estrelas em esfera
    const positions3D = universeScientists.map((scientist, i) => {
      // Curie deve estar visível na abertura, inclusive em telas estreitas.
      if (scientist.slug === "marie-curie") return { x: -8, y: 9, z: 24 };
      const phi = Math.acos(-1 + (2 * i) / universeScientists.length);
      const theta = Math.sqrt(universeScientists.length * Math.PI) * phi;
      const radius = 30 + Math.random() * 20;
      return {
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
      };
    });

    universeScientists.forEach((scientist, i) => {
      const pos = positions3D[i];
      const size = (scientist.starSize / 5) * 2 + 0.8;

      // Geometria da estrela
      const geo = new THREE.SphereGeometry(size, 16, 16);
      const color = new THREE.Color(scientist.glowColor);

      const mat = new THREE.MeshBasicMaterial({ color });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos.x, pos.y, pos.z);
      mesh.userData = { scientist, index: i };
      constellation.add(mesh);
      starMeshes.push(mesh);

      // Halo glow
      const haloGeo = new THREE.SphereGeometry(size * 2.5, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(mesh.position);
      constellation.add(halo);

      // Conexões entre estrelas próximas (linhas)
      if (i > 0 && Math.random() > 0.6) {
        const prevPos = positions3D[Math.floor(Math.random() * i)];
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(pos.x, pos.y, pos.z),
          new THREE.Vector3(prevPos.x, prevPos.y, prevPos.z),
        ]);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0x334455,
          transparent: true,
          opacity: 0.3,
        });
        constellation.add(new THREE.Line(lineGeo, lineMat));
      }
    });

    starsRef.current = starMeshes;
    setIsLoading(false);

    // ---- RAYCASTER ----
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const pointers = new Map<number, { x: number; y: number }>();
    let start = { x: 0, y: 0 };
    let previous = { x: 0, y: 0 };
    let pinchDistance = 0;
    let hadMultiplePointers = false;
    const meshAt = (x: number, y: number) => {
      const rect = mount.getBoundingClientRect();
      mouse.set(
        ((x - rect.left) / rect.width) * 2 - 1,
        -((y - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(mouse, camera);
      return raycaster.intersectObjects(starMeshes)[0]?.object as
        | THREE.Mesh
        | undefined;
    };
    const distance = () => {
      const [a, b] = [...pointers.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      mount.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        start = { x: e.clientX, y: e.clientY };
        previous = start;
        isDraggingRef.current = true;
      } else {
        hadMultiplePointers = true;
        pinchDistance = distance();
        clearPreview();
      }
      mount.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (pointers.has(e.pointerId)) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          const next = distance();
          camera.position.z = Math.max(
            20,
            Math.min(150, camera.position.z - (next - pinchDistance) * 0.1),
          );
          pinchDistance = next;
        } else if (!hadMultiplePointers) {
          targetRotationRef.current.y += (e.clientX - previous.x) * 0.005;
          targetRotationRef.current.x += (e.clientY - previous.y) * 0.005;
          previous = { x: e.clientX, y: e.clientY };
          if (!isTap(start, previous)) clearPreview();
        }
        return;
      }
      if (e.pointerType !== "mouse" || selectedSlugRef.current) return;
      const mesh = meshAt(e.clientX, e.clientY);
      if (hoveredMeshRef.current !== mesh) {
        if (hoveredMeshRef.current)
          (
            hoveredMeshRef.current.material as THREE.MeshBasicMaterial
          ).color.set(hoveredMeshRef.current.userData.scientist.glowColor);
        hoveredMeshRef.current = mesh ?? null;
        if (mesh)
          (mesh.material as THREE.MeshBasicMaterial).color.set(0xffffff);
      }
      mount.style.cursor = mesh ? "pointer" : "grab";
      setHoveredStar(
        mesh
          ? {
              scientist: mesh.userData.scientist,
              screenX: e.clientX,
              screenY: e.clientY,
            }
          : null,
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (mount.hasPointerCapture(e.pointerId))
        mount.releasePointerCapture(e.pointerId);
      isDraggingRef.current = pointers.size > 0;
      mount.style.cursor = "grab";
      if (hadMultiplePointers) {
        if (!pointers.size) hadMultiplePointers = false;
        return;
      }
      if (!isTap(start, { x: e.clientX, y: e.clientY })) return;
      const mesh = meshAt(e.clientX, e.clientY);
      if (mesh)
        activateStar(
          mesh.userData.scientist,
          e.clientX,
          e.clientY,
          e.pointerType,
        );
      else clearPreview();
    };
    const onPointerCancel = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      isDraggingRef.current = pointers.size > 0;
      if (!pointers.size) hadMultiplePointers = false;
      clearPreview();
    };
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(
        20,
        Math.min(150, camera.position.z + e.deltaY * 0.05),
      );
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") clearPreview();
    };

    const handleResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };

    mount.addEventListener("pointermove", onPointerMove);
    mount.addEventListener("pointerdown", onPointerDown);
    mount.addEventListener("pointerup", onPointerUp);
    mount.addEventListener("pointercancel", onPointerCancel);
    mount.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", handleResize);
    mount.style.cursor = "grab";

    // ---- ANIMAÇÃO ----
    let time = 0;
    const groupRef = constellation;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      time += 0.005;

      // Smooth rotation
      currentRotationRef.current.x +=
        (targetRotationRef.current.x - currentRotationRef.current.x) * 0.05;
      currentRotationRef.current.y +=
        (targetRotationRef.current.y - currentRotationRef.current.y) * 0.05;

      groupRef.rotation.x = currentRotationRef.current.x;
      groupRef.rotation.y = currentRotationRef.current.y;

      // Subtle pulse to all stars
      starMeshes.forEach((m, i) => {
        const s = reducedMotion.matches ? 1 : 1 + Math.sin(time * 2 + i) * 0.05;
        m.scale.set(s, s, s);
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameRef.current);
      mount.removeEventListener("pointermove", onPointerMove);
      mount.removeEventListener("pointerdown", onPointerDown);
      mount.removeEventListener("pointerup", onPointerUp);
      mount.removeEventListener("pointercancel", onPointerCancel);
      mount.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", handleResize);
      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points ||
          object instanceof THREE.Line
        ) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [activateStar, clearPreview]);

  useEffect(() => {
    const preview = () => {
      const slug = readPresentation("presentation-selected");
      const scientist = scientists.find((s) => s.slug === slug);
      if (scientist) {
        selectedSlugRef.current = scientist.slug;
        const mesh = starsRef.current.find(
          (m) => m.userData.scientist.slug === scientist.slug,
        );
        if (mesh) {
          const { x, y, z } = mesh.position;
          targetRotationRef.current.y = Math.atan2(-x, z);
          targetRotationRef.current.x = Math.atan2(y, Math.hypot(x, z));
        }
        setHoveredStar({
          scientist,
          screenX: window.innerWidth / 2,
          screenY: window.innerHeight / 2,
          pinned: true,
        });
      }
    };
    const command = (event: Event) => {
      const c = (event as CustomEvent<PresentationCommand>).detail;
      if (c.action === "universe") {
        clearPreview();
        const rotation = targetRotationRef.current;
        if (c.value === "left") rotation.y -= 0.5;
        if (c.value === "right") rotation.y += 0.5;
        if (c.value === "up") rotation.x -= 0.3;
        if (c.value === "down") rotation.x += 0.3;
        if (
          cameraRef.current &&
          (c.value === "zoom-in" || c.value === "zoom-out")
        )
          cameraRef.current.position.z = Math.max(
            30,
            Math.min(
              150,
              cameraRef.current.position.z + (c.value === "zoom-in" ? -15 : 15),
            ),
          );
        if (c.value === "reset") {
          rotation.x = 0;
          rotation.y = 0;
          if (cameraRef.current) cameraRef.current.position.z = 80;
        }
        if (c.value === "legend") setShowLegend((v) => !v);
      }
      if (c.action === "scientist") {
        savePresentation("presentation-selected", c.value!);
        preview();
      }
    };
    preview();
    window.addEventListener(presentationEvent, command);
    return () => window.removeEventListener(presentationEvent, command);
  }, []);

  return (
    <div
      data-voice-page="/universo"
      className="relative w-full h-screen bg-black overflow-hidden font-display"
    >
      {/* Background Deep Space */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,30,60,0.15)_0%,rgba(0,0,0,1)_100%)]" />

      {/* Canvas Mount */}
      <div ref={mountRef} className="absolute inset-0 touch-none" />

      <button
        className="helcy-star-link"
        aria-label="Explorar a esfera central"
        aria-expanded={hoveredStar?.scientist.slug === helcy.slug}
        onPointerDown={(e) => {
          centralPointerRef.current = e.pointerType;
        }}
        onMouseEnter={(e) => {
          if (!selectedSlugRef.current)
            setHoveredStar({
              scientist: helcy,
              screenX: e.clientX,
              screenY: e.clientY,
            });
        }}
        onMouseLeave={() => {
          if (!selectedSlugRef.current) setHoveredStar(null);
        }}
        onFocus={() =>
          setHoveredStar({
            scientist: helcy,
            screenX: window.innerWidth / 2,
            screenY: window.innerHeight / 2,
            pinned: true,
          })
        }
        onClick={(e) =>
          activateStar(
            helcy,
            window.innerWidth / 2,
            window.innerHeight / 2,
            e.detail === 0 ? "keyboard" : centralPointerRef.current,
          )
        }
      />
      {/* HUD: Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between pointer-events-none">
        <motion.button
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          onClick={() => navigate("/")}
          className="pointer-events-auto flex items-center gap-2 text-white/60 hover:text-white transition-colors group"
        >
          <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center group-hover:border-[#00BFFF]/50 group-hover:bg-[#00BFFF]/10 transition-all">
            <ArrowLeft size={18} />
          </div>
          <span className="text-sm font-medium tracking-wider uppercase">
            Voltar
          </span>
        </motion.button>

        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center"
        >
          <h1 className="text-white font-bold text-2xl tracking-tight">
            O COSMOS CIENTÍFICO
          </h1>
          <p className="text-[#00BFFF] text-xs tracking-[0.3em] uppercase opacity-80">
            Explore as mentes que mudaram o mundo
          </p>
        </motion.div>

        <motion.button
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          aria-label={showLegend ? "Ocultar legenda" : "Mostrar legenda"}
          aria-expanded={showLegend}
          onClick={() => setShowLegend(!showLegend)}
          className="pointer-events-auto w-11 h-11 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:text-[#00BFFF] hover:border-[#00BFFF]/50 transition-all"
        >
          <Info size={18} />
        </motion.button>
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center"
          >
            <div className="w-16 h-16 border-2 border-[#00BFFF]/20 border-t-[#00BFFF] rounded-full animate-spin mb-4" />
            <p className="text-[#00BFFF] font-mono text-xs animate-pulse">
              MAPEANDO CONSTELAÇÕES...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Star Legend */}
      <AnimatePresence>
        {showLegend && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute right-6 top-24 w-64 p-6 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl z-40"
          >
            <h3 className="text-white font-bold text-sm mb-4 tracking-wider uppercase">
              Legenda Estelar
            </h3>
            <div className="space-y-3">
              {Object.entries(fieldColors).map(([field, color]) => (
                <div key={field} className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-white/60 text-xs capitalize">
                    {field}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-white/5">
              <p className="text-white/40 text-[10px] leading-relaxed">
                Cores e tamanhos ajudam a distinguir as esferas neste mapa. Não
                representam uma medida científica de importância.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Star Hover Card */}
      <AnimatePresence>
        {hoveredStar && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="fixed z-50 universe-preview"
            role="region"
            aria-label="Prévia da cientista"
            style={{
              left: hoveredStar.pinned
                ? 16
                : Math.max(
                    16,
                    Math.min(hoveredStar.screenX + 20, window.innerWidth - 336),
                  ),
              right: hoveredStar.pinned ? 16 : undefined,
              bottom: hoveredStar.pinned ? 140 : undefined,
              top: hoveredStar.pinned
                ? undefined
                : Math.max(
                    16,
                    Math.min(
                      hoveredStar.screenY - 60,
                      window.innerHeight - 300,
                    ),
                  ),
              maxWidth: 320,
              margin: hoveredStar.pinned ? "0 auto" : undefined,
            }}
          >
            <div className="relative p-4 bg-black/90 backdrop-blur-xl border border-[#00BFFF]/30 rounded-2xl shadow-[0_0_30px_rgba(0,191,255,0.2)] overflow-hidden min-w-[240px]">
              {hoveredStar.pinned && (
                <button
                  className="universe-preview-close"
                  aria-label="Fechar prévia"
                  onClick={clearPreview}
                >
                  <X size={16} />
                </button>
              )}
              {/* Background glow based on field */}
              <div
                className="absolute top-0 right-0 w-32 h-32 blur-[40px] opacity-20"
                style={{ backgroundColor: hoveredStar.scientist.glowColor }}
              />

              <div className="relative flex items-center gap-4">
                <div className="w-12 h-12 rounded-full border border-white/10 overflow-hidden bg-white/5">
                  <img
                    src={getScientistImage(hoveredStar.scientist)}
                    alt={hoveredStar.scientist.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm leading-tight">
                    {hoveredStar.scientist.name}
                  </h4>
                  <p className="text-[#00BFFF] text-[10px] font-mono uppercase tracking-wider mt-1">
                    {hoveredStar.scientist.field}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-white/5">
                <p className="text-white/60 text-[11px] leading-relaxed line-clamp-2">
                  {hoveredStar.scientist.tagline}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-white/30 text-[9px] uppercase tracking-tighter">
                  {hoveredStar.pinned
                    ? "Toque novamente na esfera para abrir"
                    : "Clique na esfera para explorar"}
                </span>
                <ChevronRight size={14} className="text-[#00BFFF]" />
              </div>
              {hoveredStar.pinned && (
                <Link
                  className="challenge-link universe-preview-action"
                  href={`/cientistas/${hoveredStar.scientist.slug}`}
                >
                  Explorar pesquisa →
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Link href="/cientistas" className="universe-acervo-link">
        Ver acervo
      </Link>

      {/* Instructions Overlay */}
      <div className="universe-instructions absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-8 px-8 py-3 bg-black/40 backdrop-blur-md border border-white/5 rounded-full pointer-events-none">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded border border-white/20 flex items-center justify-center text-[10px] text-white/40 font-mono">
            L
          </div>
          <span className="text-[10px] text-white/40 uppercase tracking-widest">
            Arraste para girar
          </span>
        </div>
        <div className="w-px h-3 bg-white/10" />
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded border border-white/20 flex items-center justify-center text-[10px] text-white/40 font-mono">
            W
          </div>
          <span className="text-[10px] text-white/40 uppercase tracking-widest">
            Zoom: roda do mouse ou pinça
          </span>
        </div>
      </div>
    </div>
  );
}
