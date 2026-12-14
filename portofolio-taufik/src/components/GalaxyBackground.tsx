"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { playBlackHoleHover, playBlackHoleWarp } from "@/lib/sound-effects";
import type { TopProjectLink } from "./GalaxyWrapper";

interface BlackHoleRuntime {
  group: THREE.Group;
  photonRing: THREE.Mesh;
  accretionDisk: THREE.Mesh;
  hitMesh: THREE.Mesh;
  orbitRadius: number;
  orbitAngle: number;
  orbitSpeed: number;
  orbitTiltX: number;
  orbitTiltZ: number;
  baseY: number;
  project: TopProjectLink | null;
}

export default function GalaxyBackground({
  topProjects = [],
}: {
  topProjects?: TopProjectLink[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [hoveredProject, setHoveredProject] = useState<{
    index: number;
    title: string;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    const updateViewport = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const aspect = width / Math.max(1, height);

      camera.aspect = aspect;
      if (aspect < 1) {
        camera.position.set(14.5, 18, 24.5);
      } else {
        camera.position.set(11, 13.5, 18.5);
      }
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
    };

    updateViewport();

    const createStarTexture = () => {
      const size = 128;
      const texCanvas = document.createElement("canvas");
      texCanvas.width = size;
      texCanvas.height = size;
      const ctx = texCanvas.getContext("2d");
      if (ctx) {
        const half = size / 2;
        const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
        gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
        gradient.addColorStop(0.18, "rgba(255, 255, 255, 0.92)");
        gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.22)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
      }
      const tex = new THREE.CanvasTexture(texCanvas);
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return tex;
    };

    const createAccretionDiskTexture = () => {
      const size = 256;
      const texCanvas = document.createElement("canvas");
      texCanvas.width = size;
      texCanvas.height = size;
      const ctx = texCanvas.getContext("2d");
      if (ctx) {
        const half = size / 2;
        const gradient = ctx.createRadialGradient(
          half,
          half,
          half * 0.36,
          half,
          half,
          half
        );
        gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
        gradient.addColorStop(0.12, "rgba(255, 246, 214, 0.98)");
        gradient.addColorStop(0.32, "rgba(255, 168, 64, 0.85)");
        gradient.addColorStop(0.62, "rgba(207, 130, 38, 0.38)");
        gradient.addColorStop(1, "rgba(180, 60, 20, 0)");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
      }
      const tex = new THREE.CanvasTexture(texCanvas);
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      return tex;
    };

    const starTexture = createStarTexture();
    const accretionTexture = createAccretionDiskTexture();

    // --- GALAXY PARTICLES ---
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = isMobile ? 16000 : 26000;
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);

    const parameters = {
      radius: 19,
      branches: 4,
      spin: 1.15,
      randomness: 0.34,
      randomnessPower: 3.2,
      coreColor: "#ffd27d",
      innerColor: "#ff7a38",
      outsideColor: "#2d62ff",
    };

    const colorCore = new THREE.Color(parameters.coreColor);
    const colorInner = new THREE.Color(parameters.innerColor);
    const colorOutside = new THREE.Color(parameters.outsideColor);

    for (let i = 0; i < particlesCount; i++) {
      const i3 = i * 3;
      const radius = Math.random() * parameters.radius;
      const spinAngle = radius * parameters.spin;
      const branchAngle =
        ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

      const randomX =
        Math.pow(Math.random(), parameters.randomnessPower) *
        (Math.random() < 0.5 ? 1 : -1) *
        parameters.randomness *
        radius;
      const randomY =
        Math.pow(Math.random(), parameters.randomnessPower) *
        (Math.random() < 0.5 ? 1 : -1) *
        parameters.randomness *
        radius *
        0.35;
      const randomZ =
        Math.pow(Math.random(), parameters.randomnessPower) *
        (Math.random() < 0.5 ? 1 : -1) *
        parameters.randomness *
        radius;

      positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      positions[i3 + 1] = randomY;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      const t = radius / parameters.radius;
      const mixedColor =
        t < 0.28
          ? colorCore.clone().lerp(colorInner, t / 0.28)
          : colorInner.clone().lerp(colorOutside, (t - 0.28) / 0.72);

      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
    }

    particlesGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particlesGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      map: starTexture,
      size: isMobile ? 0.16 : 0.14,
      sizeAttenuation: true,
      transparent: true,
      alphaTest: 0.01,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    });

    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    galaxyGroup.add(particles);

    // --- 3 ORBITING BLACK HOLE EASTER EGGS ---
    const coreSphereGeo = new THREE.SphereGeometry(0.55, 32, 32);
    const coreSphereMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const photonRingGeo = new THREE.RingGeometry(0.56, 0.74, 48);
    const photonRingMat = new THREE.MeshBasicMaterial({
      color: 0xffd27d,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const diskGeo = new THREE.RingGeometry(0.68, 1.48, 64);
    const diskMat = new THREE.MeshBasicMaterial({
      map: accretionTexture,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const hitGeo = new THREE.SphereGeometry(1.55, 16, 16);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const baseOrbitRadii = [6.2, 10.4, 14.4];
    const blackHoles: BlackHoleRuntime[] = baseOrbitRadii.map((baseRadius, idx) => {
      const group = new THREE.Group();

      const eventHorizon = new THREE.Mesh(coreSphereGeo, coreSphereMat);
      const photonRing = new THREE.Mesh(photonRingGeo, photonRingMat);
      const accretionDisk = new THREE.Mesh(diskGeo, diskMat);
      accretionDisk.rotation.x = Math.PI * 0.42 + (Math.random() - 0.5) * 0.25;
      accretionDisk.rotation.y = (Math.random() - 0.5) * 0.35;

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { bhIndex: idx };

      group.add(eventHorizon, photonRing, accretionDisk, hitMesh);
      galaxyGroup.add(group);

      const project =
        topProjects.length > 0 ? topProjects[idx % topProjects.length] : null;

      return {
        group,
        photonRing,
        accretionDisk,
        hitMesh,
        orbitRadius: baseRadius + (Math.random() - 0.5) * 1.4,
        orbitAngle: (idx * Math.PI * 2) / 3 + Math.random() * 1.1,
        orbitSpeed: (0.0022 + Math.random() * 0.0018) * (idx % 2 === 0 ? 1 : -1),
        orbitTiltX: (Math.random() - 0.5) * 0.22,
        orbitTiltZ: (Math.random() - 0.5) * 0.22,
        baseY: (Math.random() - 0.5) * 1.2,
        project,
      };
    });

    const hitMeshes = blackHoles.map((bh) => bh.hitMesh);

    const updateBlackHoleTransforms = (hoveredIdx: number | null, advance: boolean) => {
      for (let i = 0; i < blackHoles.length; i++) {
        const bh = blackHoles[i];
        if (advance) {
          bh.orbitAngle += bh.orbitSpeed;
          bh.accretionDisk.rotation.z += 0.018;
        }
        const x = Math.cos(bh.orbitAngle) * bh.orbitRadius;
        const z = Math.sin(bh.orbitAngle) * bh.orbitRadius;
        const y =
          bh.baseY +
          Math.sin(bh.orbitAngle) * bh.orbitRadius * bh.orbitTiltX +
          Math.cos(bh.orbitAngle) * bh.orbitRadius * bh.orbitTiltZ;

        bh.group.position.set(x, y, z);

        const targetScale = hoveredIdx === i ? 1.28 : 1.0;
        bh.group.scale.lerp(
          new THREE.Vector3(targetScale, targetScale, targetScale),
          0.14
        );
      }

      galaxyGroup.updateMatrixWorld();
      for (const bh of blackHoles) {
        bh.photonRing.lookAt(camera.position);
      }
    };

    // --- DEEP-SPACE BACKGROUND STARFIELD ---
    const bgStarsCount = 1500;
    const bgGeometry = new THREE.BufferGeometry();
    const bgPositions = new Float32Array(bgStarsCount * 3);
    for (let i = 0; i < bgStarsCount; i++) {
      const i3 = i * 3;
      const r = 45 + Math.random() * 65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      bgPositions[i3] = r * Math.sin(phi) * Math.cos(theta);
      bgPositions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      bgPositions[i3 + 2] = r * Math.cos(phi);
    }
    bgGeometry.setAttribute("position", new THREE.BufferAttribute(bgPositions, 3));

    const bgMaterial = new THREE.PointsMaterial({
      map: starTexture,
      color: "#d8e4ff",
      size: 0.24,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.75,
      alphaTest: 0.01,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const bgStars = new THREE.Points(bgGeometry, bgMaterial);
    scene.add(bgStars);

    // --- INTERACTION & RAYCASTER ---
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const projectedPos = new THREE.Vector3();

    let velX = 0;
    let velY = 0;
    let isPointerDown = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let currentHoveredIdx: number | null = null;
    let isVisible = true;
    let animationFrameId: number | null = null;

    const clampVelocity = (v: number) => Math.max(-50, Math.min(50, v));

    const getIntersectedBlackHoleIndex = (clientX: number, clientY: number): number | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      galaxyGroup.updateMatrixWorld();
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length === 0) return null;

      const idx = hits[0].object.userData?.bhIndex;
      return typeof idx === "number" ? idx : null;
    };

    const syncTooltipPosition = (idx: number) => {
      if (!tooltipRef.current) return;
      const bh = blackHoles[idx];
      if (!bh) return;
      bh.group.getWorldPosition(projectedPos);
      projectedPos.project(camera);
      const rect = canvas.getBoundingClientRect();
      const x = ((projectedPos.x + 1) / 2) * rect.width;
      const y = ((-projectedPos.y + 1) / 2) * rect.height;
      tooltipRef.current.style.transform = `translate(${Math.round(x)}px, ${Math.round(y - 26)}px) translate(-50%, -100%)`;
    };

    const isInteractiveUiTarget = (target: EventTarget | null): boolean => {
      return Boolean(
        target instanceof HTMLElement && target.closest("a, button, header, nav")
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (isInteractiveUiTarget(e.target)) return;
      isPointerDown = true;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isPointerDown) {
        const deltaX = e.clientX - lastX;
        const deltaY = e.clientY - lastY;
        velX = clampVelocity(velX + deltaX * 0.25);
        velY = clampVelocity(velY + deltaY * 0.25);
        lastX = e.clientX;
        lastY = e.clientY;
      }

      const hitIdx = isInteractiveUiTarget(e.target)
        ? null
        : getIntersectedBlackHoleIndex(e.clientX, e.clientY);
      if (hitIdx !== currentHoveredIdx) {
        currentHoveredIdx = hitIdx;
        canvas.style.cursor = hitIdx !== null ? "pointer" : "default";
        if (hitIdx !== null) {
          playBlackHoleHover();
          const targetProject = blackHoles[hitIdx]?.project;
          setHoveredProject({
            index: hitIdx,
            title: targetProject?.title || "Lihat Top Projects",
          });
        } else {
          setHoveredProject(null);
        }
      }
      if (hitIdx !== null) {
        syncTooltipPosition(hitIdx);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (isPointerDown) {
        const travel = Math.hypot(e.clientX - downX, e.clientY - downY);
        if (travel < 8 && !isInteractiveUiTarget(e.target)) {
          const hitIdx = getIntersectedBlackHoleIndex(e.clientX, e.clientY);
          if (hitIdx !== null) {
            playBlackHoleWarp();
            const targetProject = blackHoles[hitIdx]?.project;
            router.push(targetProject ? `/projects/${targetProject.id}` : "/#projects");
          }
        }
      }
      isPointerDown = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      velX = clampVelocity(velX + e.movementX * 0.08);
      velY = clampVelocity(velY + e.movementY * 0.08);
    };

    const animate = () => {
      if (!isVisible) {
        animationFrameId = null;
        return;
      }
      animationFrameId = requestAnimationFrame(animate);

      galaxyGroup.rotation.y += 0.0007 + velX * 0.00012;
      galaxyGroup.rotation.x = Math.max(
        -0.28,
        Math.min(0.28, galaxyGroup.rotation.x + velY * 0.0001)
      );
      bgStars.rotation.y += 0.00015;

      updateBlackHoleTransforms(currentHoveredIdx, true);
      if (currentHoveredIdx !== null) {
        syncTooltipPosition(currentHoveredIdx);
      }

      velX *= 0.94;
      velY *= 0.94;

      renderer.render(scene, camera);
    };

    updateBlackHoleTransforms(null, false);
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !prefersReducedMotion && animationFrameId === null) {
          animate();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const handleResize = () => {
      updateViewport();
      if (prefersReducedMotion) {
        updateBlackHoleTransforms(currentHoveredIdx, false);
        renderer.render(scene, camera);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("mousemove", handleMouseMove);

      particlesGeometry.dispose();
      particlesMaterial.dispose();
      bgGeometry.dispose();
      bgMaterial.dispose();
      coreSphereGeo.dispose();
      coreSphereMat.dispose();
      photonRingGeo.dispose();
      photonRingMat.dispose();
      diskGeo.dispose();
      diskMat.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      starTexture.dispose();
      accretionTexture.dispose();
      renderer.dispose();
    };
  }, [router, topProjects]);

  return (
    <>
      <canvas
        ref={canvasRef}
        id="hero-canvas"
        className="absolute top-0 left-0 w-full h-full z-0"
      />
      {hoveredProject && (
        <div
          ref={tooltipRef}
          className="pointer-events-none absolute top-0 left-0 z-20 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-[#CFB53B]/70 shadow-[0_0_20px_rgba(207,181,59,0.25)] text-left"
        >
          <p className="text-[10px] uppercase tracking-widest text-[#CFB53B] font-bold">
            Black Hole Easter Egg #{hoveredProject.index + 1}
          </p>
          <p className="text-xs font-semibold text-white whitespace-nowrap">
            {hoveredProject.title}
          </p>
        </div>
      )}
    </>
  );
}
