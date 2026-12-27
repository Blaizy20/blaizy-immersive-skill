/**
 * Patterns 02 & 13: React Three Fiber Studio Product Stage (Lazy-Loaded + Scroll/Colorway Sync)
 * Reference patterns verified in pmndrs/drei, adrianhajdin/iphone, & ladybug-me/portfolio.
 * - Mutates Three.js refs directly inside useFrame (zero React setState per frame!).
 * - Caps DPR <= 2, disables wheel-zoom hijacking, supports studio Environment + ContactShadows,
 *   smoothly interpolates colorway finishes, and honors prefers-reduced-motion.
 */
import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface ProductMeshProps {
  modelUrl: string;
  colorHex: string;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

function ProductMesh({ modelUrl, colorHex, scrollProgressRef, reducedMotion }: ProductMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(modelUrl);
  const targetColor = useRef(new THREE.Color(colorHex));

  useEffect(() => {
    targetColor.current.set(colorHex);
  }, [colorHex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05); // Clamp tab-switch delta spikes
    if (!groupRef.current) return;

    if (!reducedMotion) {
      const targetRotY = scrollProgressRef.current * Math.PI * 2;
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 5, dt);
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
    }

    // Smooth PBR color transition on primary accent meshes named 'PrimaryBody'
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && child.name.includes('PrimaryBody')) {
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (mat?.color) {
          mat.color.lerp(targetColor.current, 1 - Math.exp(-6 * dt));
        }
      }
    });
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

interface ProductStageProps {
  modelUrl: string;
  posterUrl: string;
  colorHex: string;
  scrollProgressRef: React.MutableRefObject<number>;
  label: string;
}

export function R3FScrollProductStage({
  modelUrl,
  posterUrl,
  colorHex,
  scrollProgressRef,
  label,
}: ProductStageProps) {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div
      className="relative aspect-[4/3] w-full overflow-hidden"
      role="region"
      aria-label={label}
    >
      {/* Instant LCP fallback poster visible before WebGL hydrates */}
      <img
        src={posterUrl}
        alt={label}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-95"
      />

      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.4, 3.6], fov: 38 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
        }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 6, 5]} intensity={1.1} />

        <Suspense fallback={null}>
          <Environment preset="studio" />
          <ProductMesh
            modelUrl={modelUrl}
            colorHex={colorHex}
            scrollProgressRef={scrollProgressRef}
            reducedMotion={reducedMotion}
          />
          <ContactShadows position={[0, -0.85, 0]} opacity={0.45} scale={6} blur={2.4} far={2.5} />
        </Suspense>

        {/* Disable wheel zoom so page scroll is never hijacked */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.85}
        />
      </Canvas>
    </div>
  );
}
