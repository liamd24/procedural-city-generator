import * as THREE from 'three';
import { PALETTE } from './colours';
import { RoadNetwork } from './roads';

interface Car {
    mesh: THREE.Group;
    axis: 'x' | 'z';
    direction: 1 | -1;
    speed: number;
}

const cars: Car[] = [];

// Car body colors (choose randomly) 
const carColors = [PALETTE.YELLOW, PALETTE.AQUA, PALETTE.BLUE, PALETTE.GREEN, PALETTE.HOT_PINK];
const bodyMaterials = carColors.map(color => new THREE.MeshPhongMaterial({ color: color }));
const cabinMaterial = new THREE.MeshPhongMaterial({color: PALETTE.ONYX});

// Lights
// 0 = off (day), higher = brighter (night)
const headlightMaterial = new THREE.MeshPhongMaterial({ color: 0xfff6d0, emissive: 0xfff2b0, emissiveIntensity: 0 });
const taillightMaterial = new THREE.MeshPhongMaterial({ color: 0x661111, emissive: 0xff2020, emissiveIntensity: 0 });

const bodyGeometry = new THREE.BoxGeometry(4, 1.2, 2);
const cabinGeometry = new THREE.BoxGeometry(2.2, 1, 1.8);
const lightGeometry = new THREE.BoxGeometry(0.2, 0.4, 0.5);

// Turn the car's light on at night
// 0 is day, 1 is night
export function setCarNight(value: number) {
    headlightMaterial.emissiveIntensity = value * 2;
    taillightMaterial.emissiveIntensity = value * 1.5;
}

// Make car function
function makeCar() {
    //Choose random colors
    const bodyMaterial = bodyMaterials[THREE.MathUtils.randInt(0, bodyMaterials.length - 1)];

    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.6 + 0.3;      // half the body height, plus a little gap for the wheels

    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(-0.3, 1.5 + 0.5, 0);  // on top of the body, a bit towards the back

    const car = new THREE.Group();
    car.add(body, cabin);

    // Two headlights at the front (+x), two taillights at the back (-x)
    for (const side of [-0.6, 0.6]) {
        const headlight = new THREE.Mesh(lightGeometry, headlightMaterial);
        headlight.position.set(2.05, 1, side);
        const taillight = new THREE.Mesh(lightGeometry, taillightMaterial);
        taillight.position.set(-2.05, 1, side);
        car.add(headlight, taillight);
    }

    return car;
}

interface CarOptions {
    gridSize: number;
    tileSize: number;
    roadEvery: number;
    offset: number;
    network: RoadNetwork;
    carsPerLane?: number;
}

// Put cars on every road (except the two half-width roads at the city's edge)
export function createCars(city: THREE.Group, options: CarOptions) {
    const { gridSize, tileSize, roadEvery, offset, network, carsPerLane = 5 } = options;

    cars.length = 0; // forget the cars from the old city

    const roadsPerSide = (gridSize - 1) / roadEvery;   // 120 / 15 = 8 roads per side
    // const lane = tileSize * 0.6; // how far each lane is from the road's centre line
    const laneWidth = tileSize * 0.75;

    for (let k = 1; k < roadsPerSide; k++) {
        // Road centre line: the same maths as the tiles, on every 15th tile
        const roadPos = k * roadEvery * tileSize - offset;

        // Each road has 2 lanes going opposite ways, and roads run along both x and z
        for (const axis of ['x', 'z'] as const) {
            // Match each trafic axis to the road lines running along it
            const line = axis === 'x' ? network.eastWest[k] : network.northSouth[k];
            // Main roads carry traffic both ways
            // side roads follow one way directions
            const directions = line.type === 'main' ? [1, -1] as const : [line.direction];
            const lanesPerDirection = line.type === 'main' ? line.lanes / 2 : 1;

            for (const direction of directions) {
                for (let laneIndex = 0; laneIndex < lanesPerDirection; laneIndex++) {
                    for (let i = 0; i < carsPerLane; i++) {
                        const mesh = makeCar();
                        const start = THREE.MathUtils.randFloat(-offset, offset);
                        // Separate main roads by direction, keep one way traffic centered
                        const laneOffset = line.type === 'main' ? (laneIndex + 0.5) * laneWidth : 0;

                        if (axis === 'x') {
                            // Drives along x. Keep to the right: +z when going +x.
                            mesh.position.set(start, 0, roadPos + direction * laneOffset);
                            mesh.rotation.y = direction === 1 ? 0 : Math.PI;
                        } else {
                            // Drives along z. Keep to the right: -x when going +z.
                            mesh.position.set(roadPos - direction * laneOffset, 0, start);
                            mesh.rotation.y = direction === 1 ? -Math.PI / 2 : Math.PI / 2;
                        }

                        city.add(mesh);
                        cars.push({ mesh, axis, direction, speed: THREE.MathUtils.randFloat(15, 30) });
                    }
                }
            }
        }
    }
}

// Move every car
// nextTime = seconds since the last frame
export function updateCars(nextTime: number, offset: number) {
    for (const car of cars) {
        const position = car.mesh.position;
        position[car.axis] += car.direction * car.speed * nextTime;

        // When a car drives off one end of the city, it comes back in at the other end
        if (position[car.axis] > offset) position[car.axis] = -offset;
        if (position[car.axis] < -offset) position[car.axis] = offset;
    }
}
