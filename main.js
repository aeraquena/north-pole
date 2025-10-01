import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Sky } from "three/addons/objects/Sky.js";

const loader = new GLTFLoader();

export async function addGLTFtoScene(scene, filename, dir) {
  if (dir) {
    loader.setPath(dir);
    // loader.setResourcePath(dir);
  }

  try {
    const model = await loader.loadAsync(filename);
    console.log(`Loaded model ${dir ? `${dir}/` : ""}${filename}`, model);
    scene.add(model.scene);

    return model.scene;
  } catch (error) {
    console.error(`Error loading ${dir ? `${dir}/` : ""}${filename}`);
    console.error(error);

    return null;
  }
}

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  1,
  500
);
camera.position.set(0, 0, 100);
camera.lookAt(0, 0, 0);

const controls = new OrbitControls(camera, renderer.domElement);

const scene = new THREE.Scene();

// Sky
let sky = new Sky();
sky.scale.setScalar(450000);
scene.add(sky);

// Star (point light) - doesn't work

const pointLight = new THREE.PointLight(0xffff00, 1, 0, 0);

pointLight.position.set(20, 20, 20);
scene.add(pointLight);
pointLight.add(
  new THREE.Mesh(
    new THREE.SphereGeometry(2, 16, 8),
    new THREE.MeshToonMaterial({ color: 0xf9edca })
  )
);

// Hemisphere light - makes it brighter but not noticeably different

/*const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 2);
hemiLight.color.setHSL(0.6, 1, 0.6);
hemiLight.groundColor.setHSL(0.095, 1, 0.75);
hemiLight.position.set(0, 50, 0);
scene.add(hemiLight);

//const hemiLightHelper = new THREE.HemisphereLightHelper(hemiLight, 10);
//scene.add(hemiLightHelper);*/

// Sphere (Earth)

const radius = 20;
const widthSegments = 20;
const heightSegments = 20;

// ambient light
const light = new THREE.AmbientLight(0x404040);
//scene.add(light);

// directional light
const white = 0xffffff;
const directionalLight = new THREE.DirectionalLight(white, 3);
directionalLight.position.set(100, 0, 100);
directionalLight.target.position.set(5, 5, 0);
scene.add(directionalLight);
scene.add(directionalLight.target);

// sphere
const oceanBlue = 0x0e3f7f;
const sphereGeometry = new THREE.SphereGeometry(
  radius,
  widthSegments,
  heightSegments
);
const sphereMaterial = new THREE.MeshToonMaterial({ color: oceanBlue }); //MeshToonMaterial
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
scene.add(sphere);

// North Pole island
const islandGeometry = new THREE.SphereGeometry(
  radius / 3,
  widthSegments,
  heightSegments
);
const islandMaterial = new THREE.MeshToonMaterial(); //MeshToonMaterial
const island = new THREE.Mesh(islandGeometry, islandMaterial);
island.position.y = radius - 4;
scene.add(island);

// barber pole
const pole = await addGLTFtoScene(scene, "barbers_pole/scene.gltf");
pole.position.y = radius;

// Animate the scene

function animate() {
  sphere.rotation.x += 0.01;
  pole.rotation.y += 0.01;
  pointLight.rotation.y += 0.01;
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
