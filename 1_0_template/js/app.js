import * as THREE from 'three';
import Stats from 'addons/libs/stats.module.js';
import { OrbitControls } from 'addons/controls/OrbitControls.js';
import { GLTFLoader } from 'addons/loaders/GLTFLoader.js';
import { DirectionalLightHelper } from 'three'; // Import helper (currently not used)

const mainContainer = document.getElementById('webgl-scene');
const fpsContainer = document.getElementById('fps');

let scene, camera, renderer, stats, controls;

// --- Create scene and lights ---
function createScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xEEEEEE);

    // Ambient light (general illumination without shadows)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    scene.add(ambientLight);

    // Directional light (like sunlight, casts shadows)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);

    // Rotate around Y axis by -30 degrees for desired direction
    const angle = THREE.MathUtils.degToRad(-30);
    const x = -17, y = 10, z = -20;
    const rotatedX = x * Math.cos(angle) + z * Math.sin(angle);
    const rotatedZ = -x * Math.sin(angle) + z * Math.cos(angle);
    directionalLight.position.set(rotatedX, y, rotatedZ);

    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;  // Increase shadow resolution
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;

    scene.add(directionalLight);

    // --- Light helper (visualizes light direction) ---
    // const lightHelper = new DirectionalLightHelper(directionalLight, 2, 0xff0000);
    // scene.add(lightHelper); // Currently commented out to remove red helper visualization
}

// --- Create perspective camera ---
function createCamera() {
    const fov = 60;
    const aspect = mainContainer.clientWidth / mainContainer.clientHeight;
    camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 500);
    camera.position.set(2, 4, -10); // Initial position of camera
}

// --- Create WebGL renderer ---
function createRenderer() {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mainContainer.clientWidth, mainContainer.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Soft shadows
    mainContainer.appendChild(renderer.domElement);
}

// --- FPS stats panel ---
function createStats() {
    stats = new Stats();
    stats.showPanel(0); // 0: FPS
    fpsContainer.appendChild(stats.dom);
}

// --- OrbitControls for camera interaction ---
function createControls() {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // Smooth motion
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = true;
}

// --- Function to create a standard cube with shadows ---
function createCube(width, height, depth, color, x = 0, y = 0, z = 0) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshStandardMaterial({ color: color });
    const cube = new THREE.Mesh(geometry, material);
    cube.position.set(x, y, z);
    cube.castShadow = true;
    scene.add(cube);
    return cube;
}

// --- Initialize the scene ---
function init() {
    createScene();
    createCamera();
    createRenderer();
    createStats();
    createControls();

    // --- Floor (greenish) ---
    const planeGeometry = new THREE.PlaneGeometry(30, 30);
    const planeMaterial = new THREE.MeshStandardMaterial({ color: 0x004e13 });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2; // Rotate to lie flat
    plane.position.y = 0;
    plane.receiveShadow = true;
    scene.add(plane);

    // --- Carpet (circular) ---
    const radius = 3.8;
    const segments = 64;
    const circleGeometry = new THREE.CircleGeometry(radius, segments);
    const circleMaterial = new THREE.MeshStandardMaterial({ color: 0x949a4f });
    const carpet = new THREE.Mesh(circleGeometry, circleMaterial);
    carpet.rotation.x = -Math.PI / 2; // Flatten
    carpet.position.set(0, 0.009, 0.5);
    carpet.receiveShadow = true;
    scene.add(carpet);

    // --- Walls and structural cubes ---
    createCube(8.13, 0.2, 15, 0xF5F5DC, 0, 4, 3.35); // Main wall
    createCube(0.5, 4.1, 0.15, 0x000000, 3.8, 2, -4); // Pillar
    createCube(0.3, 4.1, 0.15, 0x000000, 0, 2, -4);   // Pillar
    createCube(0.5, 4.1, 0.15, 0x000000, -3.8, 2, -4); // Pillar
    createCube(8.11, 0.15, 0.15, 0x000000, 0, 0.07, -4); // Base
    createCube(8.11, 0.3, 0.15, 0x000000, 0, 3.9, -4); // Top trim

    // Bathroom walls
    const cube5 = createCube(5.8, 4.1, 0.08, 0xF5F5DC, 0.03, 2, 7.9);
    cube5.rotation.y = Math.PI / 2;
    createCube(4.15, 4.1, 0.15, 0xF5F5DC, -2, 2, 5); // Side wall
    createCube(8.11, 4.2, 0.15, 0xF5F5DC, 0, 2, 10.8); // Back wall

    // Road
    createCube(30, 0.05, 8, 0x3f3f3f, 0, 0, -9);

    // Additional walls
    const cube2 = createCube(15, 4.2, 0.2, 0xF5F5DC, 4, 2, 3.35);
    cube2.rotation.y = Math.PI / 2;
    const cube4 = createCube(4.5, 2.5, 0.001, 0x000000, 3.9, 2.7, 1);
    cube4.rotation.y = Math.PI / 2;
    const cube3 = createCube(15, 4.2, 0.2, 0xF5F5DC, -4, 2, 3.35);
    cube3.rotation.y = Math.PI / 2;
    createCube(8.11, 0.01, 15, 0x392a06, 0, -0.001, 3.35); // Floor trim

    // --- Flat glass cube (like a window or divider) ---
    const geometry = new THREE.BoxGeometry(8, 4, 0.03);
    const material = new THREE.MeshPhysicalMaterial({
        color: 0xe0eeff,
        transparent: true,
        opacity: 0.4,
        roughness: 0,
        metalness: 0,
        reflectivity: 0.9,
        clearcoat: 1,
        clearcoatRoughness: 0,
        side: THREE.DoubleSide
    });
    const glassCube = new THREE.Mesh(geometry, material);
    glassCube.position.set(0, 2, -4);
    glassCube.castShadow = false;  // Light passes through
    glassCube.receiveShadow = true; // Receives shadows from other objects
    scene.add(glassCube);

glassCube.castShadow = false;  // light passes through
glassCube.receiveShadow = true; // takes shadows from other objects


    // --- Downloading GLB models ---
    const loader = new GLTFLoader();



    // Shelf
    let Shelf;
    loader.load(
        'js/jsm/models/shelf3/foshay_bookcase_rack_glb.glb',
        function(gltf) {
            Shelf = gltf.scene;
            Shelf.position.set(3.5, 0, -2.8);
            Shelf.scale.set(2, 2, 2);
            Shelf.rotation.y = -Math.PI / 2;

            Shelf.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            scene.add(Shelf);
        },
        undefined,
        function(error) {
            console.error('Ошибка загрузки модели:', error);
        }
    );

    // Wall shelf
    loader.load(
        'js/jsm/models/wall shelf/scene.gltf',
        function(gltf) {
            const ws = gltf.scene;
            ws.position.set(4.09, 2, 1);
            ws.scale.set(3, 3, 3);
            ws.rotation.y = -Math.PI / 2;

            ws.traverse((ws) => {
                if (ws.isMesh) {
                    ws.castShadow = true;
                    ws.receiveShadow = true;
                }
            });

            scene.add(ws);
        },
        undefined,
        function(error) {
            console.error('Ошибка загрузки модели:', error);
        }
    );

function loadModel(path, position, scale, rotationY) {
    loader.load(
        path,
        (gltf) => {
            const obj = gltf.scene;
            obj.position.set(...position);
            obj.scale.set(...scale);
            obj.rotation.y = rotationY;
            obj.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            scene.add(obj);
        },
        undefined,
        (error) => console.error('Error loading model:', error)
    );
}

// --- Load all models using the helper ---
// robot ac-43
loadModel('js/jsm/models/SKIPI/source/model.gltf', [3, 0, -1.5], [0.5, 0.5, 0.5], -Math.PI / 0.3);
// pufic - pouf
loadModel('js/jsm/models/pufik/scene.gltf', [2, 0, -3], [1.6, 1.6, 1.6], -Math.PI / 3);
// car
loadModel('js/jsm/models/CAR/scene.gltf', [-6.2, 0, -2], [1.85, 1.85, 1.85], Math.PI); 
// comod - chest of drawers
loadModel('js/jsm/models/comod/scene.gltf', [-3.52, 0, -2], [2.4, 2, 2.5], Math.PI / 2); 
// sofa
loadModel('js/jsm/models/sofa/scene.gltf', [3.1, 0, 1], [0.6, 0.6, 0.6], -Math.PI / 2); 



// // smurfcat: we live, we love, we lie
// loadModel('js/jsm/models/smurfcat/scene.gltf', [3.7, 3, -2.2], [0.2, 0.2, 0.2], -Math.PI / 2.5);



// octopus plush
loadModel('js/jsm/models/octopus/scene.gltf', [-1.5, 0, -3], [0.6, 0.6, 0.6], -Math.PI / 2.5);
// toilet
loadModel('js/jsm/models/toilet/scene.gltf', [-3.7, 0, 6.3], [1, 1, 1], -Math.PI / 2);


// // shower
// loadModel('js/jsm/models/shower/scene.gltf', [-1.45, 0, 8.05], [0.012, 0.0117, 0.011], -Math.PI); 



// bathroom door
loadModel('js/jsm/models/bathroom door/scene.gltf', [-0.15, 1.6, 8.05], [0.8, 0.85, 0.7], Math.PI / 2);
// bathroom lamp
loadModel('js/jsm/models/bthlamp/scene.gltf', [-2, 3, 5.05], [2, 2, 2], 0);

// lamp in living room
loadModel('js/jsm/models/lvlamp/scene.gltf', [3.3, 0, 3.5], [0.017, 0.017, 0.017], -Math.PI / 2);
// kitchen
loadModel('js/jsm/models/kitchen/scene.gltf', [-3.54, 0, 3], [1.8, 1.8, 1.8], 0);
// entrance door
loadModel('js/jsm/models/bathroom door/scene.gltf', [4.4, 1.73, 8.05], [0.8, 0.9, 1.5], -Math.PI / 2);


    // --- Аnimation ---
    renderer.setAnimationLoop(() => {
        stats.begin();
        controls.update();
        renderer.render(scene, camera);
        stats.end();
    });
}

// --- Resize ---
window.addEventListener('resize', () => {
    camera.aspect = mainContainer.clientWidth / mainContainer.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(mainContainer.clientWidth, mainContainer.clientHeight);
});

init();
