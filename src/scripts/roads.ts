import * as THREE from 'three';

const roadTexture = new THREE.TextureLoader().load('./textures/Road_basecolor.jpg');
roadTexture.colorSpace = THREE.SRGBColorSpace; 
roadTexture.wrapT = THREE.RepeatWrapping;       // let the image repeat along the road

interface RoadOptions {
    gridSize: number;
    tileSize: number;
    roadEvery: number;
    offset: number;
}


export function createRoads(city: THREE.Group, options: RoadOptions) {
    const { gridSize, tileSize, roadEvery, offset } = options;

    const roadWidth = 3 * tileSize;               // the road is 3 tiles wide = 12
    const roadLength = gridSize * tileSize;       // as long as the whole city 
    const roadsPerSide = (gridSize - 1) / roadEvery;  // 120 / 15 = 8

    // Repeat the image along the road so it isn't stretched
    roadTexture.repeat.set(1, roadLength / roadWidth);

    const geometry = new THREE.PlaneGeometry(roadWidth, roadLength);
    const material = new THREE.MeshPhongMaterial({ map: roadTexture});

    // Skip the first and last road as the roads on the city's edge are only 2 tiles wide
    for (let k = 1; k < roadsPerSide; k++) {
        // Find the center line of the road
        // k * roadEvery will find which tile the road is on. Ex: k=2, 2*15 = 30 (the road covers tiles 29,30,31 and 30 is its middle)
        // *tileSize will turn tiles into units, each tile is 4 unit wide
        // -offset: the tiles were shifted by offset so the city is centered at 0, so the road must be shifted the same amount
        const roadPos = k * roadEvery * tileSize - offset; 

        // Road running front to back
        const alongZ = new THREE.Mesh(geometry, material);
        alongZ.rotation.x = -Math.PI / 2;       // lay it flat
        alongZ.position.set(roadPos, 0.1, 0);
        city.add(alongZ);

        // Road running left to right
        const alongX = new THREE.Mesh(geometry, material);
        alongX.rotation.x = -Math.PI / 2;
        alongX.rotation.z = Math.PI / 2;
        alongX.position.set(0, 0.2, roadPos); 
        city.add(alongX);
    }
}