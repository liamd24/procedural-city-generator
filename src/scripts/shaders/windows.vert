varying vec2 vUv;
varying vec3 vNormal;

// ignore squiggly lines
// three.js passes these values to the shader

void main() {
    vUv = uv;
    // Keep normals in object space
    // without it windows move to roof in top-down view
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}