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

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Position the camera on an orbit around a monument centre at a given radius,
// elevation (phi) and azimuth (theta). Used to animate the smooth fly-in and
// small initial spin when a monument is focused.
function setOrbitPosition(camera, center, radius, phi, theta) {
  const sinPhi = Math.sin(phi);
  camera.position.set(
    center.x + radius * sinPhi * Math.sin(theta),
    center.y + radius * Math.cos(phi),
    center.z + radius * sinPhi * Math.cos(theta),
  );
  camera.lookAt(center);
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
  const spinRef = useRef(null);
  const lastFocusRef = useRef(null);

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
      const focus = spinRef.current;
      if (focus?.active) {
        const progress = Math.min(
          (performance.now() - focus.start) / focus.duration,
          1,
        );
        const t = easeInOutCubic(progress);
        const radius =
          focus.startRadius + (focus.radius - focus.startRadius) * t;
        const phi = focus.startPhi + (focus.phi - focus.startPhi) * t;
        const theta = focus.startTheta + focus.deltaTheta * t;
        setOrbitPosition(camera, focus.center, radius, phi, theta);
        if (progress >= 1) {
          focus.active = false;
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
    controls.target.set(lookingAt.position.x, 0, lookingAt.position.z);
    controls.maxPolarAngle = lookingAt.controls.maxPolarAngle;
    controls.minPolarAngle = lookingAt.controls.minPolarAngle;
    controls.minDistance = lookingAt.controls.minDistance;
    controls.maxDistance = lookingAt.controls.maxDistance;
    controls.enablePan = lookingAt.controls.enablePan;
    controls.enableDamping = lookingAt.controls.enableDamping;
    controls.dampingFactor = lookingAt.controls.dampingFactor;
    controls.screenSpacePanning = lookingAt.controls.screenSpacePanning;
    controls.rotateSpeed = lookingAt.controls.rotateSpeed;
    // When no monument is focused, pull the camera back to the elevated
    // overview of the whole village.
    if (!lookingAt.status) {
      const camera = cameraRef.current;
      if (camera) {
        camera.position.set(HOME_POSITION.x, HOME_POSITION.y, HOME_POSITION.z);
      }
    }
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

  // When a monument is focused, place the camera at the same 20° elevation used
  // by the home view and play a short orbital spin so the monument appears to
  // move. The spin triggers once per focus key (name + position): the position
  // refresh after models load updates the key the first time, and repeats are
  // skipped. If the position is still the default (models not loaded yet), we
  // wait for the refresh before spinning.
  useEffect(() => {
    if (!lookingAt.status) {
      lastFocusRef.current = null;
      spinRef.current = null;
      return;
    }
    const pos = lookingAt.position;
    if (pos.x === 0 && pos.z === 0) return;
    const key = `${lookingAt.name}:${pos.x},${pos.z}`;
    if (lastFocusRef.current === key) return;
    lastFocusRef.current = key;

    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const center = new THREE.Vector3(pos.x, 0, pos.z);
    const offset = new THREE.Vector3().subVectors(camera.position, center);
    const spherical = new THREE.Spherical().setFromVector3(offset);

    spinRef.current = {
      active: true,
      start: performance.now(),
      duration: 1600,
      center,
      radius: 8,
      phi: 70 * Math.PI / 180, // 20° above horizontal
      startRadius: spherical.radius,
      startPhi: spherical.phi,
      startTheta: spherical.theta,
      deltaTheta: 0.6, // ~34° initial spin
    };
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
      dontLook();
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
