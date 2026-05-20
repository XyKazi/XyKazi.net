"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import * as THREE from "three";

function FloatingOrb({ position, scale, speed, distort, color }: {
  position: [number, number, number];
  scale: number;
  speed: number;
  distort: number;
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const time = useRef(0);

  useFrame((_, delta) => {
    time.current += delta;
    if (meshRef.current) {
      meshRef.current.rotation.x = time.current * speed * 0.3;
      meshRef.current.rotation.y = time.current * speed * 0.2;
    }
  });

  return (
    <Float speed={speed} rotationIntensity={0.8} floatIntensity={2}>
      <Sphere ref={meshRef} args={[1, 64, 64]} position={position} scale={scale}>
        <MeshDistortMaterial
          color={color}
          roughness={0.2}
          metalness={0.9}
          distort={distort}
          speed={3}
          transparent
          opacity={0.85}
        />
      </Sphere>
    </Float>
  );
}

function ParticleField() {
  const points = useRef<THREE.Points>(null);
  const elapsed = useRef(0);

  const particlesPosition = useMemo(() => {
    const positions = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return positions;
  }, []);

  useFrame((_, delta) => {
    elapsed.current += delta;
    if (points.current) {
      points.current.rotation.y = elapsed.current * 0.02;
      points.current.rotation.x = elapsed.current * 0.01;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particlesPosition, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color="#4fd1c5"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={1} color="#22d3ee" />
      <pointLight position={[10, -10, 5]} intensity={0.8} color="#fbbf24" />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#ffffff" />
      
      <FloatingOrb position={[-4, 0.5, 0]} scale={1.8} speed={1.2} distort={0.4} color="#22d3ee" />
      <FloatingOrb position={[4, -0.5, -1]} scale={1.4} speed={1.5} distort={0.35} color="#06b6d4" />
      <FloatingOrb position={[0, 2.5, -2]} scale={0.9} speed={1.8} distort={0.5} color="#fbbf24" />
      <FloatingOrb position={[-2, -2, -1]} scale={0.7} speed={2} distort={0.3} color="#a78bfa" />
      
      <ParticleField />
    </>
  );
}

export function HeroScene() {
  return (
    <div className="relative h-full min-h-[calc(100vh-3.5rem)] w-full">
      <Canvas
        className="h-full w-full"
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
        style={{ background: "transparent", width: "100%", height: "100%" }}
      >
        <Scene />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
    </div>
  );
}
