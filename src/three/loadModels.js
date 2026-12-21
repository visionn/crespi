import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MONUMENT_ORDER } from '../configuration/config';

export async function loadModels({ scene, signal, onModelLoaded, onAllLoaded }) {
  if (MeshoptDecoder.ready) {
    await MeshoptDecoder.ready;
  }

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  const positions = {};
  let loadedCount = 0;

  let orbitIndex = 0;
  const tasks = MONUMENT_ORDER.map(id => {
    const pos =
      id === 'centro'
        ? { x: 0, y: 0, z: 0 }
        : (() => {
            const angle = 5 * orbitIndex;
            orbitIndex += 1;
            return {
              x: 11 * Math.sin(angle),
              y: 0,
              z: 11 * Math.cos(angle),
            };
          })();

    positions[id] = pos;

    return loader
      .loadAsync(`${import.meta.env.BASE_URL}models/${id}.glb`)
      .then(gltf => {
        if (signal?.aborted) return;

        gltf.scene.name = id;
        gltf.scene.position.set(pos.x, pos.y, pos.z);
        gltf.scene.traverse(node => {
          node.userData.modelId = id;
        });

        scene.add(gltf.scene);
        loadedCount += 1;
        onModelLoaded?.(id, pos, loadedCount);
      })
      .catch(err => {
        if (!signal?.aborted) {
          console.error(`Failed to load model "${id}":`, err);
        }
      });
  });

  await Promise.all(tasks);
  if (!signal?.aborted) {
    onAllLoaded?.(positions);
  }
}
