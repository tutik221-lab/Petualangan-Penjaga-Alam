import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STATIONS } from '../data/curriculumData';
import { CameraMode, StationId } from '../types/mpi';
import { mpiAudio } from '../utils/audio';
import { createContactShadowTexture } from './textures';
import {
  buildNatureWorld,
  createRangerAvatar,
  getGroundHeight,
} from './models';

// Pre-allocated math helpers (zero per-frame GC allocation)
const _moveDir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();

export interface WorldSyncState {
  cameraMode: CameraMode;
  completedStations: StationId[];
  activeStation: StationId | null;
  teleportTarget: { id: StationId; seq: number } | null;
  joystickInput: { x: number; y: number };
  balanceTilt: number; // -0.25 to +0.25 radians (0 = seimbang)
  cylinderSubmerged: boolean;
  passedKKM: boolean;
  isExplorationActive: boolean;
}

interface NatureWorldCanvasProps {
  syncState: WorldSyncState;
  onNearStationChange: (stationId: StationId | null) => void;
  onSelectStation: (stationId: StationId) => void;
  onHoverStationChange: (stationId: StationId | null) => void;
  onReady?: () => void;
}

export const NatureWorldCanvas: React.FC<NatureWorldCanvasProps> = ({
  syncState,
  onNearStationChange,
  onSelectStation,
  onHoverStationChange,
  onReady,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Store latest props in refs so the WebGL loop never tears down on React updates
  const syncRef = useRef(syncState);
  syncRef.current = syncState;

  const callbacksRef = useRef({
    onNearStationChange,
    onSelectStation,
    onHoverStationChange,
    onReady,
  });
  callbacksRef.current = {
    onNearStationChange,
    onSelectStation,
    onHoverStationChange,
    onReady,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColor = 0x8cc0de;
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(skyColor, 0.0155);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 180);
    camera.position.set(0, 9.5, 19);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.2;
    controls.target.set(0, 1.2, 0);

    // 3-Point Outdoor Daylight Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff3d6, 1.65);
    sunLight.position.set(22, 28, 18);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 85;
    sunLight.shadow.camera.left = -26;
    sunLight.shadow.camera.right = 26;
    sunLight.shadow.camera.top = 26;
    sunLight.shadow.camera.bottom = -26;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    rimLight.position.set(-18, 12, -20);
    scene.add(rimLight);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
    const world = buildNatureWorld(scene, maxAnisotropy, isSoftwareGl);

    const avatarShadowTex = createContactShadowTexture();
    const avatar = createRangerAvatar(avatarShadowTex);
    avatar.group.position.set(-2, getGroundHeight(-2, 10), 10);
    scene.add(avatar.group);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    setIsLoading(false);
    callbacksRef.current.onReady?.();

    // Context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Keyboard input
    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      keys[e.code] = true;
      if (e.code === 'KeyE' && syncRef.current.isExplorationActive && !syncRef.current.activeStation) {
        if (lastNearStation) {
          mpiAudio.playInspect();
          callbacksRef.current.onSelectStation(lastNearStation);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Raycasting for clickable 3D stations (Layer 1)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const stationProxies = Object.values(world.stations).map((s) => s.hitProxy);
    let lastHoverTime = 0;
    let currentHovered: StationId | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const updateMouse = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!syncRef.current.isExplorationActive || syncRef.current.activeStation) return;
      const now = performance.now();
      if (now - lastHoverTime < 55) return;
      lastHoverTime = now;

      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(_mouseNdc, camera);
      const hits = raycaster.intersectObjects(stationProxies, false);
      const hitId = (hits[0]?.object?.userData?.stationId as StationId) || null;
      if (hitId !== currentHovered) {
        currentHovered = hitId;
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
        callbacksRef.current.onHoverStationChange(hitId);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!syncRef.current.isExplorationActive || syncRef.current.activeStation) return;
      const dragDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dragDist > 8) return; // Was orbiting camera, not clicking

      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(_mouseNdc, camera);
      const hits = raycaster.intersectObjects(stationProxies, false);
      const hitId = (hits[0]?.object?.userData?.stationId as StationId) || null;
      if (hitId) {
        mpiAudio.playInspect();
        callbacksRef.current.onSelectStation(hitId);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize handling
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', onResize);

    // Track user orbit interaction so scripted follow doesn't fight manual drag
    let userOrbiting = false;
    const onControlStart = () => {
      userOrbiting = true;
    };
    const onControlEnd = () => {
      userOrbiting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    let lastTeleportSeq = -1;
    let lastNearStation: StationId | null = null;
    let walkPhase = 0;
    let stepCooldown = 0;
    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.1);
      const elapsed = clock.elapsedTime;
      const state = syncRef.current;

      // Handle Teleport requests to Pos 1–4
      if (state.teleportTarget && state.teleportTarget.seq !== lastTeleportSeq) {
        lastTeleportSeq = state.teleportTarget.seq;
        const meta = STATIONS.find((s) => s.id === state.teleportTarget!.id);
        if (meta) {
          const tx = meta.position[0];
          const tz = meta.position[2] + 3.6;
          avatar.group.position.set(tx, getGroundHeight(tx, tz), tz);
          avatar.group.rotation.y = Math.PI;
        }
      }

      // 1. Character Movement (WASD / Arrow / Touch Joystick)
      let moving = false;
      if (state.isExplorationActive && !state.activeStation) {
        let inputX = state.joystickInput.x;
        let inputY = state.joystickInput.y;
        if (keys['KeyW'] || keys['ArrowUp']) inputY -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) inputY += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;

        const mag = Math.hypot(inputX, inputY);
        if (mag > 0.08) {
          moving = true;
          const normX = inputX / Math.max(1, mag);
          const normY = inputY / Math.max(1, mag);

          // Move relative to current camera yaw
          camera.getWorldDirection(_camForward);
          _camForward.y = 0;
          _camForward.normalize();
          _camRight.crossVectors(_camForward, THREE.Object3D.DEFAULT_UP).normalize();

          _moveDir
            .set(0, 0, 0)
            .addScaledVector(_camForward, -normY)
            .addScaledVector(_camRight, normX)
            .normalize();

          const moveSpeed = 6.2;
          const nextX = THREE.MathUtils.clamp(
            avatar.group.position.x + _moveDir.x * moveSpeed * dt,
            -21,
            21
          );
          const nextZ = THREE.MathUtils.clamp(
            avatar.group.position.z + _moveDir.z * moveSpeed * dt,
            -21,
            21
          );
          avatar.group.position.x = nextX;
          avatar.group.position.z = nextZ;
          avatar.group.position.y = THREE.MathUtils.damp(
            avatar.group.position.y,
            getGroundHeight(nextX, nextZ),
            14,
            dt
          );

          const targetAngle = Math.atan2(_moveDir.x, _moveDir.z);
          let angleDiff = targetAngle - avatar.group.rotation.y;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          avatar.group.rotation.y += angleDiff * Math.min(1, dt * 10);

          walkPhase += dt * 10;
          stepCooldown -= dt;
          if (stepCooldown <= 0) {
            mpiAudio.playStep();
            stepCooldown = 0.34;
          }
        }
      }

      // Articulated Walking vs Idle Animation
      if (moving) {
        const swing = Math.sin(walkPhase) * 0.55;
        avatar.leftLeg.rotation.x = swing;
        avatar.rightLeg.rotation.x = -swing;
        avatar.leftArm.rotation.x = -swing * 0.7;
        avatar.rightArm.rotation.x = swing * 0.7;
        avatar.bodyGroup.position.y = 0.72 + Math.abs(Math.cos(walkPhase)) * 0.05;
      } else {
        avatar.leftLeg.rotation.x = THREE.MathUtils.damp(avatar.leftLeg.rotation.x, 0, 10, dt);
        avatar.rightLeg.rotation.x = THREE.MathUtils.damp(avatar.rightLeg.rotation.x, 0, 10, dt);
        avatar.leftArm.rotation.x = THREE.MathUtils.damp(avatar.leftArm.rotation.x, 0, 10, dt);
        avatar.rightArm.rotation.x = THREE.MathUtils.damp(avatar.rightArm.rotation.x, 0, 10, dt);
        avatar.bodyGroup.position.y = 0.72 + Math.sin(elapsed * 2.2) * 0.015;
      }

      // 2. Proximity Detection to 4 Stations
      if (state.isExplorationActive) {
        let closest: StationId | null = null;
        let closestDist = 4.9;
        for (const s of STATIONS) {
          const d = Math.hypot(
            avatar.group.position.x - s.position[0],
            avatar.group.position.z - s.position[2]
          );
          if (d < closestDist) {
            closestDist = d;
            closest = s.id;
          }
        }
        if (closest !== lastNearStation) {
          lastNearStation = closest;
          callbacksRef.current.onNearStationChange(closest);
        }
      }

      // 3. Dynamic 3D Station Animations tied to Learning States!
      // Pos 1: Bridge plank drops smoothly into gap when solved
      const pos1Done = state.completedStations.includes('pos1');
      const plank = world.stations.pos1.bridgeRepairPlank;
      if (plank) {
        plank.position.y = THREE.MathUtils.damp(plank.position.y, pos1Done ? 0.74 : 1.9, 5, dt);
        plank.position.z = THREE.MathUtils.damp(plank.position.z, pos1Done ? 0 : -1.5, 5, dt);
        plank.rotation.z = THREE.MathUtils.damp(plank.rotation.z, pos1Done ? 0 : 0.18, 5, dt);
      }

      // Pos 2: Balance scale beam tilts dynamically
      const pos2Done = state.completedStations.includes('pos2');
      const beam = world.stations.pos2.balanceBeam;
      if (beam) {
        const targetTilt = pos2Done ? 0 : state.balanceTilt;
        beam.rotation.z = THREE.MathUtils.damp(beam.rotation.z, targetTilt, 6, dt);
      }

      // Pos 3: Windmill spins & Graduated cylinder water rises when stone is submerged
      const blades = world.stations.pos3.windmillBlades;
      if (blades) {
        blades.rotation.z -= dt * 1.9;
      }
      const pos3Done = state.completedStations.includes('pos3');
      const submerged = state.cylinderSubmerged || pos3Done;
      const waterCol = world.stations.pos3.waterColumn;
      const subRock = world.stations.pos3.submergedRock;
      if (waterCol && subRock) {
        const targetScaleY = submerged ? 0.76 : 0.45;
        waterCol.scale.y = THREE.MathUtils.damp(waterCol.scale.y, targetScaleY, 5, dt);
        waterCol.position.y = 1.02 + (waterCol.scale.y - 0.45) * 0.48;
        subRock.position.y = THREE.MathUtils.damp(subRock.position.y, submerged ? 1.25 : 2.55, 6, dt);
      }

      // Pos 4: Tower Crystal spins & changes glow when KKM 75 / Pos 4 cleared
      const crystal = world.stations.pos4.towerCrystal;
      const solar = world.stations.pos4.towerSolar;
      if (crystal) {
        crystal.rotation.y += dt * 1.2;
        crystal.position.y = 4.25 + Math.sin(elapsed * 2.4) * 0.12;
        const mat = crystal.material as THREE.MeshStandardMaterial;
        if (state.passedKKM) {
          mat.color.setHex(0x10b981);
          mat.emissive.setHex(0x059669);
          mat.emissiveIntensity = 1.4;
        } else if (state.completedStations.includes('pos4')) {
          mat.color.setHex(0xa855f7);
          mat.emissive.setHex(0x7e22ce);
          mat.emissiveIntensity = 1.1;
        }
      }
      if (solar) {
        solar.rotation.y = Math.sin(elapsed * 0.35) * 0.5;
      }

      // Beacon rings gentle hover & completion color
      Object.values(world.stations).forEach((st, idx) => {
        const isDone = state.completedStations.includes(st.id);
        st.beaconRing.position.y = 0.12 + Math.sin(elapsed * 2.5 + idx) * 0.05;
        const rMat = st.beaconRing.material as THREE.MeshStandardMaterial;
        if (isDone) {
          rMat.color.setHex(0x10b981);
          rMat.emissive.setHex(0x059669);
        }
      });

      // Gentle river shimmer
      world.riverMesh.position.y = Math.sin(elapsed * 1.4) * 0.025;

      // 4. Smooth Camera Choreography
      if (!state.isExplorationActive) {
        // Gentle scenic diorama orbit during Opening / Briefing / Evaluation
        const orbitAngle = elapsed * 0.12;
        _desiredCamPos.set(Math.sin(orbitAngle) * 24, 11.5, Math.cos(orbitAngle) * 24);
        _desiredTarget.set(0, 1.5, -1);
        camera.position.lerp(_desiredCamPos, Math.min(1, dt * 1.8));
        controls.target.lerp(_desiredTarget, Math.min(1, dt * 2.2));
      } else if (state.activeStation) {
        const meta = STATIONS.find((s) => s.id === state.activeStation);
        if (meta) {
          const gy = getGroundHeight(meta.position[0], meta.position[2]);
          _desiredTarget.set(meta.position[0], gy + 1.5, meta.position[2]);
          _desiredCamPos.set(meta.cameraOffset[0] + 2.4, gy + 4.4, meta.cameraOffset[2] - 1.5);
          camera.position.lerp(_desiredCamPos, Math.min(1, dt * 3.5));
          controls.target.lerp(_desiredTarget, Math.min(1, dt * 4.5));
        }
      } else if (state.cameraMode === 'overview') {
        _desiredCamPos.set(0, 22, 23);
        _desiredTarget.set(0, 0.5, -2);
        if (!userOrbiting) {
          camera.position.lerp(_desiredCamPos, Math.min(1, dt * 2.6));
          controls.target.lerp(_desiredTarget, Math.min(1, dt * 3.0));
        }
      } else if (state.cameraMode === 'follow') {
        _desiredTarget.set(
          avatar.group.position.x,
          avatar.group.position.y + 1.4,
          avatar.group.position.z
        );
        controls.target.lerp(_desiredTarget, Math.min(1, dt * 6));
        if (!userOrbiting && moving) {
          _desiredCamPos.set(
            avatar.group.position.x - Math.sin(avatar.group.rotation.y) * 7.5,
            avatar.group.position.y + 4.8,
            avatar.group.position.z - Math.cos(avatar.group.rotation.y) * 7.5
          );
          camera.position.lerp(_desiredCamPos, Math.min(1, dt * 2.5));
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      avatarShadowTex.dispose();
      world.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {isLoading && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-950 text-slate-100">
          <div className="w-10 h-10 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mb-3" />
          <p className="text-sm font-medium text-emerald-200">
            Menyiapkan Dunia Virtual 3D Lembah Lestari...
          </p>
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 text-center p-6">
          <h2 className="text-xl font-bold text-amber-300 mb-2">
            Tampilan 3D WebGL Terjeda
          </h2>
          <p className="text-sm text-slate-300 max-w-md mb-4">
            Konteks grafis perangkat sedang memulihkan memori. Silakan muat ulang halaman jika tampilan tidak otomatis kembali.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
          >
            Muat Ulang Dunia 3D
          </button>
        </div>
      )}
    </div>
  );
};
