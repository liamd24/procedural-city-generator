import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { createDayNight } from './dayNight';
import { newCity, setWindowNight } from './buildings';
import { updateCars, setCarNight } from './cars';

// Add time controls in a menu
const timeSlider = document.body.querySelector<HTMLInputElement>('#time-slider');
const autoCycleTime = document.body.querySelector<HTMLInputElement>('#auto-cycle');
const remakeBtn = document.body.querySelector<HTMLInputElement>('#remake');
const blocksInput = document.body.querySelector<HTMLInputElement>('#blocks-per-side');

if (!timeSlider || !autoCycleTime || !remakeBtn || !blocksInput) {
    throw new Error("No controls");
}

let automaticTime = true;
let manualTime = 0.5;

timeSlider.addEventListener('input', () => {
    manualTime = Number(timeSlider.value);
    automaticTime = false;
    autoCycleTime.checked = false;
});

autoCycleTime.addEventListener('change', () => {
    automaticTime = autoCycleTime.checked;
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 3000);
camera.lookAt( 0, 0, 0 );

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
camera.position.set(0, 185, 375);

const updateDayNight = createDayNight(scene);
const dayNightCycle = 5; // 120 seconds for a complete day/night cycle

const tileSize = 4;    // width of one square tile
const roadEvery = 15;   // a road every 15 tiles

function getCityOptions() {
    const blocksPerSide = Number(blocksInput!.value);
    const gridSize = blocksPerSide * roadEvery + 1;   // tiles per side, make sure it big enough. indexing assumes grid ends on road interval
    const offset = (gridSize - 1) * tileSize / 2; // to center the grid at (0, 0, 0)
    const options = {
        gridSize,
        tileSize,
        roadEvery,
        offset
    };
    return options;
}

let city = newCity(scene, getCityOptions());

remakeBtn.addEventListener('click', () => {
    city = newCity(scene, getCityOptions(), city);
});

let lastTime = 0;

function animate(time: number) {
    const nextTime = Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;
    controls.update();
    /* console.log(camera.position); */
    // Convert time into 0 <= time <= 1
    const timeOfDay = automaticTime
        ? (time / 1000 / dayNightCycle) % 1
        : manualTime; // or use manual time
    const daylight = updateDayNight(timeOfDay);
    setWindowNight(1.0 - daylight);
    setCarNight(1.0 - daylight);

    updateCars(nextTime, getCityOptions()["offset"]);

    renderer.render(scene, camera);
}
