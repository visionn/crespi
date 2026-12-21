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
    camera.position.set(0, 0, -200);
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
      controls.update();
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
