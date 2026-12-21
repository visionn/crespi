export function disposeObject3D(root) {
  if (!root) return;
  root.traverse(obj => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const materials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      for (const mat of materials) {
        for (const value of Object.values(mat)) {
          if (value && typeof value.dispose === 'function') {
            value.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
