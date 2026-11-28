import * as THREE from 'three';

const WIDTH = 960;
const HEIGHT = 800;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
    75, WIDTH / HEIGHT, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(WIDTH, HEIGHT);
renderer.setAnimationLoop(draw);
document.body.appendChild(renderer.domElement);

const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00fff0 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

camera.position.z = 5;

function draw(time: number) {
    cube.rotation.x = time / 2000;
    cube.rotation.y = time / 1000;
    
    renderer.render(scene, camera);
}