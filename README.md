# Procedural City Generator

| Name | Email |
| - | - |
| Liam DSouza | <liamdsouza@trentu.ca> |
| Duy Nguyen | <duynguyen@trentu.ca> |

## Overview

This project is a procedural city generator. Using Three.js, we create a 3D city that is generated from a few types of buildings and has different types of roads.

The city is laid out on a rectangular grid with a configurable size. World coordinates are calculated from each tile's grid position and an offset that centers the city around the origin. Roads are randomly assigned as two-way main roads or narrow one-way side roads. Buildings are placed in the blocks between streets, with random selections among a few forms and randomized heights.

![City during the day](./src/public/full_city_day_1.png)

The windows on the buildings use custom vertex and fragment shaders. The shader divides a building's UV coordinates into cells and uses a seeded random function to vary which windows are lit. A shared shader uniform lets the scene transition the windows between day and night.

The day and night system maps a normalized time value to an angle around a circular path. The sun's position determines the daulight intensity, which changes the scene's directional and ambient lighting. Sun and moon objects are there to visually represent the cycle. A time slider is there for manual control over the time, as well as a checkbox for automatic time cycling.

Cars move along the generated roads. Three.js Orbit Controls allow the viewer to move around the scene. There is a regeneration button to remake the city.

![City during the night](./src/public/full_city_night_2.png)

## Team Members' works

### Duy Nguyen

### Summary

My part of this project is including creating tile grid, the buildings, the textured roads, and the moving cars.

All four share one coordinate system. A position is counted in tiles, multiplied by the tile size, then shifted by an offset so the city's centre sits at the origin.

### The Grid

The ground is 14,641 square tiles, each a 4 × 4 PlaneGeometry coloured as road or grass. A road runs along every 15th row and column and is 3 tiles wide, which leaves a 12 × 12-tile grass block between roads.

#### Road or Grass

The city repeats every 15 tiles, so the remainder row % roadEvery will give a tile’s place inside its 15-tile section (from 0 to 14). Places 0, 1, and 14 are roads and places from 2 to 13 are grass. The same for column.

The picture shows the 15-tile section :

<ul>
  <li>Road: tiles 0, 1, 14</li>
  <li>Block (grass): tiles 2-13</li>
  <li>Lot: 2x2 lots per block</li>
  <li>Building: 70% of its lot</li>
</ul>

![15-tile section](./src/public/15-tile%20section.png)

One section seen from above: the road wraps a 12-tile grass block, split into four lots with one building each.

``` ts

const r = row % roadEvery;   // place in the section, 0-14
const c = col % roadEvery;   //  same with column
const isRoad = r <= half || r >= roadEvery - half ||
               c <= half || c >= roadEvery - half;   // half = 1 → a 3-tile road

const tile = new THREE.Mesh(tileGeometry, isRoad ? roadMaterial : blockMaterial);
tile.rotation.x = -Math.PI / 2;   // make the plane flat  

// -offset: (121-1) * 4 / 2 = 240 which centers the city as column 0 lands at
// x = -240, column 60 at x = 0, column 120 at 240
tile.position.x = col * tileSize - offset;
tile.position.z = row * tileSize - offset;

```

#### Buildings

Every block holds four buildings in a 2 × 2 layout. Each building's type is picked at random from four, and its height is random within its type's range.

| Type          | Built from                                 | Heights (in units) |
|---------------|--------------------------------------------|--------------------|
| Tower         | `BoxGeometry`                              | 40–70              |
| Low Building  | Box, plus a small box on the roof          | 10–16              |
| Round tower   | `CylinderGeometry`                         | 30–50              |
| Spire         | Box, plus a 4-sided `ConeGeometry` roof    | 25–45              |

##### Hierarchical modelling

Each building is in THREE.Group, and its body and roof are children of that group. A child’s position is relative to its parent, so the roof is placed on its own body once. Which is the same as the scene-graph idea.

As three.js builds every geometry centered on its own origin, so half of each body would sit below the ground. So lifting the body by half its length will put the base at y = 0.

``` ts

const body = new THREE.Mesh(new THREE.BoxGeometry(size, height, size), spireMaterial);
body.position.y = height / 2;   // base on the ground

const roof = new THREE.Mesh(new THREE.ConeGeometry(size * Math.SQRT1_2, roofHeight, 4), roofMaterial);
roof.rotation.y = Math.PI / 4; 
roof.position.y = height + roofHeight / 2;   // sits on top of the body

const building = new THREE.Group();
building.add(body, roof);

```

##### Placing buildings in a block

The middle of block (blockCol, blockRow) is halfway between 2 roads. The same as the grids.

``` ts
const blockX = (blockCol * roadEvery + roadEvery / 2) * tileSize - offset;
const blockZ = (blockRow * roadEvery + roadEvery / 2) * tileSize - offset;
for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
        const building = makeRandomBuilding(buildingSize);
        building.position.x = blockX + sideX * lotSize / 2;
        building.position.z = blockZ + sideZ * lotSize / 2;
        city.add(building);
    }
}
```

For block column 2, this gives (2*15 + 7.5) * 4 - 240 = -90. The grass is (15 tiles - 3 tiles road) * 4 = 48 units wide, so each of the 4 lots is 24 units, and a building takes 70% of its lot to leave a gap like a sidewalk

#### Roads

Each of the 7 inner roads in both directions is one long strip with a two-lane road image repeated along it

A strip covers the whole road: 12 units wide (3 tiles) and 484 long. Its UVs still run 0 to 1, so the image would be stretched 40 times too long. So I set repeat multiplies the v coordinate by 484 / 12 ≈ 40, and RepeatWrapping makes the texture start again after each 1

``` ts
const roadTexture = new THREE.TextureLoader().load(roadImageUrl);
roadTexture.colorSpace = THREE.SRGBColorSpace;  
roadTexture.wrapT = THREE.RepeatWrapping;   // repeat along the road
roadTexture.repeat.set(1, roadLength / roadWidth);

const alongZ = new THREE.Mesh(geometry, material);
alongZ.rotation.x = -Math.PI / 2;         
alongZ.position.set(roadPos, 0.1, 0);

const alongX = new THREE.Mesh(geometry, material);
alongX.rotation.x = -Math.PI / 2;
alongX.rotation.z = Math.PI / 2;     
alongX.position.set(0, 0.2, roadPos);

```

### Liam DSouza

My part of the project includes building the window shaders, the day-night cycle, the sun and the moon, and the control menu.

### Window Shaders

The window fragment shader divides each building surface into a grid. It separates each window from its neighbours and randomly selects both the lit windows and their colours.

![Close up of windows at night](./src/public/close_to_windows.png)

Each building uses a custom ShaderMaterial instead of a normal texture. The material gets the building's base colour, a `uWindowGrid` value that determines the number of windows, a random seed for a unique pattern, and a shared `uNight` uniform.

```ts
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
```

The vertex shader passes the surface UV coordinates and normals to the fragment shader. UV coordinates show where each pixel is on the building surface, and the normals let the shader distinguish side surfaces from top surfaces.  
The fragment shader scales the UB coordinates by `uWindowGrid` to create a grid of cells. It then uses a small margin around each cell to produce the outline and spacing for each window. A seeded random function chooses which windows are lit and randomly assigns each lit window yellow (`#FFC748`), cyan (`#00FFFF`), pink (`#FF429F`), or orange (`#FF7359`) colouring. During the day, the visible windows are gray. As `uNight` approaches `1`, gray windows change to being coloured but only the selected ones remain visible.

```glsl
float insideWindow =
    step(margin, cellUV.x) *      
    step(margin, cellUV.y) *      
    step(cellUV.x, 1.0 - margin) *
    step(cellUV.y, 1.0 - margin); 

float lit = step(0.4, random(cellID));
vec3 shownWindowColour = mix(dayWindowColour, windowColour, uNight);
float windowVisibility = mix(1.0, lit, uNight);

colour = mix(colour, shownWindowColour, insideWindow * windowVisibility);
```

### Day and Night

The system converts a value from `0` to `1` into an angle around a circular orbit. It uses that angle to calculate the sun's position and a smooth daylight intensity.

```ts
const angle = time * Math.PI * 2 - Math.PI / 2;
const sunHeight = Math.sin(angle);

const daylight = THREE.MathUtils.smoothstep(
    sunHeight,
    -0.15,
    0.2
);

const sunPosX = Math.cos(angle) * orbitRadius;
const sunPosY = sunHeight * orbitRadius;

sun.position.set(sunPosX, sunPosY, orbitZ);
sunObject.position.set(sunPosX, sunPosY, orbitZ);
moonObject.position.set(-sunPosX, -sunPosY, orbitZ);
```

The daylight value controls the sky colour and the scene lighting.

```ts
ambient.intensity = 0.15 + daylight * 1.2;
sun.intensity = daylight * 2.5;

scene.background = new THREE.Color(PALETTE.NIGHT)
    .lerp(
        new THREE.Color(PALETTE.DAY),
        daylight
    );
```

### Roads

I updated the road network so that it is randomly generated in both directions. Each interior road has a 30% chance of being a main road, with two or four lanes carrying traffic both ways. Otherwise, it is a one-way side road with traffic direction chosen at random. When there are enough interior roads, the generator ensures that each direction includes both road types. Regenerating the city creates a new road layout.

### Controls

I added a slider to manually control the time, a checkbox to put the automatic cycles back, an input for the size of the city, and a button to actually regenerate the city.

![Menu controls](./src/public/menu_controls.png)
