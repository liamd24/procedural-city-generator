import * as THREE from 'three';

const roadTexture = new THREE.TextureLoader().load('./textures/Road_basecolor.jpg');
roadTexture.colorSpace = THREE.SRGBColorSpace; 
roadTexture.wrapT = THREE.RepeatWrapping;       // let the image repeat along the road

// Main roads have traffic in both directions
// side roads in one only
export interface RoadLine {
    type: 'main' | 'side';
    lanes: 1 | 2 | 4;
    direction: 1 | -1;
}

export interface RoadNetwork {
    northSouth: RoadLine[];
    eastWest: RoadLine[];
}

interface RoadOptions {
    gridSize: number;
    tileSize: number;
    roadEvery: number;
    offset: number;
    network: RoadNetwork;
}

function createLines(roadCount: number): RoadLine[] {
    const lines = Array.from(
    { length: roadCount + 1 },
    (_, index): RoadLine => {
        // Keep entries for city edges for tile lookups
        if (index === 0 || index === roadCount) {
            return { type: 'main', lanes: 4, direction: 1};
        }
        // Randomly choose main roads
        if (Math.random() < 0.3) {
            return {
                type: 'main',
                lanes: Math.random() < 0.5 ? 2 : 4,
                direction: 1
            };
        }
        return {
            type: 'side',
            lanes: 1,
            direction: Math.random() < 0.5 ? 1 : -1
        };
    });

    // Ensure each direction has both road types when there are enough interior streets
    const interiorCount = roadCount - 1;
    if (interiorCount > 0 && lines.slice(1, roadCount).every(line => line.type === 'side')) {
        const index = 1 + Math.floor(Math.random() * interiorCount);
        lines[index] = { type: 'main', lanes: 2, direction: 1 };
    }
    if (interiorCount > 1 && lines.slice(1, roadCount).every(line => line.type === 'main')) {
        const index = 1 + Math.floor(Math.random() * interiorCount);
        lines[index] = { type: 'side', lanes: 1, direction: Math.random() < 0.5 ? 1 : -1 };
    }

    return lines;
}

export function createRoadNetwork(roadCount: number): RoadNetwork {
    return {
        northSouth: createLines(roadCount),
        eastWest:   createLines(roadCount)
    };
}

export function getRoadWidth(line: RoadLine, tileSize: number) {
    return line.lanes * tileSize * 0.75;
}

export function createRoads(city: THREE.Group, options: RoadOptions) {
    const { gridSize, tileSize, roadEvery, offset, network } = options;

    // const roadWidth = 3 * tileSize;               // the road is 3 tiles wide = 12
    const roadLength = gridSize * tileSize;       // as long as the whole city 
    const roadsPerSide = (gridSize - 1) / roadEvery;  // 120 / 15 = 8

    // Repeat the image along the road so it isn't stretched
    // roadTexture.repeat.set(1, roadLength / roadWidth);

    // const geometry = new THREE.PlaneGeometry(roadWidth, roadLength);
    // const material = new THREE.MeshPhongMaterial({ map: roadTexture});
    const geometries = new Map<number, THREE.PlaneGeometry>();
    const materials = new Map<number, THREE.MeshPhongMaterial>();

    function addRoadLine(line: RoadLine, roadPos: number, alongX: boolean) {
        const roadWidth = getRoadWidth(line, tileSize);
        let geometry = geometries.get(line.lanes);
        let material =  materials.get(line.lanes);
        if (!geometry || !material) {
            geometry = new THREE.PlaneGeometry(roadWidth, roadLength);
            const texture = roadTexture.clone();
            texture.repeat.set(1, roadLength / roadWidth);
            material = new THREE.MeshPhongMaterial({ map: texture });
            geometries.set(line.lanes, geometry);
            materials.set(line.lanes, material);
        }

        const road = new THREE.Mesh(geometry, material);
        road.rotation.x = -Math.PI / 2;
        if (alongX) {
            // Road running left to right
            road.rotation.z = Math.PI / 2;
            road.position.set(0, 0.2, roadPos);
        } else {
            // Road running front to back
            road.position.set(roadPos, 0.1, 0);
        }
        city.add(road);
    }

    // Skip the first and last road as the roads on the city's edge are only 2 tiles wide
    for (let k = 1; k < roadsPerSide; k++) {
        // Find the center line of the road
        // k * roadEvery will find which tile the road is on. Ex: k=2, 2*15 = 30 (the road covers tiles 29,30,31 and 30 is its middle)
        // *tileSize will turn tiles into units, each tile is 4 unit wide
        // -offset: the tiles were shifted by offset so the city is centered at 0, so the road must be shifted the same amount
        const roadPos = k * roadEvery * tileSize - offset; 

        // Road running front to back
        addRoadLine(network.northSouth[k], roadPos, false);

        // Road running left to right
        addRoadLine(network.eastWest[k], roadPos, true);
    }
}