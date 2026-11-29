precision highp float;

uniform vec2 uWindowGrid;
uniform vec3 uBuildingColour;
uniform float uSeed;
uniform float uNight;

varying vec2 vUv;
varying vec3 vNormal;

// Repeatable random value from grid and seed
float random(vec2 st) {
    return fract(
        sin(dot(st, vec2(1840.6, 2359.8)) + uSeed)
        * 98765.1
    );
}

void main() {
    vec3 colour = uBuildingColour;

    // Only draw on windows on side surfaces
    if (abs(vNormal.y) < 0.5) {
        // Scale uv coordinates to cover grid
        vec2 gridUV = vUv * uWindowGrid;

        // Get pixels position withing grid
        vec2 cellUV = fract(gridUV);
        vec2 cellID = floor(gridUV);

        // Separate windows
        float margin = 0.15;

        // Mask to determine if pixel is in window
        float insideWindow =
            step(margin, cellUV.x) *        // Keep right pixels
            step(margin, cellUV.y) *        // Keep above pixles
            step(cellUV.x, 1.0 - margin) *  // Keep left pixels
            step(cellUV.y, 1.0 - margin);   // Keep below pixels
        
        // Randomly select which windows light up
        float lit = step(0.4, random(cellID));

        // Randomly choose window colour
        float colourRoll = random(cellID + vec2(23.7, 1.2));
        vec3 windowColour;
        if (colourRoll < 0.25) {
            // Yellow
            windowColour = vec3(1.0, 0.78, 0.28);
        } else if (colourRoll < 0.5) {
            // Cyan
            windowColour = vec3(0.0, 1.0, 1.0);
        } else if (colourRoll < 0.75) {
            // Pink
            windowColour = vec3(1.0, 0.26, 0.64);
        } else {
            // Orange
            windowColour = vec3(1.0, 0.45, 0.35);
        }

        // Use gray for windows during day
        vec3 dayWindowColour = vec3(0.5);
        // Blend day colour to night 
        vec3 shownWindowColour = mix(dayWindowColour, windowColour, uNight);
        // Show most windows by day to mid range by night
        float windowVisibility = mix(1.0, lit, uNight);
        
        // Apply colour to visible windows
        colour = mix(colour, shownWindowColour, insideWindow * windowVisibility);
    }

    gl_FragColor = vec4(colour, 1.0);
}