import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { CaseData, ScenePoint } from "../data/types";

type SceneTheme = "museum" | "glasshouse" | "records" | "coast" | "harbor" | "archive";

interface SceneModel3DProps {
  caseData: CaseData;
  areaId?: string;
  points: ScenePoint[];
  discoveredEvidence: string[];
  onDiscover: (evidenceId: string) => void;
}

function getTheme(caseId: string, areaId?: string): SceneTheme {
  if (areaId === "glasshouse") return "glasshouse";
  if (areaId === "records") return "records";
  if (areaId === "station") return "coast";
  if (areaId === "harbor") return "harbor";
  if (caseId === "the-blue-hour") return "museum";
  if (caseId === "the-glasshouse-ledger") return "glasshouse";
  if (caseId === "the-quiet-beacon") return "coast";
  return "archive";
}

function plankTexture(base: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The browser could not create a texture canvas for the 3D scene.");
  context.fillStyle = base;
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = 0; row < 8; row += 1) {
    const y = row * 64;
    context.fillStyle = row % 2 ? "rgba(255,255,255,.07)" : "rgba(25,27,22,.12)";
    context.fillRect(0, y, canvas.width, 2);
    for (let column = 0; column < 4; column += 1) {
      const x = ((column + (row % 2) * 0.5) * 128) % 512;
      context.fillStyle = "rgba(26,27,23,.09)";
      context.fillRect(x, y, 2, 64);
      context.strokeStyle = "rgba(255,255,255,.08)";
      context.beginPath();
      context.moveTo(x + 15, y + 18);
      context.lineTo(x + 83, y + 18);
      context.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function material(color: THREE.ColorRepresentation, roughness = 0.78): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
}

function box(
  scene: THREE.Scene,
  size: [number, number, number],
  position: [number, number, number],
  surface: THREE.Material,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), surface);
  mesh.position.set(...position);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function cylinder(
  scene: THREE.Scene,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: [number, number, number],
  surface: THREE.Material,
  segments = 16,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), surface);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function addRoom(scene: THREE.Scene, theme: SceneTheme, floor: THREE.Material) {
  const walls: Record<SceneTheme, THREE.ColorRepresentation> = {
    museum: "#465f58",
    glasshouse: "#78917c",
    records: "#c5bda9",
    coast: "#71858a",
    harbor: "#6d8584",
    archive: "#858c7d",
  };
  const trim = material(theme === "records" ? "#746550" : "#776b54");
  box(scene, [12, 0.28, 9], [0, -0.14, 0], floor, false);
  box(scene, [12, 6, 0.24], [0, 3, -4.5], material(walls[theme]), false);
  box(scene, [0.24, 6, 9], [-6, 3, 0], material(walls[theme]), false);
  box(scene, [0.24, 6, 5.4], [6, 3, -1.8], material(walls[theme]), false);
  box(scene, [12, 0.18, 0.16], [0, 0.13, -4.34], trim);
  box(scene, [0.16, 0.18, 9], [-5.83, 0.13, 0], trim);

  const frame = material(theme === "glasshouse" ? "#dce5d2" : "#e4d7b6", 0.45);
  const glass = new THREE.MeshStandardMaterial({
    color: theme === "coast" || theme === "harbor" ? "#8eb7c5" : "#a8c8bc",
    roughness: 0.24,
    metalness: 0.08,
    transparent: true,
    opacity: 0.58,
  });
  box(scene, [4.5, 2.7, 0.18], [0, 3.65, -4.32], glass, false);
  box(scene, [4.8, 0.15, 0.25], [0, 5.05, -4.2], frame);
  box(scene, [4.8, 0.15, 0.25], [0, 2.25, -4.2], frame);
  box(scene, [0.15, 2.8, 0.25], [-2.4, 3.65, -4.2], frame);
  box(scene, [0.15, 2.8, 0.25], [2.4, 3.65, -4.2], frame);
  box(scene, [0.12, 2.7, 0.24], [0, 3.65, -4.17], frame);
  box(scene, [4.6, 0.12, 0.24], [0, 3.65, -4.17], frame);

  if (theme === "glasshouse") {
    const roofFrame = material("#899d8a", 0.45);
    box(scene, [11.4, 0.12, 0.14], [0, 5.65, -3.4], roofFrame);
    box(scene, [11.4, 0.12, 0.14], [0, 5.65, 0], roofFrame);
    box(scene, [11.4, 0.12, 0.14], [0, 5.65, 3.4], roofFrame);
    for (let x = -5; x <= 5; x += 2) box(scene, [0.1, 0.12, 8.3], [x, 5.62, 0], roofFrame);
  }
}

function addTable(
  scene: THREE.Scene,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  wood: THREE.Material,
  metal: THREE.Material,
) {
  box(scene, [width, 0.16, depth], [x, height, z], wood);
  const legHeight = height - 0.08;
  for (const dx of [-width / 2 + 0.12, width / 2 - 0.12]) {
    for (const dz of [-depth / 2 + 0.12, depth / 2 - 0.12]) {
      box(scene, [0.12, legHeight, 0.12], [x + dx, legHeight / 2, z + dz], metal);
    }
  }
  box(scene, [width * 0.58, 0.5, 0.09], [x, height - 0.32, z - depth * 0.36], wood);
}

function addBookshelf(scene: THREE.Scene, x: number, z: number, wood: THREE.Material) {
  box(scene, [2.3, 3.6, 0.24], [x, 1.8, z], wood);
  for (let y = 0.45; y <= 3.2; y += 0.72) {
    box(scene, [2.15, 0.08, 0.72], [x, y, z + 0.42], wood);
    for (let index = 0; index < 7; index += 1) {
      const book = material(["#8b654e", "#6f7e68", "#d0b77e", "#536b75"][index % 4]);
      box(scene, [0.19, 0.45 + (index % 3) * 0.08, 0.28], [x - 0.9 + index * 0.29, y + 0.27, z + 0.38], book);
    }
  }
}

function addPlant(scene: THREE.Scene, x: number, z: number, green: THREE.Material, pot: THREE.Material) {
  cylinder(scene, 0.34, 0.25, 0.5, [x, 0.25, z], pot);
  for (let index = 0; index < 6; index += 1) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.35, 7), green);
    leaf.position.set(x + Math.cos(index) * 0.2, 1.05, z + Math.sin(index) * 0.2);
    leaf.rotation.z = Math.cos(index) * 0.38;
    leaf.rotation.x = Math.sin(index) * 0.38;
    leaf.castShadow = true;
    scene.add(leaf);
  }
}

function addRadio(scene: THREE.Scene, x: number, z: number, dark: THREE.Material, brass: THREE.Material) {
  box(scene, [2.3, 1.55, 1.05], [x, 0.9, z], dark);
  box(scene, [1.65, 0.82, 0.08], [x, 1.18, z + 0.56], material("#263d3d", 0.35));
  for (const dx of [-0.48, 0.48]) {
    const dial = cylinder(scene, 0.2, 0.2, 0.12, [x + dx, 1.55, z + 0.62], brass);
    dial.rotation.x = Math.PI / 2;
  }
  for (let index = 0; index < 5; index += 1) {
    box(scene, [0.12, 0.48 + (index % 2) * 0.12, 0.08], [x - 0.72 + index * 0.35, 2.08, z], dark);
  }
}

function buildMuseum(scene: THREE.Scene) {
  const wood = material("#70553f");
  const brass = material("#b69a5e", 0.38);
  const glass = new THREE.MeshStandardMaterial({ color: "#b8d5ca", roughness: 0.18, transparent: true, opacity: 0.26 });
  const green = material("#66866b");
  addTable(scene, -3.5, 1.1, 2.7, 1.5, 1.25, wood, brass);
  box(scene, [2.4, 0.34, 1.8], [0.2, 0.18, -0.35], wood);
  box(scene, [2.2, 1.65, 1.6], [0.2, 1.1, -0.35], glass, false);
  box(scene, [2.25, 0.1, 1.65], [0.2, 1.95, -0.35], brass);
  cylinder(scene, 0.36, 0.36, 0.12, [0.2, 1.37, -0.35], brass);
  addBookshelf(scene, 4.4, -3.7, wood);
  addPlant(scene, -4.7, -2.6, green, material("#9b7656"));
  box(scene, [4.2, 0.04, 3.2], [0, 0.03, 0.1], new THREE.MeshStandardMaterial({ color: "#897354", roughness: 1 }));
}

function buildGreenhouse(scene: THREE.Scene) {
  const bench = material("#6e7960");
  const soil = material("#5b4938");
  const greens = [material("#5e825c"), material("#7b9b66"), material("#386b4d")];
  for (const x of [-3.9, 3.7]) {
    box(scene, [2.1, 0.58, 5.2], [x, 0.38, -0.3], bench);
    box(scene, [1.92, 0.16, 5], [x, 0.76, -0.3], soil);
    for (let row = 0; row < 3; row += 1) {
      for (let plant = 0; plant < 7; plant += 1) {
        const stem = cylinder(scene, 0.045, 0.065, 0.42 + (plant % 3) * 0.08, [x - 0.58 + row * 0.55, 1.06, -2.2 + plant * 0.62], greens[(row + plant) % greens.length], 8);
        stem.rotation.z = (plant % 2 ? 0.16 : -0.12);
      }
    }
    for (const dx of [-0.82, 0.82]) {
      for (const dz of [-2.2, 1.6]) box(scene, [0.08, 0.72, 0.08], [x + dx, 0.36, dz], bench);
    }
  }
  addTable(scene, 0, -1.8, 2.4, 1.4, 1.05, bench, material("#67705e"));
  addPlant(scene, 0.8, 1.8, greens[0], material("#8f7856"));
}

function buildRecordsRoom(scene: THREE.Scene) {
  const wood = material("#79644b");
  addBookshelf(scene, -4.4, -3.7, wood);
  addBookshelf(scene, 4.4, -3.7, wood);
  addTable(scene, 0, -0.6, 3.1, 1.7, 1.12, wood, material("#60533f"));
  for (let index = 0; index < 4; index += 1) {
    box(scene, [0.48, 0.1, 0.72], [-0.8 + index * 0.45, 1.27, -0.6], material(index % 2 ? "#627266" : "#9b7955"));
  }
}

function buildCoastalStation(scene: THREE.Scene, harbor: boolean) {
  const wood = material("#6c5640");
  const brass = material("#b69b63", 0.36);
  const dark = material("#394c4b", 0.42);
  addRadio(scene, -3.45, -1.8, dark, brass);
  addTable(scene, 0.1, 0.1, 3.5, 2.2, 1.18, wood, brass);
  addTable(scene, 3.7, 1.25, 2.1, 1.3, 0.95, material("#75644d"), brass);
  addBookshelf(scene, 4.6, -3.7, wood);
  if (harbor) {
    const hull = box(scene, [2.3, 0.45, 0.82], [0.15, 1.43, 0.1], material("#473c30"));
    hull.rotation.y = -0.22;
    box(scene, [0.08, 1.4, 0.08], [0.15, 2.25, 0.1], brass);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.4, 3), material("#e1d7bc", 0.95));
    sail.position.set(0.15, 2.25, 0.1);
    sail.rotation.z = Math.PI;
    scene.add(sail);
  } else {
    box(scene, [1.2, 0.85, 0.12], [0, 1.52, -0.98], material("#e5d8b7"));
    for (let index = 0; index < 5; index += 1) {
      box(scene, [0.9, 0.025, 0.02], [0, 1.32 + index * 0.1, -0.89], brass, false);
    }
  }
  box(scene, [0.58, 0.58, 0.12], [-4.25, 4.25, -4.28], material("#a74f3c"));
  cylinder(scene, 0.21, 0.21, 0.08, [-4.25, 4.25, -4.16], brass).rotation.x = Math.PI / 2;
}

function buildArchive(scene: THREE.Scene) {
  const wood = material("#77644d");
  addTable(scene, -2.7, 0.4, 3.1, 1.8, 1.12, wood, material("#655744"));
  addBookshelf(scene, 4.35, -3.7, wood);
  addBookshelf(scene, -4.55, -3.7, wood);
  addPlant(scene, 4.3, 2.7, material("#68816a"), material("#917252"));
  box(scene, [2.6, 0.08, 1.2], [1.4, 1.32, -0.4], material("#c8b98f"));
}

function addWindowBackdrop(scene: THREE.Scene, theme: SceneTheme) {
  if (theme === "coast" || theme === "harbor") {
    box(scene, [4.15, 0.88, 0.08], [0, 2.75, -4.45], material("#799d9d"), false);
    box(scene, [4.15, 0.48, 0.08], [0, 4.25, -4.45], material("#a6c2ce"), false);
    for (const x of [-1.6, 0.2, 1.5]) {
      const island = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.3, 4), material("#687e75"));
      island.position.set(x, 2.5, -4.5);
      island.rotation.y = Math.PI / 4;
      scene.add(island);
    }
  } else if (theme === "glasshouse") {
    for (let index = 0; index < 4; index += 1) {
      box(scene, [0.08, 2.4, 0.08], [-1.8 + index * 1.2, 3.65, -4.37], material("#9eaf93"), false);
    }
    box(scene, [4.2, 0.08, 0.08], [0, 3.65, -4.36], material("#9eaf93"), false);
  } else {
    box(scene, [4.2, 2.4, 0.08], [0, 3.65, -4.45], material("#8eaa9c"), false);
  }
}

function disposeScene(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
    for (const meshMaterial of meshMaterials) {
      materials.add(meshMaterial);
      for (const value of Object.values(meshMaterial)) {
        if (value instanceof THREE.Texture) textures.add(value);
      }
    }
  });
  for (const texture of textures) texture.dispose();
  for (const currentMaterial of materials) currentMaterial.dispose();
  for (const geometry of geometries) geometry.dispose();
}

export default function SceneModel3D({
  caseData,
  areaId,
  points,
  discoveredEvidence,
  onDiscover,
}: SceneModel3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const pointsRef = useRef(points);
  pointsRef.current = points;
  const [renderError, setRenderError] = useState("");
  const evidenceAtPoint = new Map(
    caseData.evidence.flatMap((item) => item.point ? [[item.point, item.id] as const] : []),
  );

  useEffect(() => {
    const mountElement = mountRef.current;
    if (!mountElement) return undefined;
    const mount: HTMLDivElement = mountElement;
    const theme = getTheme(caseData.id, areaId);
    const scene = new THREE.Scene();
    const backdrop = theme === "coast" || theme === "harbor" ? "#91aeb4" : "#c7d0c4";
    scene.background = new THREE.Color(backdrop);
    scene.fog = new THREE.Fog(backdrop, 22, 38);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    camera.position.set(11.5, 9.6, 13.5);
    camera.lookAt(0, 1.15, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      setRenderError(error instanceof Error ? error.message : "WebGL is unavailable in this browser.");
      return undefined;
    }
    setRenderError("");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "scene-webgl-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.prepend(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#e3edf0", "#655b48", 2.25));
    const sunlight = new THREE.DirectionalLight("#fff1d8", 3.1);
    sunlight.position.set(-5, 10, 7);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    sunlight.shadow.camera.left = -12;
    sunlight.shadow.camera.right = 12;
    sunlight.shadow.camera.top = 12;
    sunlight.shadow.camera.bottom = -12;
    scene.add(sunlight);
    const fill = new THREE.PointLight(theme === "coast" ? "#b6d2d7" : "#f1d8a2", 28, 15);
    fill.position.set(0, 4.3, 1);
    scene.add(fill);

    const floorColors: Record<SceneTheme, string> = {
      museum: "#695941",
      glasshouse: "#7d8069",
      records: "#967a59",
      coast: "#7a6650",
      harbor: "#77614b",
      archive: "#887453",
    };
    const floorTexture = plankTexture(floorColors[theme]);
    const floorMaterial = new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.92 });
    addRoom(scene, theme, floorMaterial);
    addWindowBackdrop(scene, theme);
    if (theme === "museum") buildMuseum(scene);
    else if (theme === "glasshouse") buildGreenhouse(scene);
    else if (theme === "records") buildRecordsRoom(scene);
    else if (theme === "coast" || theme === "harbor") buildCoastalStation(scene, theme === "harbor");
    else buildArchive(scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.25, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 10;
    controls.maxDistance = 23;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.update();

    const projected = new THREE.Vector3();
    function resize() {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);
    let frameId = 0;
    function renderFrame() {
      controls.update();
      renderer.render(scene, camera);
      const bounds = mount.getBoundingClientRect();
      for (const point of pointsRef.current) {
        const button = buttonRefs.current.get(point.id);
        if (!button) continue;
        projected.set(((point.x / 100) - 0.5) * 10, 0.12, ((point.y / 100) - 0.5) * 7.5);
        projected.project(camera);
        const visible = projected.z > -1 && projected.z < 1;
        button.style.left = `${(projected.x + 1) * bounds.width / 2}px`;
        button.style.top = `${(-projected.y + 1) * bounds.height / 2}px`;
        button.style.visibility = visible ? "visible" : "hidden";
      }
      frameId = window.requestAnimationFrame(renderFrame);
    }
    renderFrame();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      controls.dispose();
      disposeScene(scene);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, [areaId, caseData.id]);

  return (
    <div className={`scene-webgl-wrap ${renderError ? "scene-webgl-failed" : ""}`}>
      {renderError ? (
        <div className="scene-render-error" role="alert">
          <strong>3D scene unavailable</strong>
          <span>{renderError}</span>
          <small>Enable WebGL in your browser to explore this scene.</small>
        </div>
      ) : (
        <div className="scene-webgl" ref={mountRef}>
          <div className="scene-webgl-label">INTERACTIVE 3D RECONSTRUCTION</div>
          <div className="scene-webgl-help">DRAG TO ORBIT · SCROLL TO ZOOM · SELECT A MARKER</div>
          <div className="scene-evidence-layer">
            {points.map((point) => {
              const evidenceId = evidenceAtPoint.get(point.id);
              const item = evidenceId ? caseData.evidence.find((evidence) => evidence.id === evidenceId) : undefined;
              if (!item || !evidenceId) return null;
              const found = discoveredEvidence.includes(evidenceId);
              return (
                <button
                  key={point.id}
                  ref={(element) => {
                    if (element) buttonRefs.current.set(point.id, element);
                    else buttonRefs.current.delete(point.id);
                  }}
                  className={`scene-point ${found ? "point-found" : ""}`}
                  onClick={() => onDiscover(evidenceId)}
                  aria-label={`${point.label}${found ? ", evidence found" : ", inspect"}`}
                  aria-pressed={found}
                >
                  <span className="point-pulse" /><span className="point-marker">{found ? "✓" : "+"}</span>
                  <span className="point-tooltip"><strong>{point.label}</strong><small>{found ? item.title : point.detail}</small></span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
