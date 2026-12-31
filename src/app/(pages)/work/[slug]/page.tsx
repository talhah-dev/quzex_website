import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Wrapper from "@/app/Wrapper";
import { projects } from "@/lib/projects";
import { offers } from "@/lib/service-copy";
import { buildPageMetadata } from "@/lib/seo";
import connectToDatabase from "@/lib/dbConnect";
import PortfolioCardModel from "@/models/PortfolioCard";

const loadProject = cache(async (slug: string) => {
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  await connectToDatabase();
  const card = await PortfolioCardModel.findOne({ title: project.title, isActive: true }).lean();
  if (!card) notFound();
  return { ...project, ...card };
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const project = await loadProject((await params).slug);
  return buildPageMetadata({
    title: project.heading, description: project.intro, path: "/work/" + project.slug, image: project.image,
  });
}

export default async function ProjectPage({ params }: Props) {
  const project = await loadProject((await params).slug);
  return (
    <Wrapper forceNavbarBackground>
      <main className="bg-[#f7f9f2] px-6 pb-20 pt-36 text-[#0A211F]">
        <article className="mx-auto grid max-w-4xl gap-6 text-lg leading-8">
          <Link href="/work" className="text-sm underline">All projects</Link>
          <h1 className="text-balance text-4xl font-semibold md:text-6xl">{project.heading}</h1>
          <p>{project.intro}</p>
          <div className="relative aspect-video overflow-hidden rounded-2xl">
            <Image src={project.image} fill sizes="(max-width: 920px) 100vw, 896px" alt={project.title + " website preview"} className="object-cover object-top" />
          </div>
          <h2 className="text-2xl font-semibold">Design decisions</h2>
          <p>{project.approach}</p>
          {project.href && <a className="underline" href={project.href} target="_blank" rel="noopener noreferrer">Open the project demo</a>}
          <h2 className="text-2xl font-semibold">Planning a similar website</h2>
          <p>{project.takeaway}</p>
          <Link className="underline" href={"/services/" + project.service}>{offers[project.service as keyof typeof offers].title}</Link>
          <Link className="w-fit rounded-full bg-[#0A211F] px-6 py-3 text-[#D8F782]" href={"/contact?service=" + project.service + "#quote"}>Request a similar project</Link>
        </article>
      </main>
    </Wrapper>
  );
}
