"use client";

import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";
import boowiePlayer from "../screens/boowie-player.webp";
import boowieReader from "../screens/boowie-reader.webp";
import boowieStore from "../screens/boowie-store.webp";
import omnibusFlowStart from "../screens/omnibus-flow-start.webp";
import omnibusSeats from "../screens/omnibus-seats.webp";
import wovieFilmHero from "../screens/wovie-film-hero.webp";
import wovieHome from "../screens/wovie-home.webp";
import type { ProjectCase } from "../projects";
import { BrowserFrame, PhoneFrame } from "./frames";
import { WindowVideo } from "./window-video";

/** One product on its own devices, filling the parent box. Only the scene in view plays. */
export function ProductScene({ project, playing }: { project: ProjectCase; playing: boolean }) {
  const { t } = useTranslation("projects");
  const alt = (id: string) => t(`screens.${id}`);

  if (project.slug === "omnibus") {
    return (
      <div className="relative size-full">
        <BrowserFrame
          shot={{ src: omnibusFlowStart, alt: alt("omnibusFlowStart") }}
          host={project.host}
          className="absolute top-0 left-0 w-[92%] md:w-[86%]"
          overlay={<WindowVideo playing={playing} video={{ mp4: "/screens/omnibus-flow.mp4", webm: "/screens/omnibus-flow.webm" }} />}
        />
        <PhoneFrame
          shot={{ src: omnibusSeats, alt: alt("omnibusSeats") }}
          className="absolute right-0 bottom-0 w-[36%] max-md:rounded-[1.6rem] max-md:border-[5px] md:w-[22%]"
        />
      </div>
    );
  }

  if (project.slug === "boowie") {
    const phones = [
      { src: boowieStore, id: "boowieStore" },
      { src: boowiePlayer, id: "boowiePlayer" },
      { src: boowieReader, id: "boowieReader" },
    ];
    return (
      <div className="flex size-full items-center justify-center gap-[3%] md:gap-[4%]">
        {phones.map((p, i) => (
          <PhoneFrame
            key={p.id}
            shot={{ src: p.src, alt: alt(p.id) }}
            className={cn(
              "shrink-0 max-md:rounded-[1.4rem] max-md:border-[4px]",
              i === 1 ? "w-[38%] md:w-[23.5%]" : "w-[29%] md:w-[19%]",
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="relative size-full">
      <BrowserFrame
        shot={{ src: wovieHome, alt: alt("wovieHome") }}
        host={project.host}
        className="absolute top-0 right-0 w-[74%] md:w-[62%]"
      />
      <BrowserFrame
        shot={{ src: wovieFilmHero, alt: alt("wovieFilmHero") }}
        host={project.host}
        className="absolute bottom-0 left-0 w-[88%] md:w-[76%]"
        overlay={<WindowVideo playing={playing} video={{ mp4: "/screens/wovie-hero.mp4", webm: "/screens/wovie-hero.webm" }} />}
      />
    </div>
  );
}
