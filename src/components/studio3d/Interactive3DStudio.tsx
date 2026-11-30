import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  Sun,
  Sunset,
  Moon,
  ChevronDown,
  ChevronUp,
  Layers,
  Palette,
  Eye,
  Sliders,
} from 'lucide-react';
import { ColorSwatch } from '../../types';

interface Interactive3DStudioProps {
  colors: ColorSwatch[];
  selectedColor: ColorSwatch;
  onSelectColor: (color: ColorSwatch) => void;
}

type WallIdentifier = 'all' | 'north' | 'south' | 'east' | 'west';
type RoomType = 'living' | 'bedroom' | 'kitchen' | 'studio';
type LightingMood = 'daylight' | 'goldenHour' | 'twilight';
type FinishType = 'matte' | 'satin' | 'glossy';

export const Interactive3DStudio: React.FC<Interactive3DStudioProps> = ({
  colors,
  selectedColor,
  onSelectColor,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeWall, setActiveWall] = useState<WallIdentifier>('north');
  const [wallColors, setWallColors] = useState<Record<string, string>>({
    north: '#8D9B87', // Eucalyptus Sage
    south: '#F7F6F2', // Alabaster Studio
    east: '#F7F6F2',
    west: '#CDBCA8', // Travertine Dune
  });
  const [finish, setFinish] = useState<FinishType>('matte');
  const [lighting, setLighting] = useState<LightingMood>('daylight');
  const [roomPreset, setRoomPreset] = useState<RoomType>('living');
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [roomDimensions, setRoomDimensions] = useState({ width: 6.0, length: 6.0, height: 3.2 });
  const [activeTab, setActiveTab] = useState<'paint' | 'lighting' | 'room' | 'dimensions'>('paint');

  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const wallMeshesRef = useRef<Record<string, THREE.Mesh>>({});
  const furnitureGroupRef = useRef<THREE.Group | null>(null);
  const dirLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const spotLightRef = useRef<THREE.SpotLight | null>(null);

  // Orbit / Interaction State
  const isDraggingRef = useRef(false);
  const isRightDraggingRef = useRef(false);
  const prevMousePosRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: Math.PI / 4, phi: Math.PI / 6, radius: 6.5 });
  const cameraTargetRef = useRef(new THREE.Vector3(0, 1.2, 0));

  // Procedural Wood Floor Texture Generator
  const createWoodFloorTexture = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    // Base warm oak tone
    ctx.fillStyle = '#b38d67';
    ctx.fillRect(0, 0, 1024, 1024);

    // Draw wood planks
    const plankWidth = 128;
    const plankLength = 512;
    for (let x = 0; x < 1024; x += plankWidth) {
      for (let y = 0; y < 1024; y += plankLength) {
        // Vary wood tone slightly
        const toneShift = (Math.random() - 0.5) * 20;
        ctx.fillStyle = `rgb(${179 + toneShift}, ${141 + toneShift * 0.8}, ${103 + toneShift * 0.6})`;
        ctx.fillRect(x + 2, y + 2, plankWidth - 4, plankLength - 4);

        // Wood grain lines
        ctx.strokeStyle = 'rgba(80, 50, 25, 0.12)';
        ctx.lineWidth = 1.5;
        for (let g = 0; g < 15; g++) {
          ctx.beginPath();
          const startY = y + Math.random() * plankLength;
          ctx.moveTo(x, startY);
          ctx.bezierCurveTo(
            x + 40,
            startY + (Math.random() - 0.5) * 10,
            x + 80,
            startY + (Math.random() - 0.5) * 10,
            x + plankWidth,
            startY + (Math.random() - 0.5) * 15
          );
          ctx.stroke();
        }
      }
    }

    // Plank seam lines
    ctx.strokeStyle = '#4a331e';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 1024; x += plankWidth) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }
    for (let y = 0; y <= 1024; y += plankLength) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  // Update wall materials when color or finish changes
  const updateWallMaterials = useCallback(() => {
    const roughnessMap: Record<FinishType, number> = {
      matte: 0.94,
      satin: 0.45,
      glossy: 0.12,
    };
    const clearcoatMap: Record<FinishType, number> = {
      matte: 0.0,
      satin: 0.35,
      glossy: 0.9,
    };

    ['north', 'south', 'east', 'west'].forEach((wallKey) => {
      const mesh = wallMeshesRef.current[wallKey];
      if (mesh && mesh.material instanceof THREE.MeshPhysicalMaterial) {
        mesh.material.color.set(wallColors[wallKey] || '#F7F6F2');
        mesh.material.roughness = roughnessMap[finish];
        mesh.material.clearcoat = clearcoatMap[finish];
        mesh.material.needsUpdate = true;
      }
    });
  }, [wallColors, finish]);

  // Update lighting mood
  const updateLighting = useCallback(() => {
    if (!dirLightRef.current || !hemiLightRef.current || !spotLightRef.current || !sceneRef.current) return;

    if (lighting === 'daylight') {
      dirLightRef.current.color.set('#FFF8EE');
      dirLightRef.current.intensity = 2.4;
      dirLightRef.current.position.set(4, 6, 3);
      hemiLightRef.current.color.set('#E6F0FF');
      hemiLightRef.current.groundColor.set('#3A2C20');
      hemiLightRef.current.intensity = 0.8;
      spotLightRef.current.intensity = 0.6;
      sceneRef.current.fog = new THREE.Fog('#EAE6E1', 12, 35);
    } else if (lighting === 'goldenHour') {
      dirLightRef.current.color.set('#FFA852');
      dirLightRef.current.intensity = 2.8;
      dirLightRef.current.position.set(6, 3.5, 4);
      hemiLightRef.current.color.set('#FFE8D1');
      hemiLightRef.current.groundColor.set('#29190F');
      hemiLightRef.current.intensity = 0.6;
      spotLightRef.current.intensity = 1.2;
      sceneRef.current.fog = new THREE.Fog('#D1B59B', 12, 35);
    } else if (lighting === 'twilight') {
      dirLightRef.current.color.set('#7C98B3');
      dirLightRef.current.intensity = 0.6;
      dirLightRef.current.position.set(3, 4, 3);
      hemiLightRef.current.color.set('#364958');
      hemiLightRef.current.groundColor.set('#1A1C20');
      hemiLightRef.current.intensity = 0.4;
      spotLightRef.current.intensity = 2.5; // Accent floor lamp glow
      spotLightRef.current.color.set('#FFB366');
      sceneRef.current.fog = new THREE.Fog('#1C1E24', 12, 35);
    }
  }, [lighting]);

  // Construct 3D Furniture for each Room Preset
  const buildFurniture = useCallback((type: RoomType) => {
    if (!furnitureGroupRef.current) return;
    const group = furnitureGroupRef.current;

    // Clear existing furniture
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
    }

    const woodMaterial = new THREE.MeshStandardMaterial({
      color: '#5c3e21',
      roughness: 0.7,
      metalness: 0.05,
    });
    const fabricMaterial = new THREE.MeshStandardMaterial({
      color: '#E5DFD5',
      roughness: 0.9,
    });
    const leatherMaterial = new THREE.MeshStandardMaterial({
      color: '#3d2b1f',
      roughness: 0.4,
    });
    const marbleMaterial = new THREE.MeshPhysicalMaterial({
      color: '#EFEFEF',
      roughness: 0.2,
      clearcoat: 0.8,
    });
    const brassMaterial = new THREE.MeshPhysicalMaterial({
      color: '#C5A059',
      metalness: 0.85,
      roughness: 0.2,
    });

    if (type === 'living') {
      // 1. Sofa (Group of 6 parts)
      const sofaGroup = new THREE.Group();
      // Base
      const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 0.9), woodMaterial);
      sofaBase.position.set(0, 0.125, 0);
      sofaBase.castShadow = true;
      sofaBase.receiveShadow = true;
      sofaGroup.add(sofaBase);
      // Cushion
      const sofaCushion = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.35, 0.85), fabricMaterial);
      sofaCushion.position.set(0, 0.4, 0);
      sofaCushion.castShadow = true;
      sofaGroup.add(sofaCushion);
      // Backrest
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.6, 0.25), fabricMaterial);
      sofaBack.position.set(0, 0.75, -0.32);
      sofaBack.castShadow = true;
      sofaGroup.add(sofaBack);
      // Left Arm
      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.85), fabricMaterial);
      leftArm.position.set(-1.25, 0.55, 0);
      sofaGroup.add(leftArm);
      // Right Arm
      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.85), fabricMaterial);
      rightArm.position.set(1.25, 0.55, 0);
      sofaGroup.add(rightArm);

      sofaGroup.position.set(0, 0, -1.2);
      group.add(sofaGroup);

      // 2. Travertine Coffee Table
      const tableGroup = new THREE.Group();
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.8), marbleMaterial);
      tableTop.position.set(0, 0.35, 0);
      tableTop.castShadow = true;
      tableGroup.add(tableTop);
      const tableLeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35), brassMaterial);
      tableLeg1.position.set(-0.55, 0.175, -0.3);
      tableGroup.add(tableLeg1);
      const tableLeg2 = tableLeg1.clone();
      tableLeg2.position.set(0.55, 0.175, -0.3);
      tableGroup.add(tableLeg2);
      const tableLeg3 = tableLeg1.clone();
      tableLeg3.position.set(-0.55, 0.175, 0.3);
      tableGroup.add(tableLeg3);
      const tableLeg4 = tableLeg1.clone();
      tableLeg4.position.set(0.55, 0.175, 0.3);
      tableGroup.add(tableLeg4);
      tableGroup.position.set(0, 0, 0.3);
      group.add(tableGroup);

      // 3. Contemporary Lounge Chair
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.75, 0.8), leatherMaterial);
      chair.position.set(1.6, 0.38, 0.1);
      chair.rotation.y = -Math.PI / 5;
      chair.castShadow = true;
      group.add(chair);

      // 4. Area Rug
      const rug = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 2.6),
        new THREE.MeshStandardMaterial({ color: '#E8E2D8', roughness: 0.95 })
      );
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(0, 0.015, -0.4);
      rug.receiveShadow = true;
      group.add(rug);
    } else if (type === 'bedroom') {
      // Platform Bed with Duvet
      const bedGroup = new THREE.Group();
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.3, 2.2), woodMaterial);
      bedFrame.position.set(0, 0.15, 0);
      bedGroup.add(bedFrame);

      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 2.0), fabricMaterial);
      mattress.position.set(0, 0.45, 0.05);
      bedGroup.add(mattress);

      const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 0.15), woodMaterial);
      headboard.position.set(0, 0.7, -1.05);
      bedGroup.add(headboard);

      // Pillows
      const pillowMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.85 });
      const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.45), pillowMat);
      pillow1.position.set(-0.5, 0.68, -0.7);
      pillow1.rotation.x = 0.2;
      bedGroup.add(pillow1);
      const pillow2 = pillow1.clone();
      pillow2.position.set(0.5, 0.68, -0.7);
      bedGroup.add(pillow2);

      bedGroup.position.set(0, 0, -0.8);
      group.add(bedGroup);

      // Nightstands
      const stand1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.45), woodMaterial);
      stand1.position.set(-1.4, 0.25, -1.8);
      group.add(stand1);
      const stand2 = stand1.clone();
      stand2.position.set(1.4, 0.25, -1.8);
      group.add(stand2);
    } else if (type === 'kitchen') {
      // Minimalist Island Counter
      const island = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.95, 1.0), marbleMaterial);
      island.position.set(0, 0.475, -0.5);
      island.castShadow = true;
      group.add(island);

      // Barstools
      for (let i = -0.7; i <= 0.7; i += 0.7) {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.65), woodMaterial);
        stool.position.set(i, 0.325, 0.4);
        stool.castShadow = true;
        group.add(stool);
      }
    } else {
      // Studio Loft
      const loftBench = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.4, 0.6), woodMaterial);
      loftBench.position.set(0, 0.2, -1.5);
      group.add(loftBench);

      // Art Canvas on Easel
      const canvasArt = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 2.0, 0.04),
        new THREE.MeshStandardMaterial({ color: '#E8DEC8', roughness: 0.6 })
      );
      canvasArt.position.set(1.2, 1.3, -2.0);
      canvasArt.rotation.y = -0.3;
      group.add(canvasArt);
    }

    // Architectural Wall Art on North Wall
    const artFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.1, 0.04),
      new THREE.MeshStandardMaterial({ color: '#2B2B2B', roughness: 0.3 })
    );
    artFrame.position.set(0, 2.0, -roomDimensions.length / 2 + 0.03);
    group.add(artFrame);

    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.0),
      new THREE.MeshStandardMaterial({ color: '#D9C7B2', roughness: 0.7 })
    );
    artCanvas.position.set(0, 2.0, -roomDimensions.length / 2 + 0.052);
    group.add(artCanvas);

    // Indoor Potted Plant (Trunk + Foliage)
    const plantGroup = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.18, 0.5, 16),
      new THREE.MeshStandardMaterial({ color: '#EFEFEF', roughness: 0.3 })
    );
    pot.position.set(0, 0.25, 0);
    plantGroup.add(pot);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 1.1, 8),
      new THREE.MeshStandardMaterial({ color: '#4A3525', roughness: 0.9 })
    );
    trunk.position.set(0, 0.8, 0);
    plantGroup.add(trunk);
    const leaves = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45),
      new THREE.MeshStandardMaterial({ color: '#2D4A2D', roughness: 0.7 })
    );
    leaves.position.set(0, 1.35, 0);
    leaves.scale.set(1, 1.3, 1);
    plantGroup.add(leaves);

    plantGroup.position.set(-roomDimensions.width / 2 + 0.7, 0, -roomDimensions.length / 2 + 0.7);
    group.add(plantGroup);
  }, [roomDimensions]);

  // Scene Initialization
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#141416');

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    cameraRef.current = camera;
    camera.position.set(3.8, 2.4, 4.2);
    camera.lookAt(cameraTargetRef.current);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 4. Environment Map (PMREMGenerator + RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 5. Lights
    const hemiLight = new THREE.HemisphereLight('#E6F0FF', '#3A2C20', 0.8);
    hemiLightRef.current = hemiLight;
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#FFF8EE', 2.2);
    dirLight.position.set(4, 6, 3);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 25;
    dirLight.shadow.bias = -0.0004;
    dirLightRef.current = dirLight;
    scene.add(dirLight);

    // Accent ceiling spot
    const spotLight = new THREE.SpotLight('#FFEAD4', 0.8, 12, Math.PI / 4, 0.3);
    spotLight.position.set(0, roomDimensions.height - 0.1, 0);
    spotLight.target.position.set(0, 0, 0);
    spotLightRef.current = spotLight;
    scene.add(spotLight);
    scene.add(spotLight.target);

    // 6. Architectural Room Shell (Floor, Ceiling, 4 Walls)
    const { width: rw, length: rl, height: rh } = roomDimensions;

    // Floor
    const floorGeo = new THREE.PlaneGeometry(rw, rl);
    const floorMat = new THREE.MeshStandardMaterial({
      map: createWoodFloorTexture(),
      roughness: 0.35,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Ceiling
    const ceilGeo = new THREE.PlaneGeometry(rw, rl);
    const ceilMat = new THREE.MeshStandardMaterial({ color: '#FAF9F6', roughness: 0.95 });
    const ceil = new THREE.Mesh(ceilGeo, ceilMat);
    ceil.position.y = rh;
    ceil.rotation.x = Math.PI / 2;
    scene.add(ceil);

    // Walls (North, South, East, West)
    const wallNorthGeo = new THREE.PlaneGeometry(rw, rh);
    const wallNorthMat = new THREE.MeshPhysicalMaterial({ color: wallColors.north, roughness: 0.92 });
    const wallNorth = new THREE.Mesh(wallNorthGeo, wallNorthMat);
    wallNorth.position.set(0, rh / 2, -rl / 2);
    wallNorth.receiveShadow = true;
    scene.add(wallNorth);
    wallMeshesRef.current.north = wallNorth;

    const wallSouthGeo = new THREE.PlaneGeometry(rw, rh);
    const wallSouthMat = new THREE.MeshPhysicalMaterial({ color: wallColors.south, roughness: 0.92 });
    const wallSouth = new THREE.Mesh(wallSouthGeo, wallSouthMat);
    wallSouth.position.set(0, rh / 2, rl / 2);
    wallSouth.rotation.y = Math.PI;
    wallSouth.receiveShadow = true;
    scene.add(wallSouth);
    wallMeshesRef.current.south = wallSouth;

    const wallEastGeo = new THREE.PlaneGeometry(rl, rh);
    const wallEastMat = new THREE.MeshPhysicalMaterial({ color: wallColors.east, roughness: 0.92 });
    const wallEast = new THREE.Mesh(wallEastGeo, wallEastMat);
    wallEast.position.set(rw / 2, rh / 2, 0);
    wallEast.rotation.y = -Math.PI / 2;
    wallEast.receiveShadow = true;
    scene.add(wallEast);
    wallMeshesRef.current.east = wallEast;

    const wallWestGeo = new THREE.PlaneGeometry(rl, rh);
    const wallWestMat = new THREE.MeshPhysicalMaterial({ color: wallColors.west, roughness: 0.92 });
    const wallWest = new THREE.Mesh(wallWestGeo, wallWestMat);
    wallWest.position.set(-rw / 2, rh / 2, 0);
    wallWest.rotation.y = Math.PI / 2;
    wallWest.receiveShadow = true;
    scene.add(wallWest);
    wallMeshesRef.current.west = wallWest;

    // 7. Baseboards / Skirting Boards for realism
    const baseboardMat = new THREE.MeshStandardMaterial({ color: '#FAF9F6', roughness: 0.5 });
    const baseNorth = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.12, 0.03), baseboardMat);
    baseNorth.position.set(0, 0.06, -rl / 2 + 0.015);
    scene.add(baseNorth);

    // 8. Furniture Group
    const furnitureGroup = new THREE.Group();
    furnitureGroupRef.current = furnitureGroup;
    scene.add(furnitureGroup);
    buildFurniture(roomPreset);

    // 9. Animation Loop with silky damping
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Smooth camera interpolation based on theta, phi, radius
      const targetX =
        cameraTargetRef.current.x +
        cameraAngleRef.current.radius *
          Math.sin(cameraAngleRef.current.phi) *
          Math.sin(cameraAngleRef.current.theta);
      const targetY =
        cameraTargetRef.current.y + cameraAngleRef.current.radius * Math.cos(cameraAngleRef.current.phi);
      const targetZ =
        cameraTargetRef.current.z +
        cameraAngleRef.current.radius *
          Math.sin(cameraAngleRef.current.phi) *
          Math.cos(cameraAngleRef.current.theta);

      camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.1);
      camera.lookAt(cameraTargetRef.current);

      renderer.render(scene, camera);
    };
    animate();

    // 10. Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [roomDimensions, createWoodFloorTexture]);

  // Keep furniture synced with preset
  useEffect(() => {
    buildFurniture(roomPreset);
  }, [roomPreset, buildFurniture]);

  // Keep materials and lighting synced
  useEffect(() => {
    updateWallMaterials();
  }, [updateWallMaterials]);

  useEffect(() => {
    updateLighting();
  }, [updateLighting]);

  // Pointer event handlers for orbiting & panning
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button === 2) {
      isRightDraggingRef.current = true;
    } else {
      isDraggingRef.current = true;
    }
    prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const deltaX = e.clientX - prevMousePosRef.current.x;
    const deltaY = e.clientY - prevMousePosRef.current.y;
    prevMousePosRef.current = { x: e.clientX, y: e.clientY };

    if (isDraggingRef.current) {
      // Rotate
      cameraAngleRef.current.theta -= deltaX * 0.007;
      cameraAngleRef.current.phi = Math.max(
        0.1,
        Math.min(Math.PI / 2 - 0.05, cameraAngleRef.current.phi + deltaY * 0.007)
      );
    } else if (isRightDraggingRef.current) {
      // Pan
      cameraTargetRef.current.y += deltaY * 0.005;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    isRightDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    cameraAngleRef.current.radius = Math.max(
      2.5,
      Math.min(10.0, cameraAngleRef.current.radius + e.deltaY * 0.005)
    );
  };

  const resetCamera = () => {
    cameraAngleRef.current = { theta: Math.PI / 4, phi: Math.PI / 6, radius: 6.5 };
    cameraTargetRef.current.set(0, 1.2, 0);
  };

  const applyColorToActiveWall = (colorHex: string) => {
    if (activeWall === 'all') {
      setWallColors({
        north: colorHex,
        south: colorHex,
        east: colorHex,
        west: colorHex,
      });
    } else {
      setWallColors((prev) => ({
        ...prev,
        [activeWall]: colorHex,
      }));
    }
  };

  return (
    <div className="relative w-full h-full min-h-[640px] flex flex-col bg-stone-950 overflow-hidden select-none">
      {/* 3D WebGL Canvas Viewport */}
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full flex-1 cursor-grab active:cursor-grabbing relative"
      />

      {/* Top Floating Spec Badge */}
      <div className="absolute top-4 left-6 z-10 flex items-center gap-3 bg-stone-900/80 border border-stone-800/80 px-4 py-2 rounded-xl text-xs text-stone-300 pointer-events-auto">
        <span className="font-semibold text-stone-100 uppercase tracking-wider text-[11px]">3D Studio</span>
        <span className="text-stone-600">·</span>
        <span className="capitalize">{roomPreset} Preset</span>
        <span className="text-stone-600">·</span>
        <span className="capitalize">{lighting} Mode</span>
        <span className="text-stone-600">·</span>
        <span className="text-amber-400 font-medium capitalize">{finish} Finish</span>
      </div>

      {/* Top-Right Control Buttons */}
      <div className="absolute top-4 right-6 z-10 flex items-center gap-2">
        <button
          onClick={resetCamera}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 text-stone-200 text-xs rounded-lg transition-colors cursor-pointer"
          title="Reset Camera Angle"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset View</span>
        </button>
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-2 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 text-stone-200 text-xs rounded-lg transition-colors cursor-pointer"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Ergonomic Collapsible Bottom Dock (Adhering strictly to Three.js UI Directives) */}
      <div
        className={`absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-[95%] max-w-4xl transition-all duration-300 ease-out ${
          isDockCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
        }`}
      >
        {/* Toggle Button */}
        <div className="flex justify-center -mb-px">
          <button
            onClick={() => setIsDockCollapsed(!isDockCollapsed)}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-stone-900/90 border-t border-x border-stone-800 text-stone-400 hover:text-stone-100 text-xs rounded-t-lg shadow-lg cursor-pointer"
          >
            {isDockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        {/* Dock Panel */}
        <div className="bg-stone-900/95 border border-stone-800 rounded-2xl p-4 shadow-2xl backdrop-blur-sm">
          {/* Tabs */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-800">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('paint')}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'paint'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Wall Paint & Finish</span>
              </button>
              <button
                onClick={() => setActiveTab('lighting')}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'lighting'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Lighting Moods</span>
              </button>
              <button
                onClick={() => setActiveTab('room')}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'room'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Room Layouts</span>
              </button>
              <button
                onClick={() => setActiveTab('dimensions')}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'dimensions'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Room Scale</span>
              </button>
            </div>

            <div className="text-[11px] text-stone-500 hidden sm:block">
              Click & Drag to rotate camera · Right-click or 2 fingers to pan
            </div>
          </div>

          {/* Tab 1: Paint & Finish */}
          {activeTab === 'paint' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Wall Selection Buttons */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-stone-400 mr-1">Target Wall:</span>
                  {(['all', 'north', 'south', 'east', 'west'] as WallIdentifier[]).map((wall) => (
                    <button
                      key={wall}
                      onClick={() => setActiveWall(wall)}
                      className={`px-2.5 py-1 text-xs rounded-md uppercase font-mono tracking-wider transition-colors cursor-pointer ${
                        activeWall === wall
                          ? 'bg-stone-100 text-stone-900 font-semibold'
                          : 'bg-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {wall === 'all' ? 'All Walls' : `${wall} Wall`}
                    </button>
                  ))}
                </div>

                {/* Finish Options */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-stone-400 mr-1">Finish Sheen:</span>
                  {(['matte', 'satin', 'glossy'] as FinishType[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFinish(f)}
                      className={`px-2.5 py-1 text-xs capitalize rounded-md transition-colors cursor-pointer ${
                        finish === f
                          ? 'bg-amber-400 text-stone-950 font-semibold shadow-sm'
                          : 'bg-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Swatch Bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
                <span className="text-xs text-stone-400 whitespace-nowrap">Swatches:</span>
                {colors.slice(0, 16).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectColor(c);
                      applyColorToActiveWall(c.hex);
                    }}
                    title={`${c.name} (${c.hex})`}
                    className={`relative w-8 h-8 rounded-lg shrink-0 border transition-all cursor-pointer ${
                      selectedColor.id === c.id
                        ? 'border-white scale-110 shadow-md ring-2 ring-amber-500/50'
                        : 'border-stone-700/80 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Lighting Moods */}
          {activeTab === 'lighting' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setLighting('daylight')}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  lighting === 'daylight'
                    ? 'bg-stone-800 border-amber-400/60 text-stone-100'
                    : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <Sun className="w-5 h-5 text-amber-300" />
                <div>
                  <div className="text-xs font-medium text-stone-200">Natural Daylight</div>
                  <div className="text-[11px] text-stone-500">5500K balanced sun & sky radiance</div>
                </div>
              </button>

              <button
                onClick={() => setLighting('goldenHour')}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  lighting === 'goldenHour'
                    ? 'bg-stone-800 border-amber-400/60 text-stone-100'
                    : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <Sunset className="w-5 h-5 text-orange-400" />
                <div>
                  <div className="text-xs font-medium text-stone-200">Golden Sunset</div>
                  <div className="text-[11px] text-stone-500">3500K warm directional ambient light</div>
                </div>
              </button>

              <button
                onClick={() => setLighting('twilight')}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  lighting === 'twilight'
                    ? 'bg-stone-800 border-amber-400/60 text-stone-100'
                    : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <Moon className="w-5 h-5 text-indigo-400" />
                <div>
                  <div className="text-xs font-medium text-stone-200">Twilight Lounge</div>
                  <div className="text-[11px] text-stone-500">Moody evening ambient with lamp highlights</div>
                </div>
              </button>
            </div>
          )}

          {/* Tab 3: Room Presets */}
          {activeTab === 'room' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'living', label: 'Living Room', desc: 'Sofa, coffee table & rug' },
                { id: 'bedroom', label: 'Master Bedroom', desc: 'King bed & nightstands' },
                { id: 'kitchen', label: 'Modern Kitchen', desc: 'Marble island & barstools' },
                { id: 'studio', label: 'Japandi Studio', desc: 'Minimalist bench & easel' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setRoomPreset(p.id as RoomType)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    roomPreset === p.id
                      ? 'bg-stone-800 border-amber-400/60 text-stone-100'
                      : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <div className="text-xs font-medium text-stone-200">{p.label}</div>
                  <div className="text-[11px] text-stone-500">{p.desc}</div>
                </button>
              ))}
            </div>
          )}

          {/* Tab 4: Room Dimensions */}
          {activeTab === 'dimensions' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <div className="flex justify-between text-xs text-stone-400 mb-1">
                  <span>Room Width</span>
                  <span className="font-mono text-stone-200">{roomDimensions.width.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min="4.0"
                  max="8.0"
                  step="0.2"
                  value={roomDimensions.width}
                  onChange={(e) =>
                    setRoomDimensions((prev) => ({ ...prev, width: parseFloat(e.target.value) }))
                  }
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-stone-400 mb-1">
                  <span>Room Length</span>
                  <span className="font-mono text-stone-200">{roomDimensions.length.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min="4.0"
                  max="8.0"
                  step="0.2"
                  value={roomDimensions.length}
                  onChange={(e) =>
                    setRoomDimensions((prev) => ({ ...prev, length: parseFloat(e.target.value) }))
                  }
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-stone-400 mb-1">
                  <span>Ceiling Height</span>
                  <span className="font-mono text-stone-200">{roomDimensions.height.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min="2.6"
                  max="4.0"
                  step="0.1"
                  value={roomDimensions.height}
                  onChange={(e) =>
                    setRoomDimensions((prev) => ({ ...prev, height: parseFloat(e.target.value) }))
                  }
                  className="w-full accent-amber-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
