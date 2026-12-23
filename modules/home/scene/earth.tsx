"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import {
  BODY,
  WAYPOINTS,
  consoleEarthAt,
  damp,
  flight,
  sampleCamera,
  smoothstep,
  type Vec3,
} from "../flight";
import { CONSOLE_ANCHOR, STATIONS } from "../stations";
import { bindUniforms } from "./bind-uniforms";
import { useCull } from "./cull";
import { airFragment, airVertex, cloudFragment, globeVertex, surfaceFragment } from "./earth-shaders";
import { useEarthMaps } from "./use-earth-maps";
import { usePlanetDrag } from "./use-planet-drag";

const EARTH_ORIGIN = BODY.backend.pos;
const EARTH_RADIUS = BODY.backend.radius;
const DOCK = STATIONS[0].anchor;

function onGlobe(lat: number, lon: number) {
  const a = THREE.MathUtils.degToRad(lat);
  const o = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(Math.cos(a) * Math.cos(o), Math.sin(a), -Math.cos(a) * Math.sin(o));
}

/** The turn that puts a point of the globe under the camera, north up, then rolls it. */
function facing(camera: Vec3, center: Vec3, lat: number, lon: number, roll: number) {
  const basis = (toward: THREE.Vector3) => {
    const x = new THREE.Vector3(0, 1, 0).cross(toward).normalize();
    return new THREE.Matrix4().makeBasis(x, toward.clone().cross(x), toward);
  };
  const view = new THREE.Vector3(...camera).sub(new THREE.Vector3(...center)).normalize();
  const turn = basis(view).multiply(basis(onGlobe(lat, lon)).transpose());
  return new THREE.Quaternion()
    .setFromAxisAngle(view, roll)
    .multiply(new THREE.Quaternion().setFromRotationMatrix(turn));
}

const AT_HERO = facing(WAYPOINTS[0].pos, EARTH_ORIGIN, 2, 14, 0);
const AT_DOCK = facing(WAYPOINTS[1].pos, EARTH_ORIGIN, 26, 52, 0.12);
const AT_CONSOLE = facing(
  sampleCamera(CONSOLE_ANCHOR, [0, 0, 0]),
  consoleEarthAt(CONSOLE_ANCHOR, [0, 0, 0]),
  12,
  14,
  0,
);
const PRAGUE = onGlobe(50.08, 14.43).multiplyScalar(EARTH_RADIUS);
/** Between these two Earth is out of sight, so it can change places. */
const AWAY = 0.6;
const SUN_ON_GLOBE = onGlobe(57, 140);

const CLOUD_DECKS = [
  { lift: 0.0095, cut: 0.06, gain: 0.85 },
  { lift: 0.0125, cut: 0.28, gain: 0.6 },
  { lift: 0.0155, cut: 0.5, gain: 0.5 },
];

const TILT_AXIS = new THREE.Vector3();
const TILT = new THREE.Quaternion();

export function Earth({ small, fine }: { small: boolean; fine: boolean }) {
  const root = useRef<THREE.Group>(null);
  const planet = useRef<THREE.Group>(null);
  const opacity = useRef(1);
  const reveal = useRef(0);
  const clock = useRef(0);
  const place = useRef<Vec3>([...EARTH_ORIGIN]);
  const prague = useRef(new THREE.Vector3());
  const cull = useCull();
  const { maps, loaded } = useEarthMaps(small);
  const drag = usePlanetDrag(DOCK * 1.5);

  const uniforms = useMemo(() => {
    const shared = {
      uCenter: { value: new THREE.Vector3(...EARTH_ORIGIN) },
      uRadius: { value: EARTH_RADIUS },
      uSunDir: { value: SUN_ON_GLOBE.clone() },
      uOpacity: { value: 1 },
      uLoaded: { value: 0 },
      uDrift: { value: 0 },
      uDay: { value: maps.day },
      uNight: { value: maps.night },
      uCloud: { value: maps.cloud },
      uTopo: { value: maps.topo },
      uWater: { value: maps.water },
    };
    return {
      shared,
      surface: { ...shared, uLift: { value: 0 }, uRelief: { value: 0.011 } },
      clouds: CLOUD_DECKS.map(({ lift, cut, gain }) => ({
        ...shared,
        uLift: { value: lift },
        uRelief: { value: 0 },
        uCut: { value: cut },
        uGain: { value: gain },
      })),
    };
  }, [maps]);

  useFrame(({ camera, size }, delta) => {
    const p = flight.eased;
    const { shared } = uniforms;

    const atConsole = p > AWAY;
    if (atConsole) consoleEarthAt(p, place.current);
    else place.current = [...EARTH_ORIGIN];
    shared.uCenter.value.set(...place.current);
    root.current?.position.copy(shared.uCenter.value);

    const target = atConsole ? smoothstep(0.85, 0.89, p) : 1 - smoothstep(0.16, 0.26, p);
    opacity.current = damp(opacity.current, target, 6, delta);
    cull(root.current, opacity.current);
    shared.uOpacity.value = opacity.current;

    if (loaded.current) reveal.current = damp(reveal.current, 1, 3, delta);
    shared.uLoaded.value = reveal.current;

    if (!flight.reducedMotion) clock.current += Math.min(delta, 0.1);
    shared.uDrift.value = 0.045 - clock.current * 0.00022;

    const { turn, tilt } = drag(Math.min(delta, 0.1));
    if (!planet.current) return;
    if (atConsole) {
      planet.current.quaternion.copy(AT_CONSOLE);
      shared.uSunDir.value.copy(SUN_ON_GLOBE).applyQuaternion(AT_CONSOLE);
      const at = prague.current
        .copy(PRAGUE)
        .applyQuaternion(AT_CONSOLE)
        .add(shared.uCenter.value)
        .project(camera);
      flight.prague = {
        x: ((at.x + 1) / 2) * size.width,
        y: ((1 - at.y) / 2) * size.height,
      };
      return;
    }
    flight.prague = null;
    const turned = planet.current.quaternion.slerpQuaternions(
      AT_HERO,
      AT_DOCK,
      smoothstep(0, DOCK, p),
    );
    shared.uSunDir.value.copy(SUN_ON_GLOBE).applyQuaternion(turned);
    TILT_AXIS.setFromMatrixColumn(camera.matrixWorld, 0);
    turned.premultiply(TILT.setFromAxisAngle(TILT_AXIS, tilt));
    planet.current.rotateY(turn + clock.current * 0.0035);
  });

  return (
    <group ref={root} position={EARTH_ORIGIN} scale={EARTH_RADIUS}>
      <mesh renderOrder={-4}>
        <sphereGeometry args={[1.15, 128, 64]} />
        <shaderMaterial
          vertexShader={airVertex}
          fragmentShader={airFragment}
          ref={bindUniforms(uniforms.shared)}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>

      <group ref={planet}>
        <mesh renderOrder={-5}>
          <sphereGeometry args={fine ? [1, 512, 256] : [1, 256, 128]} />
          <shaderMaterial
            vertexShader={globeVertex}
            fragmentShader={surfaceFragment}
            ref={bindUniforms(uniforms.surface)}
            transparent
          />
        </mesh>

        {uniforms.clouds.map((deck, i) => (
          <mesh key={CLOUD_DECKS[i].lift} renderOrder={i - 3}>
            <sphereGeometry args={[1, 192, 96]} />
            <shaderMaterial
              vertexShader={globeVertex}
              fragmentShader={cloudFragment}
              ref={bindUniforms(deck)}
              transparent
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
