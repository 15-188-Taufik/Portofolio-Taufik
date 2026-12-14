export const revalidate = 60;

import Link from "next/link";
import Navbar from "@/components/Navbar";
import GalaxyWrapper from "@/components/GalaxyWrapper";
import AboutSection from "@/components/AboutSection";
import InteractiveProjects from "@/components/InteractiveProjects";
import prisma from "@/lib/prisma";
import GlobalSmoothScroll from "@/components/GlobalSmoothScroll";
import { extractSkillsFromProjects } from "@/lib/tech-stacks";
import { isSafeImageUrl, isSafeUrl } from "@/lib/validation";

async function getProjects() {
  try {
    return await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return [];
  }
}

async function getSettings() {
  try {
    const settingsList = await prisma.setting.findMany();
    const settingsMap: Record<string, string> = {};

    for (const setting of settingsList) {
      settingsMap[setting.key] = setting.value;
    }

    return settingsMap;
  } catch (error) {
    console.error("Failed to fetch settings:", error);
    return {};
  }
}

export default async function Home() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()]);

  const cvUrl =
    settings.cvUrl && isSafeUrl(settings.cvUrl, true)
      ? settings.cvUrl
      : "/documents/TaufikHidayatNstResume.pdf";
  const aboutImageUrl =
    settings.aboutImageUrl && isSafeImageUrl(settings.aboutImageUrl)
      ? settings.aboutImageUrl
      : "/images/saya.jpg";
  const aboutText = settings.aboutText;
  const skillsArray = extractSkillsFromProjects(projects);

  const starredProjects = projects.filter((p) => p.isTopProject);
  const topProjects = (starredProjects.length > 0 ? starredProjects : projects)
    .slice(0, 3)
    .map((p) => ({ id: p.id, title: p.title }));

  return (
    <>
      <GlobalSmoothScroll />
      <Navbar />

      {/* =========== Hero Section =========== */}
      <section
        id="home"
        className="relative h-screen flex flex-col justify-center items-center text-center overflow-hidden bg-[#050505]"
      >
        <GalaxyWrapper topProjects={topProjects} />

        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/25 via-transparent to-[#050505] z-0 pointer-events-none"></div>

        <div
          className="relative z-10 px-6 max-w-4xl animate-fade-in-up"
          style={{ pointerEvents: "none" }}
        >
          <p className="text-[#CFB53B] font-medium tracking-[0.2em] mb-4 uppercase text-sm md:text-base">
            Hello, World! I am
          </p>
          <h1 className="text-5xl md:text-7xl font-heading font-black text-white mb-6 leading-tight">
            TAUFIK{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#CFB53B] to-[#FFF44F]">
              HIDAYAT
            </span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10 drop-shadow-md">
            {settings.heroSubtitle ||
              "Seorang mahasiswa Informatika ITERA yang gemar mengubah baris kode menjadi pengalaman web yang estetis dan fungsional."}
          </p>

          <div
            className="flex justify-center gap-4"
            style={{ pointerEvents: "auto" }}
          >
            <Link
              href="#projects"
              style={{ pointerEvents: "auto" }}
              className="bg-[#CFB53B] text-black font-bold px-8 py-3 rounded-full hover:bg-white transition transform hover:scale-105 shadow-[0_0_20px_rgba(207,181,59,0.4)] cursor-pointer"
            >
              Lihat Karyaku
            </Link>
            <Link
              href="#contact"
              style={{ pointerEvents: "auto" }}
              className="border border-gray-600 text-white font-bold px-8 py-3 rounded-full hover:border-white hover:bg-white/10 transition cursor-pointer"
            >
              Kontak
            </Link>
          </div>
        </div>
      </section>

      {/* =========== About Section =========== */}
      <AboutSection
        aboutImageUrl={aboutImageUrl}
        aboutText={aboutText}
        cvUrl={cvUrl}
      />

      {/* =========== Projects Section =========== */}
      <section id="projects" className="py-24 bg-[#050505] relative">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
              Projects
            </h2>
            <div className="h-1 w-20 bg-[#CFB53B] mx-auto rounded-full"></div>
          </div>

          <InteractiveProjects projects={projects} skillsArray={skillsArray} />
        </div>
      </section>

      {/* =========== Footer =========== */}
      <footer id="contact" className="py-12 border-t border-white/10 bg-[#050505] text-center">
        <h2 className="text-2xl font-bold text-white mb-6">Let&apos;s Work Together</h2>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8">
          <a
            href="https://github.com/15-188-Taufik"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white hover:scale-110 transition text-2xl"
          >
            GitHub
          </a>
          <a
            href="https://www.instagram.com/thnst95"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-[#d62976] hover:scale-110 transition text-2xl"
          >
            Instagram
          </a>
          <a
            href="mailto:taufik.hidayatnst02@gmail.com"
            className="text-gray-400 hover:text-[#CFB53B] hover:scale-110 transition text-2xl"
          >
            Email
          </a>
          <a
            href="https://wa.me/6289517954410"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-[#25D366] hover:scale-110 transition text-2xl"
          >
            WhatsApp
          </a>
        </div>
        <p className="text-gray-600 text-sm">
          &copy; {new Date().getFullYear()} Taufik Hidayat NST. All rights reserved.
        </p>
      </footer>
    </>
  );
}
