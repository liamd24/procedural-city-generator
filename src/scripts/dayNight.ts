import * as THREE from 'three';
import { PALETTE } from './colours';

export function createDayNight(scene: THREE.Scene) {
    // Create ambient light
    const ambient = new THREE.HemisphereLight(
        PALETTE.WHITE,
        PALETTE.RED,
        1
    )
    scene.add(ambient);

    // Radius values for sun and moon
    const orbitRadius = 800;
    const orbitZ = -500;

    // Create sunlight
    const sun = new THREE.DirectionalLight(PALETTE.WHITE, 2);
    sun.position.set(100, 200, 100);
    scene.add(sun);

    // Create objects for sun and moon
    const sunObject = new THREE.Mesh(
        new THREE.SphereGeometry(100),
        new THREE.MeshBasicMaterial({ color: PALETTE.YELLOW })
    );
    const moonObject= new THREE.Mesh(
        new THREE.SphereGeometry(50),
        new THREE.MeshBasicMaterial({ color: PALETTE.WHITE  })
    );
    scene.add(sunObject, moonObject);

    return function updateDayNight(time: number) {
        // Time ranges from 0 to 1
        // 0    = midnight
        // 0.25 = sunrise
        // 0.5  = midday
        // 0.75 = sunset
        const angle = time * Math.PI * 2 - Math.PI / 2;

        const sunHeight = Math.sin(angle);
        
        // Calculate daylight intensity
        const daylight = THREE.MathUtils.smoothstep(sunHeight, -0.15, 0.2);

        // Move the sun
        const sunPosX = Math.cos(angle) * orbitRadius;
        const sunPosY = sunHeight * orbitRadius;

        sun.position.set(sunPosX, sunPosY, orbitZ);
        
        sunObject.position.set(sunPosX, sunPosY, orbitZ);
        moonObject.position.set(-sunPosX, -sunPosY, orbitZ);
        sunObject.visible = sunHeight > 0;
        moonObject.visible= sunHeight <= 0;

        ambient.intensity = 0.15 + daylight * 1.2;
        sun.intensity = daylight * 2.5;
        
        // Change sky colour
        scene.background = new THREE.Color(PALETTE.NIGHT)
            .lerp(
                new THREE.Color(PALETTE.DAY),
                daylight
            );

        return daylight;
    };
}