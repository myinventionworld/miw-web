"use client";

import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

import cloud from "./earth-maps/cloud.webp";
import cloudSmall from "./earth-maps/cloud-small.webp";
import day from "./earth-maps/day.webp";
import daySmall from "./earth-maps/day-small.webp";
import night from "./earth-maps/night.webp";
import nightSmall from "./earth-maps/night-small.webp";
import topo from "./earth-maps/topo.webp";
import water from "./earth-maps/water.webp";
import { hold, inTurn } from "./warmup";

const LARGE = { day, night, cloud, topo, water };
const SMALL = { day: daySmall, night: nightSmall, cloud: cloudSmall, topo, water };

const NAMES = ["day", "night", "cloud", "topo", "water"] as const;
type MapName = (typeof NAMES)[number];

const FIRST_FRAME_WAIT_MS = 4000;

export function useEarthMaps(small: boolean) {
  const gl = useThree((s) => s.gl);
  const loaded = useRef(false);

  const maps = useMemo(() => {
    const make = () => {
      const texture = new THREE.Texture();
      texture.flipY = false;
      texture.wrapS = THREE.RepeatWrapping;
      return texture;
    };
    return Object.fromEntries(NAMES.map((name) => [name, make()])) as Record<MapName, THREE.Texture>;
  }, []);

  useEffect(() => {
    const abort = new AbortController();
    const sources = small ? SMALL : LARGE;

    const load = async (name: MapName) => {
      const response = await fetch(sources[name].src, { signal: abort.signal });
      if (!response.ok) throw new Error(`${name}: ${response.status}`);
      const bitmap = await createImageBitmap(await response.blob());
      await inTurn(gl, () => {
        if (!abort.signal.aborted) {
          const texture = maps[name];
          texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
          texture.image = bitmap;
          texture.needsUpdate = true;
          gl.initTexture(texture);
        }
        bitmap.close();
      });
    };

    const all = Promise.all(NAMES.map(load)).then(
      () => {
        loaded.current = !abort.signal.aborted;
      },
      () => {},
    );
    hold(
      gl,
      Promise.race([all, new Promise<void>((resolve) => setTimeout(resolve, FIRST_FRAME_WAIT_MS))]),
    );

    return () => {
      abort.abort();
      loaded.current = false;
      for (const name of NAMES) maps[name].dispose();
    };
  }, [gl, maps, small]);

  return { maps, loaded };
}
