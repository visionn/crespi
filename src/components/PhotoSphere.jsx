import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { disposeObject3D } from '../three/dispose';
import styles from '../styles/PhotoSphere.module.css';

const photoModules = import.meta.glob('../assets/img/**/*.jpg', {
  import: 'default',
});

export function PhotoSphere({ name, filename, variant = 'inline' }) {
  const containerRef = useRef(null);
  const isVisibleRef = useRef(true);
  const [hasEnteredView, setHasEnteredView] = useState(variant === 'hero');

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setHasEnteredView(true);
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredView) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let cancelled = false;

    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(new THREE.Color('white'));
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(
      75,
      (container.clientWidth || 1) / (container.clientHeight || 1),
      0.1,
      1000,
    );
    camera.position.set(-1, 0, 0);

    const controls = new OrbitControls(camera, container);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = false;
    controls.rotateSpeed = 0.65;
    controls.enableZoom = false;

    const geometry = new THREE.SphereGeometry(20, 32, 24);
    geometry.scale(-1, 1, 1);

    const key = `../assets/img/${name}/${filename}.jpg`;
    const loadAsset = photoModules[key];
    if (loadAsset) {
      loadAsset().then(url => {
        if (cancelled) return;
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(url, texture => {
          if (cancelled) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy(),
          );
          const material = new THREE.MeshBasicMaterial({ map: texture });
          const mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
        });
      });
    }

    const handleResize = () => {
      if (!container) return;
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisibleRef.current) return;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      geometry.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hasEnteredView, name, filename]);

  const className = variant === 'hero' ? styles.hero : styles.inline;
  return <div ref={containerRef} className={className} />;
}
