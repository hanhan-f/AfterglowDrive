import * as T from 'three';

import {createCanvas, getTextureContext} from './canvas';

export function createGarageStage(renderer: T.WebGLRenderer, beamMap: T.Texture) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 60);
  const turntable = new T.Group();
  const deck = new T.Group();
  const collar = new T.Group();
  const vehicleMount = new T.Group();
  // 工位半径固定为 3.3 米，车型的展示缩放只作用于车和随车投影，井底交接时外圈不会跳位。
  const radius = 3.3;
  deck.scale.set(radius, 1, radius);
  collar.scale.set(radius, 1, radius);
  turntable.add(deck, vehicleMount);
  scene.add(turntable, collar);

  // 用固定灯箱烘焙车漆反射，切换场景时无需改写公路共用的车漆材质。
  const studio = new T.Scene();
  studio.background = new T.Color(0x25303c);
  const softbox = new T.Mesh(new T.PlaneGeometry(7, 2), new T.MeshBasicMaterial({color:0xffdba6}));
  softbox.material.color.multiplyScalar(4);
  softbox.position.set(-1, 5, -2);
  softbox.lookAt(0, 0, 0);
  studio.add(softbox);
  const baker = new T.PMREMGenerator(renderer);
  const reflection = baker.fromScene(studio);
  scene.environment = reflection.texture;
  softbox.geometry.dispose();
  softbox.material.dispose();
  baker.dispose();

  const fill = new T.HemisphereLight(0xc7d5eb, 0x605349, .75);
  const key = new T.DirectionalLight(0xffe6c7, 1.42);
  key.position.set(-3, 8, -2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {left:-6, right:6, top:6, bottom:-6, near:.1, far:22});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .012;
  const rim = new T.DirectionalLight(0xc4d7f1, 1.35);
  rim.position.set(3, 3, -5);
  const inspectionLight = new T.PointLight(0xffdfa8, 19, 16);
  inspectionLight.position.set(-1.4, 3.9, 1.6);
  scene.add(fill, key, rim, inspectionLight);

  scene.background = new T.Color(0x222d35);
  function loadTexture(file:string, ready?:(texture:T.Texture)=>void) {
    const map = new T.Texture();
    map.colorSpace = T.SRGBColorSpace;
    map.minFilter = T.LinearFilter;
    map.generateMipmaps = false;
    const image = wx.createImage();
    image.onload = () => {map.image = image; map.needsUpdate = true; ready?.(map);};
    image.src = 'runtime/assets/' + file;
    return map;
  }
  const background = loadTexture('inspection-bay.jpg', map=>{scene.background=map;});
  const texture = loadTexture('steel-deck.jpg');
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const steel = new T.MeshStandardMaterial({color:0x39424a, metalness:.55, roughness:.55});
  const slot = new T.MeshStandardMaterial({color:0x11151a, metalness:.32, roughness:.78});
  const alloy = new T.MeshStandardMaterial({color:0x7c858a, metalness:.68, roughness:.44});
  const marking = new T.MeshStandardMaterial({color:0xe1ded1, roughness:.82});
  const tread = new T.MeshStandardMaterial({map:texture, metalness:.32, roughness:.57});
  const sides = new T.Mesh(new T.CylinderGeometry(1, 1, .065, 128, 1, true), steel);
  sides.position.y = -.033;
  deck.add(sides);

  function face(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, height: number) {
    const mesh = new T.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = height;
    parent.add(mesh);
    return mesh;
  }
  const plate = face(deck, new T.CircleGeometry(1, 128), tread, 0);
  plate.receiveShadow = true;
  const startingYaw = Math.PI * .68;
  // 首帧车头朝左前，贴图的黄色扇区朝观众；之后共用同一个转轴。
  deck.rotation.y = -startingYaw;

  face(collar, new T.RingGeometry(.99, 1.068, 128), slot, -.068);
  face(collar, new T.RingGeometry(1.016, 1.066, 128), steel, -.037);
  face(collar, new T.RingGeometry(1.064, 1.068, 128), alloy, -.038);
  const shaft = new T.Group();
  shaft.position.y = -.068;
  shaft.scale.y = radius;
  collar.add(shaft);
  // 地坪来自背景图，没有深度。井口外只写深度，让前沿挡住下降的车，井口内仍能看见车顶。
  const groundMask = face(shaft, new T.RingGeometry(1.008, 60, 128),
    new T.MeshBasicMaterial({colorWrite:false}), -.015);
  groundMask.renderOrder = -2;
  const liningGeometry = new T.CylinderGeometry(1.009, 1.009, 1.85, 128, 1, true);
  const liningColors = [];
  const heights = liningGeometry.getAttribute('position');
  const upperSteel = new T.Color(0x414d56), lowerSteel = new T.Color(0x080d12);
  for (let i=0; i<heights.count; i++) {
    const color = heights.getY(i) > 0 ? upperSteel : lowerSteel;
    liningColors.push(color.r, color.g, color.b);
  }
  liningGeometry.setAttribute('color', new T.Float32BufferAttribute(liningColors, 3));
  const lining = new T.Mesh(liningGeometry, new T.MeshStandardMaterial({
    side:T.BackSide, vertexColors:true, roughness:.85,
  }));
  lining.position.y = -.925;
  shaft.add(lining);
  face(shaft, new T.CircleGeometry(1.009, 128), slot, -1.85);
  const guidePaint = new T.MeshStandardMaterial({color:0x53606b, metalness:.55, roughness:.64});
  const guide = new T.InstancedMesh(new T.BoxGeometry(.020, 1.78, .007), guidePaint, 12);
  const shaftMarkers = new T.InstancedMesh(new T.BoxGeometry(.065, .014, .008),
    new T.MeshBasicMaterial({color:0xc78f4d}), guide.count);
  const guidePose = new T.Object3D();
  for (let i=0; i<guide.count; i++) {
    const angle = 2 * Math.PI * i / guide.count;
    guidePose.position.set(1.004 * Math.sin(angle), -.91, 1.004 * Math.cos(angle));
    guidePose.rotation.y = angle;
    guidePose.updateMatrix();
    guide.setMatrixAt(i, guidePose.matrix);
    guidePose.position.set(1.001 * Math.sin(angle), -.12, 1.001 * Math.cos(angle));
    guidePose.updateMatrix();
    shaftMarkers.setMatrixAt(i, guidePose.matrix);
  }
  shaft.add(guide, shaftMarkers);
  const boltCount = 36;
  const bolts = new T.InstancedMesh(new T.CylinderGeometry(.009, .011, .008, 6), alloy, boltCount);
  const ticks = new T.InstancedMesh(new T.BoxGeometry(.005, .002, .021), marking, boltCount);
  const transform = new T.Object3D();
  for (let i=0; i<boltCount; i++) {
    const angle = i * 2 * Math.PI / boltCount;
    transform.rotation.y = angle;
    transform.position.set(1.047 * Math.sin(angle), -.033, 1.047 * Math.cos(angle));
    transform.updateMatrix();
    bolts.setMatrixAt(i, transform.matrix);
    const tickAngle = angle + Math.PI / boltCount;
    transform.rotation.y = tickAngle;
    transform.position.set(1.036 * Math.sin(tickAngle), -.035, 1.036 * Math.cos(tickAngle));
    transform.updateMatrix();
    ticks.setMatrixAt(i, transform.matrix);
  }
  collar.add(bolts, ticks);
  const arrow = new T.Shape();
  arrow.moveTo(0, .027);
  arrow.lineTo(-.022, -.018);
  arrow.lineTo(.022, -.018);
  arrow.closePath();
  face(collar, new T.ShapeGeometry(arrow), marking, -.029).position.z = 1.044;
  const roller = new T.Mesh(new T.CylinderGeometry(.019, .019, .078, 16),
    new T.MeshStandardMaterial({color:0x9a3225, roughness:.49, metalness:.48}));
  roller.position.set(-.29, -.021, .967);
  roller.rotation.set(0, .29, Math.PI/2, 'YXZ');
  collar.add(roller);

  const tile = createCanvas();
  tile.width = tile.height = 128;
  const ink = getTextureContext(tile);
  const fade = ink.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0, 'white');
  fade.addColorStop(.68, 'rgba(255,255,255,.86)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  ink.fillStyle = fade;
  ink.fillRect(0,0,128,128);
  const falloff = new T.CanvasTexture(tile);
  const footprint = new T.PlaneGeometry(1, 1);
  const shadowPaint = new T.MeshBasicMaterial({map:falloff, color:0x101419, transparent:true, depthWrite:false, opacity:.58});
  const contact = face(vehicleMount, footprint, shadowPaint, .006);
  const floorShadow = face(collar, footprint, shadowPaint, -.072);
  floorShadow.scale.setScalar(2.36);
  // 台面由车灯实时照亮。越过外圈的光束投到略低的背景地坪，贴图沿用公路近光的双瓣形状。
  const spill = face(vehicleMount, footprint, new T.MeshBasicMaterial({
    map:beamMap, transparent:true, opacity:.34, depthWrite:false,
  }), -.084);
  spill.scale.set(2.8, 4.8, 1);

  function draw(renderer: T.WebGLRenderer, aspect: number, frame:{x:number;y:number;w:number;h:number}, halfLength: number, halfWidth: number,
    angle: number, headlights: boolean, liftDepth: number) {
    const framingRadius = Math.max(halfLength * 1.72, Math.hypot(halfLength, halfWidth) + .45);
    vehicleMount.scale.setScalar(radius / framingRadius);
    // 用台面半径换算井深，最长、最高的车型也能在同一俯视角下完全越过前缘视线。
    turntable.position.y = -liftDepth * radius * 1.5;
    contact.scale.set(halfWidth * 2.65, halfLength * 2.48, 1);
    turntable.rotation.y = startingYaw + angle;
    spill.material.opacity = .34 * Math.max(0, 1 - liftDepth * 8);
    spill.visible = headlights && spill.material.opacity > 0;
    spill.position.z = -halfLength - spill.scale.y / 2;
    // 背景铺满整屏，正交投影的中心和缩放跟随界面留给展台的区域。
    const halfHeight = Math.max(radius * .70, radius * 1.16 / (aspect * frame.w / frame.h));
    const fullHeight=2*halfHeight/frame.h, fullWidth=fullHeight*aspect;
    camera.top=fullHeight*(frame.y+frame.h/2);
    camera.bottom=camera.top-fullHeight;
    camera.left=-fullWidth*(frame.x+frame.w/2);
    camera.right=camera.left+fullWidth;
    const targetY = halfHeight * .32;
    camera.position.set(0, targetY + 4.0, 10);
    camera.lookAt(0, targetY, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  function dispose() {
    // 调用方先将共用车辆移回公路，仅回收本场景持有的资源。
    const geometries = new Set<T.BufferGeometry>();
    const materials = new Set<T.Material>();
    scene.traverse(object => {
      if (object instanceof T.Mesh) {
        geometries.add(object.geometry);
        materials.add(object.material);
      }
      if (object instanceof T.InstancedMesh || object instanceof T.Light) object.dispose();
    });
    for (const item of geometries) item.dispose();
    for (const item of materials) item.dispose();
    texture.dispose();
    background.dispose();
    falloff.dispose();
    reflection.dispose();
  }
  return {vehicleMount, draw, dispose};
}
