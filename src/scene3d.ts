import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DiceRollResult,
  GameState,
  GEM_PALETTES,
  MoveOption,
  Piece,
} from './types';
import {
  BOARD_SIZE,
  BOARD_SURFACE_Y,
  getSquareKey,
  getStepWorldPos,
  STEP_DOKKU,
  STEP_MALAI_START,
  malaiWorldPos,
  crowdLayout,
  SQUARE_WORLD,
  STEP_PAZHA_KAAI,
  STEP_PAZHUTHAL,
  STEP_VEEDU,
} from './board';

interface PawnVisual {
  pieceId: string;
  playerIndex: number;
  root: THREE.Group;
  primaryMesh: THREE.Group;
  joduTwin: THREE.Group;
  joduRing: THREE.Mesh;
  pazhaBadge: THREE.Mesh;
  selectRing: THREE.Mesh;
  gemMat: THREE.MeshPhysicalMaterial;
  currentPos: THREE.Vector3;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  animTime: number;
  animDuration: number;
  animArcHeight: number;
  isValidTarget: boolean;
  scaleTarget: number;
  countBadge: THREE.Sprite | null;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface DiceAnimState {
  active: boolean;
  elapsed: number;
  duration: number;
  result: DiceRollResult | null;
  startPosA: THREE.Vector3;
  endPosA: THREE.Vector3;
  startPosB: THREE.Vector3;
  endPosB: THREE.Vector3;
  targetRotXA: number;
  targetRotXB: number;
  targetRotYA: number;
  targetRotYB: number;
  onComplete: (() => void) | null;
}

const TRAY_CENTER = new THREE.Vector3(8.45, 0.24, 1.35);

export class DhayamScene3D {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public controls: OrbitControls;

  private pawnTemplate: THREE.Group | null = null;
  private dieTemplate: THREE.Group | null = null;
  private pawns = new Map<string, PawnVisual>();
  private pawnGroup = new THREE.Group();
  private destMarker: THREE.Mesh;
  private destMarkerMat: THREE.MeshBasicMaterial;
  private particles: BurstParticle[] = [];
  private particleGroup = new THREE.Group();

  private dieMeshA: THREE.Group | null = null;
  private dieMeshB: THREE.Group | null = null;
  private diceAnim: DiceAnimState = {
    active: false,
    elapsed: 0,
    duration: 0.78,
    result: null,
    startPosA: new THREE.Vector3(),
    endPosA: new THREE.Vector3(),
    startPosB: new THREE.Vector3(),
    endPosB: new THREE.Vector3(),
    targetRotXA: 0,
    targetRotXB: 0,
    targetRotYA: 0,
    targetRotYB: 0,
    onComplete: null,
  };

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = new THREE.Vector2();
  private hoveredPieceId: string | null = null;
  private validMovesByPiece = new Map<string, MoveOption>();
  private currentState: GameState | null = null;
  private timeAccum = 0;
  private isTitleOrbit = true;

  public onPieceClicked: ((pieceId: string) => void) | null = null;
  public onDiceTrayClicked: (() => void) | null = null;
  public onEmptyClicked: (() => void) | null = null;

  private trayHitbox: THREE.Mesh | null = null;
  /** Another player's pawn (or one that is not a target) was tapped: used for the crowded-square close-up. */
  public onOtherPieceClicked: ((pieceId: string) => void) | null = null;

  // Board look: the board picture plus a name ribbon in each player's colour (as in the 2D game)
  private boardMat: THREE.MeshStandardMaterial | null = null;
  private boardTex: THREE.Texture | null = null;
  private boardLookKey = '';
  private imgCache = new Map<string, Promise<HTMLImageElement>>();
  // Dice tray velvet: the current player's mat, fading over on turn change
  private matLayers: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; target: number }> = [];
  private matNow = '';
  private texCache = new Map<string, THREE.Texture>();
  // Gentle dice nudge and tray glow while a human player can roll
  private nudgeOn = false;
  private nudgeOffset = 0;
  private zoomed = false;
  private resizeHandler: () => void;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1f1008);
    this.scene.fog = new THREE.FogExp2(0x1f1008, 0.015);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    this.resetCamera(true);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 8.5;
    this.controls.maxDistance = 26.0;
    this.controls.minPolarAngle = 0.14;
    this.controls.maxPolarAngle = 1.28;
    this.controls.target.set(1.2, 0.35, 0.25);

    this.setupLighting();
    this.buildTableAndBoard();
    this.buildDiceTray();

    this.scene.add(this.pawnGroup);
    this.scene.add(this.particleGroup);

    // Destination square glowing ring
    const destGeo = new THREE.RingGeometry(0.28, 0.42, 32);
    destGeo.rotateX(-Math.PI / 2);
    this.destMarkerMat = new THREE.MeshBasicMaterial({
      color: 0x52e07a,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    this.destMarker = new THREE.Mesh(destGeo, this.destMarkerMat);
    this.destMarker.visible = false;
    this.destMarker.position.y = BOARD_SURFACE_Y + 0.03;
    this.scene.add(this.destMarker);

    this.resizeHandler = () => this.handleResize();
    window.addEventListener('resize', this.resizeHandler);
    this.handleResize();

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos.set(e.clientX, e.clientY);
    });

    canvas.addEventListener('pointermove', (e) => {
      this.updateHover(e.clientX, e.clientY);
    });

    canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist < 8) {
        this.handleClick(e.clientX, e.clientY);
      }
    });
  }

  public async loadModels(): Promise<void> {
    const loader = new GLTFLoader();
    const [pawnGltf, dieGltf, frameGltf] = await Promise.all([
      loader.loadAsync('assets/models/pawn.glb'),
      loader.loadAsync('assets/models/dhayakattai.glb'),
      loader.loadAsync('assets/models/board_frame.glb'),
    ]);

    this.pawnTemplate = pawnGltf.scene;
    this.dieTemplate = dieGltf.scene;

    // Add carved wooden board frame
    const frame = frameGltf.scene;
    frame.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.castShadow = true;
        m.receiveShadow = true;
        if (m.name.includes('BoardPlinth')) {
          m.material = new THREE.MeshStandardMaterial({
            color: 0x3a180a,
            roughness: 0.46,
            metalness: 0.06,
          });
        }
      }
    });
    this.scene.add(frame);

    // Spawn the 2 physical 3D brass dhayakattai dice in the velvet tray
    this.dieMeshA = this.cloneDie();
    this.dieMeshB = this.cloneDie();
    this.dieMeshA.position.set(TRAY_CENTER.x, TRAY_CENTER.y + 0.28, TRAY_CENTER.z - 0.55);
    this.dieMeshA.rotation.set(Math.PI / 2, 0.14, 0);
    this.dieMeshB.position.set(TRAY_CENTER.x, TRAY_CENTER.y + 0.28, TRAY_CENTER.z + 0.55);
    this.dieMeshB.rotation.set(Math.PI, -0.18, 0);
    this.scene.add(this.dieMeshA);
    this.scene.add(this.dieMeshB);
  }

  private cloneDie(): THREE.Group {
    const clone = this.dieTemplate!.clone(true);
    clone.scale.setScalar(1.02);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xfff1d6, 0x3b2010, 1.35);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffe1ad, 2.75);
    key.position.set(7.5, 16.5, 9.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 36;
    const d = 13.5;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xffb866, 0.95);
    rim.position.set(-10, 9, -8);
    this.scene.add(rim);

    // Subtle warm pool light over the velvet dice tray
    const trayLight = new THREE.PointLight(0xffd78a, 14, 10, 2);
    trayLight.position.set(TRAY_CENTER.x, 3.6, TRAY_CENTER.z);
    this.scene.add(trayLight);
  }

  private buildTableAndBoard(): void {
    const texLoader = new THREE.TextureLoader();

    // Rich carved rosewood tabletop
    const tableTex = texLoader.load('assets/textures/table_wood.png');
    tableTex.colorSpace = THREE.SRGBColorSpace;
    tableTex.wrapS = THREE.RepeatWrapping;
    tableTex.wrapT = THREE.RepeatWrapping;
    tableTex.repeat.set(3, 3);
    tableTex.anisotropy = 8;

    const tableGeo = new THREE.PlaneGeometry(46, 46);
    tableGeo.rotateX(-Math.PI / 2);
    const tableMat = new THREE.MeshStandardMaterial({
      map: tableTex,
      roughness: 0.52,
      metalness: 0.05,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.receiveShadow = true;
    tableMesh.position.y = -0.01;
    this.scene.add(tableMesh);

    // Royal Ivory & Gold Board top texture
    const boardTex = texLoader.load('assets/textures/board_top.png');
    boardTex.colorSpace = THREE.SRGBColorSpace;
    boardTex.anisotropy = 8;

    const boardGeo = new THREE.PlaneGeometry(BOARD_SIZE, BOARD_SIZE);
    boardGeo.rotateX(-Math.PI / 2);
    const boardMat = new THREE.MeshStandardMaterial({
      map: boardTex,
      roughness: 0.44,
      metalness: 0.08,
    });
    this.boardMat = boardMat;
    this.boardTex = boardTex;
    const boardMesh = new THREE.Mesh(boardGeo, boardMat);
    boardMesh.position.y = BOARD_SURFACE_Y;
    boardMesh.receiveShadow = true;
    this.scene.add(boardMesh);

    // Raised 3D golden center dome stud in the middle of the Veedu
    const studGeo = new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const studMat = new THREE.MeshStandardMaterial({
      color: 0xe8b948,
      metalness: 0.92,
      roughness: 0.18,
    });
    const stud = new THREE.Mesh(studGeo, studMat);
    stud.position.set(0, BOARD_SURFACE_Y - 0.02, 0);
    stud.castShadow = true;
    this.scene.add(stud);
  }

  private buildDiceTray(): void {
    const trayGroup = new THREE.Group();
    trayGroup.position.set(TRAY_CENTER.x, 0, TRAY_CENTER.z);

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x3b1b0d,
      roughness: 0.38,
      metalness: 0.08,
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      color: 0x102966,
      roughness: 0.92,
      metalness: 0.02,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe3b44c,
      metalness: 0.92,
      roughness: 0.22,
    });

    // Base box
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.22, 3.3), woodMat);
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    trayGroup.add(base);

    // Velvet cushion floor
    const velvet = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.06, 2.85), velvetMat);
    velvet.position.y = 0.23;
    velvet.receiveShadow = true;
    trayGroup.add(velvet);
    this.trayHitbox = velvet;

    // Two velvet mat pictures on top of the cushion, so the current player's mat can fade in
    for (let i = 0; i < 2; i++) {
      const geo = new THREE.PlaneGeometry(2.45, 2.85);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02, transparent: true, opacity: 0, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.262 + i * 0.002;
      mesh.receiveShadow = true;
      mesh.visible = false;
      mesh.raycast = () => {};
      trayGroup.add(mesh);
      this.matLayers.push({ mesh, mat, target: 0 });
    }

    // Raised wood rim rails
    const railH = 0.36;
    const railT = 0.22;
    const rails: Array<[number, number, number, number]> = [
      [0, -1.54, 2.9, railT],
      [0, 1.54, 2.9, railT],
      [-1.34, 0, railT, 2.86],
      [1.34, 0, railT, 2.86],
    ];
    for (const [rx, rz, rw, rd] of rails) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, railH, rd), woodMat);
      rail.position.set(rx, railH * 0.5, rz);
      rail.castShadow = true;
      rail.receiveShadow = true;
      trayGroup.add(rail);
    }

    // 4 Brass corner studs on tray
    for (const sx of [-1.34, 1.34]) {
      for (const sz of [-1.54, 1.54]) {
        const pin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), brassMat);
        pin.position.set(sx, railH + 0.02, sz);
        trayGroup.add(pin);
      }
    }

    this.scene.add(trayGroup);
  }

  public setTitleMode(active: boolean): void {
    this.isTitleOrbit = active;
    if (!active) {
      this.resetCamera(false);
    }
  }

  public resetCamera(instant = false): void {
    this.zoomed = false;
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const isNarrow = aspect < 1.15;
    const targetX = isNarrow ? 0.5 : 1.55;
    const camPos = isNarrow
      ? new THREE.Vector3(0.5, 19.5, 15.2)
      : new THREE.Vector3(2.4, 15.8, 13.0);

    if (instant || !this.controls) {
      this.camera.position.copy(camPos);
      if (this.controls) {
        this.controls.target.set(targetX, 0.35, 0.35);
        this.controls.update();
      }
    } else {
      this.camera.position.copy(camPos);
      this.controls.target.set(targetX, 0.35, 0.35);
      this.controls.update();
    }
  }

  public handleResize(): void {
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  /**
   * Rebuilds all 3D gemstone pawns for a new match.
   */
  public syncNewMatch(state: GameState): void {
    // Clear previous pawns
    for (const pv of this.pawns.values()) {
      this.pawnGroup.remove(pv.root);
    }
    this.pawns.clear();

    if (!this.pawnTemplate) return;

    for (const piece of state.pieces) {
      const player = state.players[piece.playerIndex];
      const pal = GEM_PALETTES[player.gem];

      const gemMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(pal.hex),
        emissive: new THREE.Color(pal.emissive),
        emissiveIntensity: 0.45,
        roughness: pal.roughness,
        metalness: pal.metalness,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });

      const root = new THREE.Group();
      root.userData.pieceId = piece.id;

      const makeSubPawn = (scale: number): THREE.Group => {
        const clone = this.pawnTemplate!.clone(true);
        clone.scale.setScalar(scale);
        clone.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.castShadow = true;
            m.receiveShadow = true;
            m.userData.pieceId = piece.id;
            if (m.name.includes('Gem')) {
              m.material = gemMat;
            }
          }
        });
        return clone;
      };

      const primaryMesh = makeSubPawn(0.76);
      root.add(primaryMesh);

      // Jodu twin (hidden unless piece.isJodu)
      const joduTwin = makeSubPawn(0.68);
      joduTwin.position.set(0.24, 0, 0.04);
      joduTwin.visible = false;
      root.add(joduTwin);

      // Golden Jodu link pedestal ring
      const joduRingGeo = new THREE.TorusGeometry(0.32, 0.038, 12, 28);
      joduRingGeo.rotateX(Math.PI / 2);
      const joduRingMat = new THREE.MeshStandardMaterial({
        color: 0xffd262,
        metalness: 0.92,
        roughness: 0.18,
      });
      const joduRing = new THREE.Mesh(joduRingGeo, joduRingMat);
      joduRing.position.set(0.05, 0.04, 0);
      joduRing.visible = false;
      root.add(joduRing);

      // Pazha kaai ripe golden charm orb
      const pazhaGeo = new THREE.SphereGeometry(0.085, 14, 12);
      const pazhaMat = new THREE.MeshStandardMaterial({
        color: 0xffc830,
        emissive: 0xff9900,
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.4,
      });
      const pazhaBadge = new THREE.Mesh(pazhaGeo, pazhaMat);
      pazhaBadge.position.set(0.22, 0.92, 0);
      pazhaBadge.visible = false;
      root.add(pazhaBadge);

      // Clickable highlight ring
      const ringGeo = new THREE.RingGeometry(0.28, 0.39, 28);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffe074,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
      });
      const selectRing = new THREE.Mesh(ringGeo, ringMat);
      selectRing.position.y = 0.025;
      selectRing.visible = false;
      root.add(selectRing);

      this.pawnGroup.add(root);

      const pos = new THREE.Vector3(0, BOARD_SURFACE_Y, 0);
      this.pawns.set(piece.id, {
        pieceId: piece.id,
        playerIndex: piece.playerIndex,
        root,
        primaryMesh,
        joduTwin,
        joduRing,
        pazhaBadge,
        selectRing,
        gemMat,
        currentPos: pos.clone(),
        startPos: pos.clone(),
        targetPos: pos.clone(),
        animTime: 1,
        animDuration: 0.35,
        animArcHeight: 0.7,
        isValidTarget: false,
        scaleTarget: 1,
        countBadge: null,
      });
    }

    this.syncBoardState(state, [], true);
  }

  /**
   * Synchronizes all pawn positions, Jodu visuals, Pazha kaai badges, and valid move rings.
   */
  public syncBoardState(state: GameState, validMoves: MoveOption[], instant = false): void {
    this.currentState = state;
    this.validMovesByPiece.clear();
    for (const m of validMoves) {
      this.validMovesByPiece.set(m.pieceId, m);
    }

    // Group visible pieces by visual cell key so co-located pawns fan out neatly
    const cellGroups = new Map<string, Piece[]>();
    const veeduCounts = new Map<number, number>();
    const finishCounts = new Map<number, number>();

    for (const pv of this.pawns.values()) if (pv.countBadge) pv.countBadge.visible = false;

    for (const pc of state.pieces) {
      const pv = this.pawns.get(pc.id);
      if (!pv) continue;

      if (pc.merged) {
        pv.root.visible = false;
        pv.isValidTarget = false;
        continue;
      }
      pv.root.visible = true;

      // Update Jodu appearance
      if (pc.isJodu) {
        pv.primaryMesh.scale.setScalar(0.68);
        pv.primaryMesh.position.set(-0.16, 0, -0.03);
        pv.joduTwin.position.set(0.16, 0, 0.03);
        pv.joduTwin.visible = true;
        pv.joduRing.visible = true;
      } else {
        pv.primaryMesh.scale.setScalar(0.76);
        pv.primaryMesh.position.set(0, 0, 0);
        pv.joduTwin.visible = false;
        pv.joduRing.visible = false;
      }

      // Pazha kaai badge (nearing victory)
      pv.pazhaBadge.visible = pc.step >= STEP_PAZHA_KAAI && pc.step < STEP_PAZHUTHAL;

      // Valid move ring
      const target = this.validMovesByPiece.get(pc.id);
      pv.isValidTarget = !!target;
      pv.selectRing.visible = !!target && target.highlight;

      if (pc.step === STEP_VEEDU) {
        const slot = veeduCounts.get(pc.playerIndex) ?? 0;
        veeduCounts.set(pc.playerIndex, slot + 1);
        const side = state.players[pc.playerIndex].side;
        const wp = getStepWorldPos(side, STEP_VEEDU, slot);
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.3, 0.62);
      } else if (pc.step === STEP_PAZHUTHAL) {
        const slot = finishCounts.get(pc.playerIndex) ?? 0;
        finishCounts.set(pc.playerIndex, slot + (pc.isJodu ? 2 : 1));
        const side = state.players[pc.playerIndex].side;
        const wp = getStepWorldPos(side, STEP_PAZHUTHAL, slot);
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.5, 0.62);
      } else {
        const side = state.players[pc.playerIndex].side;
        // Dokku is visually per-player corner even though logically shared
        const visKey = pc.step === STEP_DOKKU ? `DOKKU_VIS_${side}` : getSquareKey(side, pc.step);
        const list = cellGroups.get(visKey) ?? [];
        list.push(pc);
        cellGroups.set(visKey, list);
      }
    }

    // Coins sharing a spot shrink and spread out inside it, the way the 2D game lays them out
    for (const list of cellGroups.values()) {
      const sideOf = (pc: Piece) => state.players[pc.playerIndex].side;
      list.sort((a, b) => sideOf(a) - sideOf(b) || Number(b.isJodu) - Number(a.isJodu));
      const first = list[0];
      if (first.step >= STEP_MALAI_START && first.step <= STEP_DOKKU) {
        // Malai and Dokku: extra coins line up beside the spot, away from the arm (2D homeXY)
        const f = list.length === 1 ? 0.78 : 0.57;
        let units = 0;
        for (const pc of list) {
          const pv = this.pawns.get(pc.id)!;
          const w = pc.isJodu ? 1.45 : 1;
          const wp = malaiWorldPos(sideOf(pc), pc.step, units + (w - 1) / 2);
          units += w;
          this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 0.72, f);
        }
        continue;
      }
      const base = getStepWorldPos(sideOf(first), first.step, 0);
      const coins = list.reduce((n, pc) => n + (pc.isJodu ? 2 : 1), 0);
      // Units drawn on the square: every coin or Jodu, or (over 6 coins) one coin per player with a count, as in 2D
      type Unit = { pcs: Piece[]; jodu: boolean; count: number };
      let units: Unit[];
      if (coins <= 6) {
        units = list.map((pc) => ({ pcs: [pc], jodu: pc.isJodu, count: 0 }));
      } else {
        units = list.filter((pc) => pc.isJodu).map((pc) => ({ pcs: [pc], jodu: true, count: 0 }));
        for (const side of [0, 1, 2, 3]) {
          const singles = list.filter((pc) => !pc.isJodu && sideOf(pc) === side);
          if (singles.length) units.push({ pcs: singles, jodu: false, count: singles.length });
        }
        units.sort((a, b) => sideOf(a.pcs[0]) - sideOf(b.pcs[0]));
      }
      const [pts, f] = crowdLayout(units.length);
      units.forEach((u, i) => {
        const fu = units.length > 1 && u.jodu ? f * 0.8 : f;
        const x = base.x + pts[i][0] * SQUARE_WORLD;
        const z = base.z + pts[i][1] * SQUARE_WORLD;
        u.pcs.forEach((pc, k) => {
          const pv = this.pawns.get(pc.id)!;
          this.setPawnTarget(pv, x, BOARD_SURFACE_Y, z, instant, 0.72, fu);
          if (k > 0) {
            // the rest of a player's coins are shown by the number on the first one
            pv.root.visible = false;
            pv.selectRing.visible = false;
          }
        });
        if (u.count > 0) {
          const head = this.pawns.get(u.pcs[0].id)!;
          head.selectRing.visible = u.pcs.some((pc) => {
            const t = this.validMovesByPiece.get(pc.id);
            return !!t && t.highlight;
          });
          this.showCountBadge(head, u.count);
        }
      });
    }

    this.destMarker.visible = false;
  }

  private badgeTex = new Map<number, THREE.CanvasTexture>();
  /** Small red disc with the number of coins a player has on a crowded square (as in 2D). */
  private showCountBadge(pv: PawnVisual, n: number): void {
    let tex = this.badgeTex.get(n);
    if (!tex) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const x = cv.getContext('2d');
      if (x) {
        x.beginPath();
        x.arc(32, 32, 28, 0, Math.PI * 2);
        x.fillStyle = '#7a140a';
        x.fill();
        x.lineWidth = 4;
        x.strokeStyle = '#ffd778';
        x.stroke();
        x.fillStyle = '#fff';
        x.font = 'bold 36px sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(String(n), 32, 34);
      }
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.badgeTex.set(n, tex);
    }
    if (!pv.countBadge) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
      sp.raycast = () => {};
      sp.renderOrder = 5;
      sp.scale.setScalar(0.4);
      sp.position.set(0.3, 0.32, 0.3);
      pv.root.add(sp);
      pv.countBadge = sp;
    }
    (pv.countBadge.material as THREE.SpriteMaterial).map = tex;
    pv.countBadge.visible = true;
  }

  private setPawnTarget(
    pv: PawnVisual,
    x: number,
    y: number,
    z: number,
    instant: boolean,
    arcHeight: number,
    scale = 1
  ): void {
    pv.scaleTarget = scale;
    if (instant) pv.root.scale.setScalar(scale);
    const next = new THREE.Vector3(x, y, z);
    if (instant) {
      pv.currentPos.copy(next);
      pv.startPos.copy(next);
      pv.targetPos.copy(next);
      pv.animTime = 1;
      pv.root.position.copy(next);
      return;
    }
    if (pv.targetPos.distanceToSquared(next) > 0.002) {
      pv.startPos.copy(pv.currentPos);
      pv.targetPos.copy(next);
      pv.animTime = 0;
      pv.animDuration = 0.34;
      pv.animArcHeight = arcHeight;
    }
  }

  /**
   * Plays a physical 3D brass dhayakattai tumble animation landing on exact pip faces!
   */
  public animateDiceRoll(result: DiceRollResult, onComplete: () => void): void {
    if (this.nudgeOffset && this.dieMeshA && this.dieMeshB) {
      this.dieMeshA.position.y -= this.nudgeOffset;
      this.dieMeshB.position.y -= this.nudgeOffset;
      this.nudgeOffset = 0;
    }
    if (!this.dieMeshA || !this.dieMeshB) {
      onComplete();
      return;
    }

    const faceToRotX = (pips: 0 | 1 | 2 | 3): number => {
      switch (pips) {
        case 0: return 0;
        case 1: return Math.PI / 2;
        case 2: return Math.PI;
        case 3: return -Math.PI / 2;
      }
    };

    const spins = Math.PI * 6;
    this.diceAnim = {
      active: true,
      elapsed: 0,
      duration: 0.72,
      result,
      startPosA: new THREE.Vector3(TRAY_CENTER.x - 0.3, TRAY_CENTER.y + 2.5, TRAY_CENTER.z - 0.75),
      endPosA: new THREE.Vector3(TRAY_CENTER.x + (Math.random() - 0.5) * 0.22, TRAY_CENTER.y + 0.27, TRAY_CENTER.z - 0.52),
      startPosB: new THREE.Vector3(TRAY_CENTER.x + 0.3, TRAY_CENTER.y + 2.7, TRAY_CENTER.z + 0.75),
      endPosB: new THREE.Vector3(TRAY_CENTER.x + (Math.random() - 0.5) * 0.22, TRAY_CENTER.y + 0.27, TRAY_CENTER.z + 0.52),
      targetRotXA: spins + faceToRotX(result.dieA),
      targetRotXB: spins + faceToRotX(result.dieB),
      targetRotYA: (Math.random() - 0.5) * 0.45,
      targetRotYB: (Math.random() - 0.5) * 0.45,
      onComplete,
    };
  }

  public isDiceAnimating(): boolean {
    return this.diceAnim.active;
  }

  /** True while any pawn is still sliding to its new square. */
  public isPawnAnimating(): boolean {
    for (const pv of this.pawns.values()) {
      if (pv.root.visible && pv.animTime < 1) return true;
    }
    return false;
  }

  /**
   * Spawns a golden/ruby celebration particle burst at a board square!
   */
  public spawnBurstAt(side: 0 | 1 | 2 | 3, step: number, colorHex: number, count = 18): void {
    const wp = getStepWorldPos(side, step, 0);
    const geo = new THREE.OctahedronGeometry(0.09, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(wp.x, BOARD_SURFACE_Y + 0.45, wp.z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.4;
      const vel = new THREE.Vector3(Math.cos(ang) * spd, 2.5 + Math.random() * 2.4, Math.sin(ang) * spd);
      this.particleGroup.add(mesh);
      this.particles.push({ mesh, vel, life: 0, maxLife: 0.75 + Math.random() * 0.35 });
    }
  }

  private getPointerNDC(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private updateHover(clientX: number, clientY: number): void {
    if (!this.currentState || this.currentState.screen !== 'playing') {
      this.hoveredPieceId = null;
      this.destMarker.visible = false;
      this.canvas.style.cursor = 'grab';
      return;
    }

    this.getPointerNDC(clientX, clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const hits = this.raycaster.intersectObjects(this.pawnGroup.children, true);
    let foundId: string | null = null;
    for (const h of hits) {
      const pid = h.object.userData?.pieceId as string | undefined;
      if (pid && this.validMovesByPiece.has(pid)) {
        foundId = pid;
        break;
      }
    }

    this.hoveredPieceId = foundId;

    const move = foundId ? this.validMovesByPiece.get(foundId)! : null;
    if (foundId) this.canvas.style.cursor = 'pointer';
    if (move && move.highlight && move.toStep !== null) {
      const player = this.currentState.players[this.currentState.currentPlayerIndex];
      const wp = getStepWorldPos(player.side, move.toStep, 0);
      this.destMarker.position.set(wp.x, BOARD_SURFACE_Y + 0.03, wp.z);
      if (move.willCut) {
        this.destMarkerMat.color.setHex(0xff4c4c);
      } else if (move.isFinish) {
        this.destMarkerMat.color.setHex(0xffd65c);
      } else {
        this.destMarkerMat.color.setHex(0x52e07a);
      }
      this.destMarker.visible = true;
    } else {
      this.destMarker.visible = false;
      if (foundId) return;
      // Check dice tray hover
      if (this.trayHitbox && this.currentState.phase === 'rolling') {
        const trayHits = this.raycaster.intersectObject(this.trayHitbox, false);
        this.canvas.style.cursor = trayHits.length > 0 ? 'pointer' : 'grab';
      } else {
        this.canvas.style.cursor = 'grab';
      }
    }
  }

  private handleClick(clientX: number, clientY: number): void {
    if (!this.currentState || this.currentState.screen !== 'playing') return;

    this.getPointerNDC(clientX, clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 1. Check valid pawns
    const pawnHits = this.raycaster.intersectObjects(this.pawnGroup.children, true);
    let otherPid: string | null = null;
    for (const h of pawnHits) {
      const pid = h.object.userData?.pieceId as string | undefined;
      if (pid && this.validMovesByPiece.has(pid)) {
        this.onPieceClicked?.(pid);
        return;
      }
      if (pid && !otherPid) otherPid = pid;
    }
    if (otherPid && this.onOtherPieceClicked) {
      this.onOtherPieceClicked(otherPid);
      return;
    }

    // 2. Check 3D dice tray click when in rolling phase
    if (this.trayHitbox && this.currentState.phase === 'rolling') {
      const trayHits = this.raycaster.intersectObject(this.trayHitbox, false);
      if (trayHits.length > 0) {
        this.onDiceTrayClicked?.();
        return;
      }
    }

    // 3. Tap on an empty spot: lets the game clear a selection (as in the 2D game)
    this.onEmptyClicked?.();
  }

  public update(dt: number): void {
    this.timeAccum += dt;

    // Gentle scenic camera drift on title screen
    if (this.isTitleOrbit) {
      const angle = this.timeAccum * 0.14;
      const radius = 18.0;
      this.camera.position.set(Math.sin(angle) * radius, 13.8, Math.cos(angle) * radius);
      this.controls.target.set(0.4, 0.35, 0);
    }

    this.controls.update();

    // Update pawn hop animations & valid highlight pulses
    const pulse = 1 + Math.sin(this.timeAccum * 6.0) * 0.1;
    for (const pv of this.pawns.values()) {
      if (pv.animTime < 1) {
        pv.animTime = Math.min(1, pv.animTime + dt / pv.animDuration);
        const t = pv.animTime;
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        pv.currentPos.lerpVectors(pv.startPos, pv.targetPos, ease);
        const arc = Math.sin(t * Math.PI) * pv.animArcHeight;
        pv.root.position.set(pv.currentPos.x, pv.currentPos.y + arc, pv.currentPos.z);
      } else {
        const hoverLift = pv.pieceId === this.hoveredPieceId ? 0.14 : 0;
        pv.root.position.set(pv.currentPos.x, pv.currentPos.y + hoverLift, pv.currentPos.z);
      }

      const sc = pv.root.scale.x;
      if (Math.abs(sc - pv.scaleTarget) > 0.001) {
        pv.root.scale.setScalar(sc + (pv.scaleTarget - sc) * Math.min(1, dt * 10));
      }
      if (pv.selectRing.visible) {
        pv.selectRing.scale.setScalar(pulse);
      }
      if (pv.pazhaBadge.visible) {
        pv.pazhaBadge.position.y = 0.90 + Math.sin(this.timeAccum * 4.0) * 0.06;
      }
    }

    if (this.destMarker.visible) {
      this.destMarker.scale.setScalar(1 + Math.sin(this.timeAccum * 7.5) * 0.12);
    }

    // Fade the dice tray mats
    for (const l of this.matLayers) {
      const o = l.mat.opacity;
      if (o !== l.target) {
        const step = dt / 0.45;
        l.mat.opacity = l.target > o ? Math.min(l.target, o + step) : Math.max(l.target, o - step);
        l.mesh.visible = l.mat.opacity > 0.001;
      }
    }

    // Gentle hop of the dice every few seconds while a human player can roll (2D "dice nudge")
    if (this.dieMeshA && this.dieMeshB && !this.diceAnim.active) {
      let off = 0;
      if (this.nudgeOn) {
        const ph = (this.timeAccum % 3) / 3;
        if (ph > 0.78 && ph < 0.9) off = Math.sin(((ph - 0.78) / 0.12) * Math.PI) * 0.16;
        else if (ph >= 0.9 && ph < 0.97) off = Math.sin(((ph - 0.9) / 0.07) * Math.PI) * 0.06;
      }
      const d = off - this.nudgeOffset;
      if (d !== 0) {
        this.dieMeshA.position.y += d;
        this.dieMeshB.position.y += d;
        this.nudgeOffset = off;
      }
    }

    // Update 3D brass dice roll animation
    if (this.diceAnim.active && this.dieMeshA && this.dieMeshB) {
      this.diceAnim.elapsed += dt;
      const u = Math.min(1, this.diceAnim.elapsed / this.diceAnim.duration);
      const easeOut = 1 - Math.pow(1 - u, 3);
      const bounce = Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * 1.15;

      this.dieMeshA.position.lerpVectors(this.diceAnim.startPosA, this.diceAnim.endPosA, easeOut);
      this.dieMeshA.position.y += bounce;
      this.dieMeshA.rotation.set(
        this.diceAnim.targetRotXA * easeOut,
        this.diceAnim.targetRotYA * easeOut + (1 - easeOut) * 4.2,
        (1 - easeOut) * 2.4
      );

      this.dieMeshB.position.lerpVectors(this.diceAnim.startPosB, this.diceAnim.endPosB, easeOut);
      this.dieMeshB.position.y += bounce * 1.1;
      this.dieMeshB.rotation.set(
        this.diceAnim.targetRotXB * easeOut,
        this.diceAnim.targetRotYB * easeOut - (1 - easeOut) * 3.8,
        -(1 - easeOut) * 2.1
      );

      if (u >= 1) {
        this.diceAnim.active = false;
        const cb = this.diceAnim.onComplete;
        this.diceAnim.onComplete = null;
        cb?.();
      }
    }

    // Update burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particleGroup.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 7.8 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += 5 * dt;
      p.mesh.rotation.y += 4 * dt;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 1 - p.life / p.maxLife;
    }
  }

  /** Dice hop gently while a human player can roll (2D tray glow / dice nudge). */
  public setRollNudge(on: boolean): void {
    this.nudgeOn = on;
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    let pr = this.imgCache.get(src);
    if (!pr) {
      pr = new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => rej(new Error('image ' + src));
        im.src = src;
      });
      this.imgCache.set(src, pr);
    }
    return pr;
  }

  /**
   * Board look, as in the 2D game: the chosen board picture with a name ribbon in each
   * player's colour at the end of their arm, facing them (seat 0 bottom, then clockwise).
   */
  public setBoardLook(boardSrc: string, ribbons: Array<{ seat: number; hex: string; coinSrc: string; text: string }>): void {
    const key = boardSrc + '|' + ribbons.map((r) => `${r.seat}${r.hex}${r.text}`).join(',');
    if (key === this.boardLookKey) return;
    this.boardLookKey = key;
    Promise.all([this.loadImage(boardSrc), ...ribbons.map((r) => this.loadImage(r.coinSrc).catch(() => null))])
      .then(([board, ...coins]) => {
        if (key !== this.boardLookKey || !this.boardMat) return;
        const BW = 1254;
        const S = 2048;
        const cv = document.createElement('canvas');
        cv.width = cv.height = S;
        const x = cv.getContext('2d');
        if (!x) return;
        x.drawImage(board as HTMLImageElement, 0, 0, S, S);
        x.scale(S / BW, S / BW);
        const RIB: Record<number, [number, number, number]> = {
          0: [627, 1227, 0],
          1: [26, 627, -Math.PI / 2],
          2: [627, 26, Math.PI],
          3: [1228, 627, Math.PI / 2],
        };
        x.textAlign = 'left';
        ribbons.forEach((r, i) => {
          const [cx, cy, ang] = RIB[r.seat];
          let fs = 28;
          const font = () => `bold ${fs}px "Segoe UI",Roboto,sans-serif`;
          x.font = font();
          while (x.measureText(r.text).width > 440 && fs > 16) {
            fs--;
            x.font = font();
          }
          const w = x.measureText(r.text).width + 84;
          const h = 46;
          x.save();
          x.translate(cx, cy);
          x.rotate(ang);
          x.beginPath();
          if (x.roundRect) x.roundRect(-w / 2, -h / 2, w, h, 21);
          else x.rect(-w / 2, -h / 2, w, h);
          x.fillStyle = r.hex;
          x.fill();
          x.lineWidth = 3;
          x.strokeStyle = '#ffe196';
          x.stroke();
          const ci = coins[i] as HTMLImageElement | null;
          if (ci && ci.naturalWidth) {
            const ch = 38;
            const cw = (ci.naturalWidth * ch) / ci.naturalHeight;
            x.drawImage(ci, -w / 2 + 12, -ch / 2, cw, ch);
          }
          x.textBaseline = 'middle';
          x.lineJoin = 'round';
          x.lineWidth = 4;
          x.strokeStyle = '#2a1000';
          x.strokeText(r.text, -w / 2 + 56, 1);
          x.fillStyle = '#fff';
          x.fillText(r.text, -w / 2 + 56, 1);
          x.restore();
        });
        // Build the smaller copies (mipmaps) ourselves. Some graphics drivers fill GPU-made
        // mipmaps of a canvas texture with black, which blacked out the far part of the board.
        const levels: HTMLCanvasElement[] = [cv];
        for (let size = S / 2; size >= 1; size /= 2) {
          const prev = levels[levels.length - 1];
          const c = document.createElement('canvas');
          c.width = c.height = size;
          const cx2 = c.getContext('2d');
          if (cx2) {
            cx2.imageSmoothingEnabled = true;
            cx2.imageSmoothingQuality = 'high';
            cx2.drawImage(prev, 0, 0, size, size);
          }
          levels.push(c);
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.mipmaps = levels as unknown as THREE.Texture['mipmaps'];
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        const old = this.boardTex;
        this.boardMat.map = tex;
        this.boardMat.needsUpdate = true;
        this.boardTex = tex;
        if (old && old !== tex) old.dispose();
      })
      .catch(() => {
        // keep the board as it is if a picture could not be loaded
        if (key === this.boardLookKey) this.boardLookKey = '';
      });
  }

  /** The dice tray shows the current player's velvet mat, fading on turn change (as in 2D). */
  public setTrayMat(color: string, src: string): void {
    if (color === this.matNow || this.matLayers.length < 2) return;
    this.matNow = color;
    let tex = this.texCache.get(src);
    if (!tex) {
      tex = new THREE.TextureLoader().load(src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.center.set(0.5, 0.5);
      tex.rotation = Math.PI / 2; // the mat picture is landscape; the tray is deeper than wide
      tex.anisotropy = 4;
      this.texCache.set(src, tex);
    }
    // the layer that is less visible becomes the new one, on top
    const [a, b] = this.matLayers[0].mat.opacity <= this.matLayers[1].mat.opacity ? [this.matLayers[0], this.matLayers[1]] : [this.matLayers[1], this.matLayers[0]];
    a.mat.map = tex;
    a.mat.needsUpdate = true;
    a.mesh.renderOrder = 2;
    b.mesh.renderOrder = 1;
    a.target = 1;
    b.target = 0;
    a.mesh.visible = true;
  }

  /** Zoom button: close view of the current player's corner of the board, or back to the normal view. */
  public toggleZoom(side: 0 | 1 | 2 | 3): boolean {
    if (this.zoomed) {
      this.zoomed = false;
      this.resetCamera(false);
      return false;
    }
    this.zoomed = true;
    const home = getStepWorldPos(side, 2, 0);
    const out = new THREE.Vector3(home.x, 0, home.z).normalize();
    const tx = home.x;
    const tz = home.z;
    this.controls.target.set(tx, 0.35, tz);
    // seen from that player's own side of the table
    this.camera.position.set(tx + out.x * 5.5, 9.2, tz + out.z * 5.5);
    this.controls.update();
    return true;
  }

  public isZoomed(): boolean {
    return this.zoomed;
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
