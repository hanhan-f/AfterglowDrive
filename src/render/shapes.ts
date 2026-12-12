import * as T from 'three';

export function createShapes() {
  const box = new T.BoxGeometry(1, 1, 1);
  const cylinder = new T.CylinderGeometry(.5, .5, 1, 10);
  const palette = new Map<number, T.MeshStandardMaterial>();

  function material(color: number) {
    const cached = palette.get(color);
    if (cached) return cached;
    const paint = new T.MeshStandardMaterial({color, roughness: .76, flatShading: true});
    palette.set(color, paint);
    return paint;
  }

  function piece(group: T.Object3D, color: number, x: number, y: number, z: number,
    w: number, h: number, d: number, geometry: T.BufferGeometry = box) {
    const mesh = new T.Mesh(geometry, material(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    group.add(mesh);
    return mesh;
  }

  return {box, cylinder, palette, material, piece};
}

export type Shapes = ReturnType<typeof createShapes>;
