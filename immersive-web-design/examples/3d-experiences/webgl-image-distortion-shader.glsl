// Pattern 23: WebGL Image Distortion & Scroll-Velocity Curve Shaders (GLSL)
// Compatible with Three.js ShaderMaterial, OGL, or Curtains.js.
// Reference patterns verified in oframe/ogl, martinlaxenaire/curtainsjs,
// and YildizDikme/3D-threejs-spiral-gallery/src/shaders.js.

// ==================== VERTEX SHADER ====================
/*
uniform float uTime;
uniform float uVelocity;   // Clamped normalized scroll velocity [-1.0, 1.0]
uniform float uHover;      // Smoothed hover progress [0.0, 1.0]
uniform vec2  uMouse;      // Local plane pointer UV [0.0, 1.0]

varying vec2 vUv;
varying float vWave;

const float PI = 3.14159265359;

void main() {
  vUv = uv;
  vec3 pos = position;

  // Subtle velocity-reactive vertical plane bend along horizontal arch
  float bend = sin(uv.x * PI) * uVelocity * 0.14;
  pos.y += bend;

  // Gentle radial ripple around pointer on hover
  float dist = distance(uv, uMouse);
  float ripple = sin(dist * 14.0 - uTime * 3.5) * exp(-dist * 4.5) * uHover * 0.045;
  pos.z += ripple;

  vWave = bend + ripple;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
*/

// ==================== FRAGMENT SHADER ====================
/*
precision highp float;

uniform sampler2D uTexture;
uniform vec2  uPlaneSize;
uniform vec2  uImageSize;
uniform float uVelocity;
uniform float uHover;

varying vec2 vUv;
varying float vWave;

// Aspect-preserving object-fit: cover UV calculation
vec2 coverUv(vec2 uv, vec2 planeRes, vec2 imgRes) {
  vec2 ratio = vec2(
    min((planeRes.x / planeRes.y) / (imgRes.x / imgRes.y), 1.0),
    min((planeRes.y / planeRes.x) / (imgRes.y / imgRes.x), 1.0)
  );
  return vec2(
    uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    uv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );
}

void main() {
  // Subtle inner zoom settle on hover + aspect-correct sampling
  vec2 centered = (vUv - 0.5) * (1.0 - uHover * 0.045) + 0.5;
  vec2 uv = coverUv(centered, uPlaneSize, uImageSize);

  // Restrained RGB chromatic separation scaled strictly by motion energy
  float shift = clamp(abs(uVelocity) * 0.006 + abs(vWave) * 0.035, 0.0, 0.012);
  float r = texture2D(uTexture, uv + vec2(shift, 0.0)).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, uv - vec2(shift, 0.0)).b;

  // Quiet studio edge softness
  vec2 edge = smoothstep(0.0, 0.02, vUv) * smoothstep(0.0, 0.02, 1.0 - vUv);
  float alpha = edge.x * edge.y;

  gl_FragColor = vec4(r, g, b, alpha);
}
*/
