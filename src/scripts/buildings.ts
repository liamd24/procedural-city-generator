import * as THREE from 'three';
import { PALETTE } from './colours';
import vertexShader from './shaders/windows.vert?raw';
import fragmentShader from './shaders/windows.frag?raw';

// Shared so the day/night value updates windows on every building simultaneously
const nightUniform = { value: 0.0 };

// Set window lighting state
// 0 is day, 1 is night 
export function setWindowNight(value: number) {
    nightUniform.value = value;
}

// Give each building its own window pattern and keep sharing day/night
export function createWindowMaterial(
    colour: number,
    windowGrid = new THREE.Vector2(7, 16)
) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uWindowGrid: { value: windowGrid },
            uBuildingColour: { value: new THREE.Color(colour) },
            uSeed: { value: Math.random() * 1000 },
            uNight: nightUniform,
        },
        vertexShader,
        fragmentShader,
    });
}

// Create materials for the different building types
const roofMaterial = new THREE.MeshPhongMaterial({ color: PALETTE.SPIRE_ROOF });
const rooftopMaterial = new THREE.MeshPhongMaterial({ color: PALETTE.ROOFTOP });

// There are 4 types of building. The bottom of each sits at y = 0
// Tall square tower
function makeTower(size: number) {
    const height = THREE.MathUtils.randFloat(40, 70);
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(size, height, size),
        createWindowMaterial(PALETTE.TOWER)
    );
    body.position.y = height / 2; // a box is centered on its position

    const building = new THREE.Group();
    building.add(body);
    return building;
}

// Low, wide building with a small box on the roof
function makeLowBuilding(size: number) {
    const height = THREE.MathUtils.randFloat(10, 16);
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(size, height, size),
        createWindowMaterial(PALETTE.LOW, new THREE.Vector2(6, 7))
    );
    body.position.y = height / 2; 

    const rooftop = new THREE.Mesh(new THREE.BoxGeometry(size * 0.3, 3, size * 0.3), rooftopMaterial);
    rooftop.position.y = height + 1.5;

    const building = new THREE.Group();
    building.add(body, rooftop);
    return building;
}

// Round tower
function makeRoundTower(size: number) {
    const height = THREE.MathUtils.randFloat(30, 50);
    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(size / 2, size / 2, height),
        createWindowMaterial(PALETTE.ROUND, new THREE.Vector2(16, 16))
    );
    body.position.y = height / 2;

    const building = new THREE.Group();
    building.add(body);
    return building;
}

// Building with a pyramid roof
function makeSpire(size: number) {
    const height = THREE.MathUtils.randFloat(25, 45);
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(size, height, size),
        createWindowMaterial(PALETTE.SPIRE)
    );
    body.position.y = height / 2;

    // A pyramid is a cone with 4 sides
    const roofHeight = size * 0.9;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(size * Math.SQRT1_2, roofHeight, 4), roofMaterial);
    roof.rotation.y = Math.PI / 4; // turn the pyramid so its sides line up with the box
    roof.position.y = height + roofHeight / 2;

    const building = new THREE.Group();
    building.add(body, roof);
    return building;
}

// A function to randomly pick a type of building
function makeRandomBuilding(size: number) {
    const type = THREE.MathUtils.randInt(0, 3);

    if (type === 0) return makeTower(size);
    if (type === 1) return makeLowBuilding(size);
    if (type === 2) return makeRoundTower(size);
    return makeSpire(size);
}

// Put 4 buildings (2x2) in every block
export function createBuildings(
    scene: THREE.Scene,
    gridSize: number, // 121
    tileSize: number, // 4
    roadEvery: number, // 15
    offset: number // 240
) {
    const blocksPerSide = (gridSize - 1) / roadEvery;  // 120 / 15 = 8 blocks per side
    const grassWidth = (roadEvery - 3) * tileSize;     // block width minus the 3-tile road = 48
    const lotSize = grassWidth / 2;                    // split the grass into 2 x 2 lots = 24
    const buildingSize = lotSize * 0.7;                // leave a gap around each building

    for (let blockRow = 0; blockRow < blocksPerSide; blockRow++) {
        for (let blockCol = 0; blockCol < blocksPerSide; blockCol++) {

            // Middle of this block (halfway between two roads)
            // First, find the section's first tile ( On the road at the section's edge)
            // Then, move halfway into the section (middle of the grass) 
            // Then, convert tiles into three.js unit. Each tiles is 4 units wide
            // Finally, shifts everything so the city's center at 0
            const blockX = (blockCol * roadEvery + roadEvery / 2) * tileSize - offset;
            const blockZ = (blockRow * roadEvery + roadEvery / 2) * tileSize - offset;

            // The 4 lots are a quarter of a block away from the middle:
            // left/right (-1 or +1) and front/back (-1 or +1)
            for (const sideX of [-1, 1]) {
                for (const sideZ of [-1, 1]) {

                    const building = makeRandomBuilding(buildingSize);
                    building.position.x = blockX + sideX * lotSize / 2;
                    building.position.z = blockZ + sideZ * lotSize / 2;
                    scene.add(building);

                }
            }
        }
    }
}