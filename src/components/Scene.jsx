import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useApp } from '../context/AppContext';
import { loadModels } from '../three/loadModels';
import { disposeObject3D } from '../three/dispose';
import { TopLogo } from './TopLogo';
import { EasterEgg } from './EasterEgg';
import styles from '../styles/Scene.module.css';

const TAP_MAX_DISTANCE_PX = 6;

// Home overview camera: slightly elevated (≈20° above horizontal), oriented
// toward the church (chiesa) so it is prominent in the opening view, and pulled
// back a little so more of the village is visible around it.
const HOME_POSITION = { x: 12.2, y: 6.8, z: -14.3 };

// The home overview is an orbit around the village centre (origin) at the
// distance/elevation of HOME_POSITION, so exiting a monument returns the camera
// to the opening view and it rotates around the village again.
const HOME_CENTER = new THREE.Vector3(0, 0, 0);
const HOME_RADIUS = Math.hypot(HOME_POSITION.x, HOME_POSITION.y, HOME_POSITION.z);
const HOME_PHI = Math.acos(HOME_POSITION.y / HOME_RADIUS);

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Position the camera on an orbit around a centre at a given radius, elevation
// (phi) and azimuth (theta). Used to animate the smooth fly-in on focus.
function setOrbitPosition(camera, center, radius, phi, theta) {
  const sinPhi = Math.sin(phi);
  camera.position.set(
    center.x + radius * sinPhi * Math.sin(theta),
    center.y + radius * Math.cos(phi),
    center.z + radius * sinPhi * Math.cos(theta),
  );
  camera.lookAt(center);
}

// Shortest signed angular difference from `from` to `to`, avoiding the ±π wrap.
function shortestAngle(from, to) {
  const diff = to - from;
  return ((diff + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

// Build a smooth orbit transition. The camera interpolates from its current
// spherical coordinates (around `center`) to a target orbit (radius/phi) while
// sweeping through `deltaTheta`. If a start/end lookAt pair is given, the view
// direction is lerped between them (used by the exit so it orbits around the
// village while turning from the monument to the centre); otherwise the camera
// keeps looking at `center` (used by the fly-in on focus).
function buildOrbitTransition(
  camera,
  center,
  targetRadius,
  targetPhi,
  deltaTheta,
  duration,
  startLookAt,
  endLookAt,
) {
  const offset = new THREE.Vector3().subVectors(camera.position, center);
  const spherical = new THREE.Spherical().setFromVector3(offset);
  return {
    type: 'orbit',
    active: true,
    start: performance.now(),
    duration,
    center,
    radius: targetRadius,
    phi: targetPhi,
    startRadius: spherical.radius,
    startPhi: spherical.phi,
    startTheta: spherical.theta,
    deltaTheta,
    startLookAt: startLookAt || null,
    endLookAt: endLookAt || null,
  };
}

export function Scene() {
  const {
    loading,
    lookingAt,
    description,
    hideLoading,
    setModelPositions,
    lookAt,
    dontLook,
    showDescription,
    hideDescription,
  } = useApp();

  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const sceneRef = useRef(null);
  const pointerStartRef = useRef(null);
  const eggTimerRef = useRef(null);
  const isModalOpenRef = useRef(description.status);
  const loadingRef = useRef(loading);
  const transitionRef = useRef(null);
  const lastFocusRef = useRef(null);
  const exitAnchorRef = useRef(null);

  const [easterEgg, setEasterEgg] = useState(false);

  isModalOpenRef.current = description.status;
  loadingRef.current = loading;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const abortController = new AbortController();

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(new THREE.Color('black'), 0);
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    );
    camera.position.set(HOME_POSITION.x, HOME_POSITION.y, HOME_POSITION.z);
    scene.add(camera);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, container);
    controlsRef.current = controls;

    // Match legacy Three.js r104 brightness under modern physical lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.24 * Math.PI);
    const directionalLight = new THREE.DirectionalLight(0xffffff, Math.PI);
    scene.add(ambientLight, directionalLight);

    const handleResize = () => {
      if (!container) return;
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
    };
    window.addEventListener('resize', handleResize);

    loadModels({
      scene,
      signal: abortController.signal,
      onModelLoaded: (id, pos, count) => {
        setModelPositions({ [id]: pos });
        if (count >= 3 && loadingRef.current) {
          hideLoading();
        }
      },
      onAllLoaded: () => {
        if (loadingRef.current) {
          hideLoading();
        }
      },
    });

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (isModalOpenRef.current) return;
      const transition = transitionRef.current;
      if (transition?.active) {
        const progress = Math.min(
          (performance.now() - transition.start) / transition.duration,
          1,
        );
        const t = easeInOutCubic(progress);
        const radius =
          transition.startRadius +
          (transition.radius - transition.startRadius) * t;
        const phi =
          transition.startPhi + (transition.phi - transition.startPhi) * t;
        const theta = transition.startTheta + transition.deltaTheta * t;
        setOrbitPosition(camera, transition.center, radius, phi, theta);
        if (transition.startLookAt && transition.endLookAt) {
          camera.lookAt(
            new THREE.Vector3().lerpVectors(
              transition.startLookAt,
              transition.endLookAt,
              t,
            ),
          );
        }
        if (progress >= 1) {
          transition.active = false;
        }
      } else {
        controls.update();
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      abortController.abort();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (eggTimerRef.current) {
        clearTimeout(eggTimerRef.current);
      }
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hideLoading, setModelPositions]);

  // Sync OrbitControls target and limits with current lookingAt state
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    // When focused, the target is the monument; when relaxed near a monument
    // (after exiting), keep it anchored on that monument; otherwise (the
    // overview) target the village centre.
    const anchor = lookingAt.status
      ? lookingAt.position
      : (exitAnchorRef.current ?? { x: 0, y: 0, z: 0 });
    controls.target.set(anchor.x, 0, anchor.z);
    controls.maxPolarAngle = lookingAt.controls.maxPolarAngle;
    controls.minPolarAngle = lookingAt.controls.minPolarAngle;
    controls.minDistance = lookingAt.controls.minDistance;
    controls.maxDistance = lookingAt.controls.maxDistance;
    controls.enablePan = lookingAt.controls.enablePan;
    controls.enableDamping = lookingAt.controls.enableDamping;
    controls.dampingFactor = lookingAt.controls.dampingFactor;
    controls.screenSpacePanning = lookingAt.controls.screenSpacePanning;
    controls.rotateSpeed = lookingAt.controls.rotateSpeed;
    // The camera position is animated by the focus/exit transitions in the
    // lookingAt effect below, so we don't snap it here.
  }, [lookingAt]);

  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key !== 'Escape') return;
      if (description.status) {
        hideDescription();
      } else if (lookingAt.status) {
        dontLook();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [description.status, lookingAt.status, hideDescription, dontLook]);

  // When a monument is focused, fly the camera to it at the same ~20° elevation
  // used by the home view and play a short orbital spin so the monument appears
  // to move. The focus triggers once per key (name + position): the position
  // refresh after models load updates the key the first time, and repeats are
  // skipped. If the position is still the default (models not loaded yet), we
  // wait for the refresh before flying. When the focus is cleared (clicking
  // empty space or pressing Escape), the camera orbits back around the village
  // centre to the opening overview.
  useEffect(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;

    if (!lookingAt.status) {
      const hadFocus = lastFocusRef.current;
      const monumentCenter = exitAnchorRef.current;
      lastFocusRef.current = null;
      exitAnchorRef.current = null;
      if (hadFocus && camera && !isModalOpenRef.current && monumentCenter) {
        // No modal is open, so the return is visible: orbit the camera back
        // around the village centre to the opening distance/elevation, but
        // stop at the azimuth of the monument just viewed so it stays in the
        // foreground with the village behind it. The view turns from the
        // monument to the centre as it settles.
        const offset = new THREE.Vector3().subVectors(
          camera.position,
          HOME_CENTER,
        );
        const spherical = new THREE.Spherical().setFromVector3(offset);
        const monumentTheta = Math.atan2(monumentCenter.x, monumentCenter.z);
        const deltaTheta = shortestAngle(spherical.theta, monumentTheta);
        if (controls) controls.target.set(0, 0, 0);
        transitionRef.current = buildOrbitTransition(
          camera,
          HOME_CENTER,
          HOME_RADIUS,
          HOME_PHI,
          deltaTheta,
          1200,
          monumentCenter,
          HOME_CENTER,
        );
      } else if (hadFocus && camera) {
        // A modal (e.g. the project info page) covers the scene, so snap to
        // the overview rather than animating invisibly.
        if (controls) controls.target.set(0, 0, 0);
        camera.position.set(HOME_POSITION.x, HOME_POSITION.y, HOME_POSITION.z);
      } else {
        transitionRef.current = null;
      }
      return;
    }

    const pos = lookingAt.position;
    if (pos.x === 0 && pos.z === 0) return;
    const key = `${lookingAt.name}:${pos.x},${pos.z}`;
    if (lastFocusRef.current === key) return;
    lastFocusRef.current = key;

    if (!camera || !controls) return;

    const center = new THREE.Vector3(pos.x, 0, pos.z);
    exitAnchorRef.current = center;
    transitionRef.current = buildOrbitTransition(
      camera,
      center,
      8,
      70 * Math.PI / 180, // 20° above horizontal
      0.6, // ~34° initial spin
      1600,
    );
  }, [lookingAt]);

  const handlePointerDown = event => {
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = event => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const distance = Math.hypot(
      event.clientX - start.x,
      event.clientY - start.y,
    );
    if (distance > TAP_MAX_DISTANCE_PX) return;

    const container = containerRef.current;
    const camera = cameraRef.current;
    const scene = sceneRef.current;
    if (!container || !camera || !scene) return;

    const rect = container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(scene.children, true);

    if (hits.length > 0) {
      const modelId = hits[0].object.userData?.modelId;
      if (modelId === 'centro') {
        setEasterEgg(true);
        if (eggTimerRef.current) clearTimeout(eggTimerRef.current);
        eggTimerRef.current = setTimeout(() => setEasterEgg(false), 3000);
      } else if (modelId) {
        lookAt(modelId);
      }
    } else {
      // Clicking empty space exits the focused monument back to the overview.
      if (lookingAt.status) {
        dontLook();
      }
    }
  };

  return (
    <div className={styles.wrapper}>
      <div
        ref={containerRef}
        className={styles.canvasLayer}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      />
      <button
        type="button"
        aria-label="Informazioni sul progetto"
        className={styles.infoButton}
        onClick={() => showDescription('info')}
      >
        i
      </button>
      <TopLogo />
      <EasterEgg status={easterEgg} />
    </div>
  );
}
