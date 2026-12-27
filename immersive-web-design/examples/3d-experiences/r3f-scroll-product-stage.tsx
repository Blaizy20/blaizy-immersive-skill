/**
 * Patterns 02 & 13: React Three Fiber Studio Product Stage (Hardened v3.2)
 * Reference patterns inspired by pmndrs/drei, adrianhajdin/iphone, & ladybug-me/portfolio.
 * - Uses frameloop="demand" under prefers-reduced-motion (zero continuous idle GPU usage!).
 * - Handles live reduced-motion session changes & SSR-safe initial mount.
 * - Cleans up webglcontextlost listener cleanly on unmount and clones shared GLTF scenes
 *   so repeated mounts / sibling instances never mutate shared material caches!
 */
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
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
  const { invalidate } = useThree();
  const targetColor = useRef(new THREE.Color(colorHex));

  // Clone scene & materials for exclusive ownership so unmount/color changes never corrupt cached GLTFs
  const ownedScene = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
        }
      }
    });
    return cloned;
  }, [scene]);

  useEffect(() => {
    return () => {
      ownedScene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mats = Array.isArray((child as THREE.Mesh).material)
            ? ((child as THREE.Mesh).material as THREE.Material[])
            : [(child as THREE.Mesh).material as THREE.Material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
    };
  }, [ownedScene]);

  useEffect(() => {
    targetColor.current.set(colorHex);
    if (reducedMotion) {
      ownedScene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh && child.name.includes('PrimaryBody')) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (mat?.color) mat.color.copy(targetColor.current);
        }
      });
      invalidate();
    }
  }, [colorHex, ownedScene, reducedMotion, invalidate]);

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);

    const targetRotY = scrollProgressRef.current * Math.PI * 2;
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 5, dt);
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.06;

    ownedScene.traverse((child) => {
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
      <primitive object={ownedScene} />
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
  const [reducedMotion, setReducedMotion] = useState(false);
  const canvasDomRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const dom = canvasDomRef.current;
    if (!dom) return;
    const onLost = (e: Event) => e.preventDefault();
    dom.addEventListener('webglcontextlost', onLost);
    return () => dom.removeEventListener('webglcontextlost', onLost);
  }, []);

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
        frameloop={reducedMotion ? 'demand' : 'always'}
        dpr={[1, 2]}
        camera={{ position: [0, 0.4, 3.6], fov: 38 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          canvasDomRef.current = gl.domElement;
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
          enableDamping={!reducedMotion}
          dampingFactor={0.07}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.85}
        />
      </Canvas>
    </div>
  );
}
