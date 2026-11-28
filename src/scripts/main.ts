import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';

document.body.style.margin = '0';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.lookAt( 0, 0, 0 );

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop( animate );
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
camera.position.set(0, 185, 375);

const gridSize = 121;   // tiles per side, make sure it big enough
const tileSize = 4;    // width of one square tile
const roadEvery = 15;   // a road every 15 tiles
const roadWidth = 3; 

const tileGeometry = new THREE.PlaneGeometry( tileSize, tileSize );
const roadMaterial = new THREE.MeshBasicMaterial( { color: 0x1a1a1f } );
const blockMaterial = new THREE.MeshBasicMaterial( { color: 0x2f3d3d } );

const offset = ( gridSize - 1 ) * tileSize / 2; // to center the grid at (0, 0, 0)
const half = 1;       // tiles on each side of the road's center line

// This loop runs once for every tiles in the grid. 
// For each tile, we check if it is a road or a block, and create a mesh with the appropriate material.
for ( let row = 0; row < gridSize; row ++ ) {

	for ( let col = 0; col < gridSize; col ++ ) {

        // As the city repeats every 15 tiles, so r (c) will tell where this row (column) sits in that 15-tile block
		const r = row % roadEvery; 
		const c = col % roadEvery;

        //
		const isRoad = r <= half || r >= roadEvery - half || c <= half || c >= roadEvery - half;

		const tile = new THREE.Mesh( tileGeometry, isRoad ? roadMaterial : blockMaterial );

		tile.rotation.x = - Math.PI / 2; 
		tile.position.x = col * tileSize - offset;
		tile.position.z = row * tileSize - offset;
		scene.add( tile );

	}

}

function animate(time: number) {
    controls.update();
    // console.log(camera.position);
    renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
