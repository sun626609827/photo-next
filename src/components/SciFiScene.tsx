"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, MeshWobbleMaterial, Stars } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

function TorusCore() {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const mesh = meshRef.current;
    if (mesh) {
      mesh.rotation.x = Math.sin(t * 0.15) * 0.25;
      mesh.rotation.y = t * 0.25;
      mesh.rotation.z = Math.cos(t * 0.1) * 0.1;
    }
    if (wireRef.current && mesh) {
      wireRef.current.rotation.copy(mesh.rotation);
    }
    if (ringRef.current) {
      ringRef.current.rotation.x = t * 0.4;
      ringRef.current.rotation.y = t * 0.6;
      ringRef.current.rotation.z = Math.sin(t * 0.3) * 0.4;
    }
  });

  return (
    <group>
      {/* main torus knot */}
      <mesh ref={meshRef}>
        <torusKnotGeometry args={[1.5, 0.38, 256, 40]} />
        <MeshWobbleMaterial
          color="#00f0ff"
          factor={0.2}
          speed={0.4}
          metalness={0.05}
          roughness={0.25}
          transparent
          opacity={0.18}
        />
      </mesh>
      {/* wireframe overlay */}
      <mesh ref={wireRef}>
        <torusKnotGeometry args={[1.5, 0.38, 128, 24]} />
        <meshBasicMaterial color="#00f0ff" wireframe transparent opacity={0.05} />
      </mesh>
      {/* orbiting wire ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[2.2, 0.015, 32, 100]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.25} />
      </mesh>
    </group>
  );
}

function OrbitingShape({
  radius,
  speed,
  color,
  shape,
  size,
  phase,
}: {
  radius: number;
  speed: number;
  color: string;
  shape: "octahedron" | "icosahedron" | "torus" | "sphere";
  size: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() + (phase ?? 0);
    const angle = t * speed;
    ref.current.position.x = Math.cos(angle) * radius;
    ref.current.position.z = Math.sin(angle) * radius;
    ref.current.position.y = Math.sin(angle * 1.6) * (radius * 0.35);
    ref.current.rotation.x += 0.008;
    ref.current.rotation.y += 0.015;
  });

  const geometry = useMemo(() => {
    switch (shape) {
      case "octahedron":
        return <octahedronGeometry args={[size, 0]} />;
      case "icosahedron":
        return <icosahedronGeometry args={[size, 0]} />;
      case "torus":
        return <torusGeometry args={[size, size * 0.35, 12, 24]} />;
      case "sphere":
        return <sphereGeometry args={[size, 16, 16]} />;
    }
  }, [shape, size]);

  return (
    <mesh ref={ref}>
      {geometry}
      <meshStandardMaterial
        color={color}
        metalness={0.15}
        roughness={0.15}
        emissive={color}
        emissiveIntensity={0.8}
        wireframe={shape === "icosahedron"}
        transparent
        opacity={shape === "icosahedron" ? 0.6 : 0.85}
      />
    </mesh>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.4} color="#0a0a2e" />
      <pointLight position={[4, 3, 4]} intensity={2} color="#00f0ff" distance={10} />
      <pointLight position={[-4, -2, -3]} intensity={1.2} color="#ff2d95" distance={8} />
      <pointLight position={[0, -3, 4]} intensity={0.6} color="#a855f7" distance={6} />
    </>
  );
}

export default function SciFiScene() {
  return (
    <Canvas
      camera={{ position: [0, 0.2, 5.5], fov: 50 }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      dpr={[1, 1.5]}
    >
      <SceneLights />

      <Float speed={1} rotationIntensity={0.12} floatIntensity={0.25}>
        <TorusCore />
      </Float>

      <OrbitingShape radius={2.8} speed={0.35} color="#ff2d95" shape="octahedron" size={0.22} phase={0} />
      <OrbitingShape radius={2.5} speed={-0.45} color="#a855f7" shape="icosahedron" size={0.18} phase={1} />
      <OrbitingShape radius={3.0} speed={0.3} color="#00f0ff" shape="torus" size={0.14} phase={2} />
      <OrbitingShape radius={2.6} speed={-0.38} color="#ff2d95" shape="sphere" size={0.1} phase={0.5} />
      <OrbitingShape radius={2.9} speed={0.42} color="#a855f7" shape="octahedron" size={0.16} phase={3} />

      <Stars radius={40} depth={60} count={600} factor={3} saturation={0} fade speed={0.2} />

      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.25} luminanceSmoothing={0.85} intensity={0.9} radius={0.6} />
        <Vignette darkness={0.35} offset={0.15} />
      </EffectComposer>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={true}
        rotateSpeed={0.25}
        autoRotate
        autoRotateSpeed={0.25}
        maxPolarAngle={Math.PI / 1.7}
        minPolarAngle={Math.PI / 2.7}
      />
    </Canvas>
  );
}
