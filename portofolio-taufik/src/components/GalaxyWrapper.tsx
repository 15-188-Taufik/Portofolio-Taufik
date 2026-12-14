"use client";

import dynamic from "next/dynamic";

export interface TopProjectLink {
  id: string;
  title: string;
}

const GalaxyBackground = dynamic(() => import("./GalaxyBackground"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#050505] z-0" />,
});

export default function GalaxyWrapper({
  topProjects = [],
}: {
  topProjects?: TopProjectLink[];
}) {
  return <GalaxyBackground topProjects={topProjects} />;
}
