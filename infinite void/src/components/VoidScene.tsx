import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, PerspectiveCamera, Points, PointMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

const ParticleField = ({ speed = 1, color = "#88ccff" }: { speed?: number; color?: string }) => {
  const count = 5000;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    return pos;
  }, []);

  const pointsRef = useRef<THREE.Points>(null!);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    pointsRef.current.position.z = (time * 5 * speed) % 50; 
    pointsRef.current.rotation.z = time * 0.05 * speed;
    pointsRef.current.position.x = Math.sin(time * 0.5) * 0.5;
    pointsRef.current.position.y = Math.cos(time * 0.5) * 0.5;
  });

  return (
    <Points ref={pointsRef} positions={positions}>
      <PointMaterial
        transparent
        color={color}
        size={0.08}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
};

const SurgeParticles = () => {
  const count = 10000;
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const startTime = useRef<number | null>(null);
  
  const particles = useMemo(() => {
    const temp = [];
    const colors = [new THREE.Color('#ff1e1e'), new THREE.Color('#1e90ff'), new THREE.Color('#ff00ff'), new THREE.Color('#ffffff')];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 40;
      const y = (Math.random() - 0.5) * 40;
      const z = (Math.random() - 0.5) * 200;
      const speed = 0.5 + Math.random() * 2;
      const color = colors[Math.floor(Math.random() * colors.length)];
      temp.push({ x, y, z, speed, color });
    }
    return temp;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (startTime.current === null) startTime.current = time;
    
    const elapsed = time - startTime.current;
    
    // Slow start then exponential acceleration for dramatic effect
    const accel = 0.1 + Math.pow(elapsed, 2.2) * 0.1; 

    particles.forEach((p, i) => {
      p.z += p.speed * 4 * accel;
      if (p.z > 20) p.z = -180;
      
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(1, 1, 10); // Stretch for motion blur look
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, p.color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    
    meshRef.current.rotation.z = time * 0.3;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.02, 0.02, 0.5]} />
      <meshBasicMaterial transparent opacity={0.6} />
    </instancedMesh>
  );
};

const AccretionParticles = () => {
  const count = 5000;
  const meshRef = useRef<THREE.Points>(null!);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const deepBlue = new THREE.Color('#001133');
    const brightBlue = new THREE.Color('#88ccff');
    const white = new THREE.Color('#ffffff');

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3.5 + Math.random() * 4.5; 
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = (Math.random() - 0.5) * 1.5;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      let mixedColor;
      const rand = Math.random();
      if (rand < 0.6) {
        mixedColor = deepBlue.clone().lerp(brightBlue, Math.random());
      } else {
        mixedColor = brightBlue.clone().lerp(white, Math.random());
      }
      col[i * 3] = mixedColor.r;
      col[i * 3 + 1] = mixedColor.g;
      col[i * 3 + 2] = mixedColor.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.z = time * 0.3;
  });

  return (
    <Points ref={meshRef} positions={positions} colors={colors}>
      <PointMaterial
        transparent
        vertexColors
        size={0.08}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
};

const GeometricOverlay = () => {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.x = time * 0.05;
    meshRef.current.rotation.y = time * 0.08;
    meshRef.current.rotation.z = time * 0.03;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh ref={meshRef} scale={[15, 15, 15]}>
        <icosahedronGeometry args={[1, 4]} />
        <meshBasicMaterial 
          color="#ffffff" 
          transparent 
          opacity={0.05} 
          wireframe 
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </Float>
  );
};

const BlackHole = ({ isBrightening = false, isShattering = false }: { isBrightening?: boolean; isShattering?: boolean }) => {
  const haloRef = useRef<THREE.Mesh>(null!);
  const outerHaloRef = useRef<THREE.Mesh>(null!);
  const coreRef = useRef<THREE.Mesh>(null!);
  const cracksRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    // Stable rotation
    haloRef.current.rotation.z = time * 0.6;
    outerHaloRef.current.rotation.z = -time * 0.4;
    
    // Stable scale - consistently big as requested
    const fixedScale = 1.8;
    
    // Vibrate when shattering
    const shake = isShattering ? (Math.random() - 0.5) * 0.2 : 0;
    const crackScale = isShattering ? 1 + Math.sin(time * 50) * 0.05 : 0;

    haloRef.current.scale.set(3.5 * fixedScale, 3.5 * fixedScale, 1);
    outerHaloRef.current.scale.set(5.5 * fixedScale, 5.5 * fixedScale, 1);
    coreRef.current.scale.setScalar(3.2 * fixedScale);

    if (isShattering) {
      coreRef.current.position.x = shake;
      coreRef.current.position.y = shake;
      cracksRef.current.scale.setScalar(fixedScale * 3.3 * crackScale);
      cracksRef.current.visible = true;
    } else {
      coreRef.current.position.x = 0;
      coreRef.current.position.y = 0;
      cracksRef.current.visible = false;
    }
  });

  return (
    <group>
      {/* Central Singularity - EVEN LARGER */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Cracks Overlay */}
      <mesh ref={cracksRef} visible={false}>
        <sphereGeometry args={[1.01, 32, 32]} />
        <meshBasicMaterial 
          color="#ffffff" 
          transparent 
          opacity={0.8} 
          wireframe
        />
      </mesh>

      {/* Main Accretion Ring (White/Blue mix) */}
      <mesh ref={haloRef} rotation={[0, 0, 0]} scale={[3.5, 3.5, 1]}>
        <ringGeometry args={[0.9, 1.4, 64]} />
        <shaderMaterial
          transparent
          side={THREE.DoubleSide}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            void main() {
              float d = distance(vUv, vec2(0.5));
              float alpha = smoothstep(0.4, 0.45, d) * smoothstep(0.55, 0.5, d);
              vec3 color = mix(vec3(0.3, 0.6, 1.0), vec3(1.0, 1.0, 1.0), 0.5);
              gl_FragColor = vec4(color * 3.5, alpha * 0.9);
            }
          `}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* YELLOW OUTER BORDER GLOW - Electric/Sharp */}
      <mesh ref={outerHaloRef} scale={[5.5, 5.5, 1]}>
        <ringGeometry args={[0.96, 1.02, 64]} />
        <shaderMaterial
          transparent
          side={THREE.DoubleSide}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            void main() {
              float d = distance(vUv, vec2(0.5));
              float alpha = smoothstep(0.47, 0.49, d) * smoothstep(0.51, 0.49, d);
              vec3 yellow = vec3(1.0, 0.8, 0.2);
              gl_FragColor = vec4(yellow * 4.0, alpha * 1.0);
            }
          `}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Broad External Blue/White Glow */}
      <mesh scale={[10, 10, 1]}>
        <circleGeometry args={[1, 64]} />
        <shaderMaterial
           transparent
           vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            void main() {
              float d = distance(vUv, vec2(0.5));
              float alpha = exp(-d * 9.0);
              vec3 glow = mix(vec3(0.05, 0.2, 0.5), vec3(1.0, 1.0, 1.0), 0.1);
              gl_FragColor = vec4(glow, alpha * 0.6);
            }
          `}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      
      <AccretionParticles />
      <GeometricOverlay />
    </group>
  );
};

export const VoidScene: React.FC<{ isSurging?: boolean; isBrightening?: boolean; isShattering?: boolean }> = ({ 
  isSurging = false,
  isBrightening = false,
  isShattering = false
}) => {
  return (
    <div className="w-full h-full bg-black fixed inset-0 z-0">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={isSurging ? 110 : 75} />
        <ambientLight intensity={0.2} />
        
        {isSurging ? (
           <>
             <SurgeParticles />
             <pointLight position={[0, 0, 10]} intensity={20} color="#ffffff" />
           </>
        ) : (
          <>
            <Stars radius={100} depth={50} count={12000} factor={4} saturation={1} fade speed={1} />
            <BlackHole isBrightening={isBrightening} isShattering={isShattering} />
            <ParticleField color="#ffffff" speed={0.2} />
          </>
        )}
        
        <fog attach="fog" args={['#000000', 5, 100]} />
      </Canvas>
    </div>
  );
};
