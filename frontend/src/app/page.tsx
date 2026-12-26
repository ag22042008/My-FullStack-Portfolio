import { Hero } from "@/components/Hero";
import { SelectedWork } from "@/components/SelectedWork";
import { AboutSection } from "@/components/AboutSection";
import { WhatIBuild } from "@/components/WhatIBuild";
import { SkillsSection } from "@/components/SkillsSection";
import { LatestPosts } from "@/components/LatestPosts";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { getAllPosts } from "@/lib/blog";
import { getAllProjects, getMoreProjects } from "@/lib/projects";

export default function HomePage() {
  const projects = getAllProjects();
  const moreProjects = getMoreProjects();
  const posts = getAllPosts();

  return (
    <main id="main-content">
      <Hero />
      <SelectedWork projects={projects} moreProjects={moreProjects} />
      <AboutSection />
      <WhatIBuild />
      <SkillsSection />
      <LatestPosts posts={posts} />
      <ContactSection />
      <Footer />
    </main>
  );
}
