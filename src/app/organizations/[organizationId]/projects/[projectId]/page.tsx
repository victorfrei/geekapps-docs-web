import { notFound } from "next/navigation";
import { getOrganization, getProject } from "@/lib/mock-data";
import Avvvatars from "avvvatars-react";
import {
  ArrowLeftIcon,
  BookOpenTextIcon,
  ChevronDownIcon,
  ChevronsLeftIcon,
  EyeIcon,
  GlobeIcon,
  HistoryIcon,
  PlusIcon,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import ThemeSwitch from "@/components/ThemeSwitch";

import { Light } from "react-syntax-highlighter";

import { vs2015 } from "react-syntax-highlighter/dist/esm/styles/hljs";
import javascript from "react-syntax-highlighter/dist/esm/languages/hljs/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/hljs/json";

// Register the language(s) you need for a lighter build
Light.registerLanguage("javascript", javascript);
Light.registerLanguage("json", json);

export default async function ProjectManagementPage({
  params,
}: {
  params: Promise<{ organizationId: string; projectId: string }>;
}) {
  const { organizationId, projectId } = await params;
  const organization = getOrganization(organizationId);
  const project = getProject(organizationId, projectId);

  if (!organization || !project) {
    notFound();
  }

  return (
    <div className="flex-1">
      <div className="sticky top-0 flex justify-between items-center w-full h-16 px-6">
        <div className="flex justify-center items-center gap-6">
          <BookOpenTextIcon />
          <div className="flex justify-center items-center group">
            <button className="cursor-pointer font-medium text-sm hover:bg-foreground/10 py-2 px-4 rounded-l-full group-hover:bg-foreground/5">
              Game & Media Catalog API – Movies Module
            </button>
            <button className="cursor-pointer hover:bg-foreground/10 p-2 rounded-r-full group-hover:bg-foreground/5">
              <ChevronDownIcon
                strokeWidth={1.6}
                className="text-foreground"
                size={20}
              />
            </button>
          </div>
        </div>

        <div className="flex justify-center items-center gap-3">
          {/* <button className="flex justify-center items-center gap-1.5 hover:bg-foreground/10 p-2 rounded-full cursor-pointer text-foreground/50">
          <HistoryIcon strokeWidth={1.7} />
          <span className="font-medium text-sm">Historico</span>
        </button> */}
          {/* <button className="flex justify-center items-center gap-1.5 hover:bg-foreground/10 p-2 rounded-full cursor-pointer text-foreground/50">
          <EyeIcon strokeWidth={1.7} />
          <span className="font-medium text-sm">Preview</span>
        </button> */}
          <ThemeSwitch />
          <div className="flex justify-center items-center cursor-pointer translate-x-8">
            <Avatar name="jose" />
            <Avatar name="teresa" className="-translate-x-4" />
            <Avatar name="bruno" className="-translate-x-8" />
          </div>
          <button className="flex justify-center items-center gap-2.5 text-white dark:bg-blue-500 bg-blue-200 rounded-full px-4 py-2 cursor-pointer">
            <GlobeIcon size={20} />
            <span className="font-medium text-sm">Publicar</span>
          </button>
          <Avatar name="victor" className="cursor-pointer" />
        </div>
      </div>

      {/* Editor */}
      <div className="w-full h-fit flex flex-col justify-start items-start max-w-2xl mx-auto pt-40 pb-40 font-dm-sans gap-4">
        {/* h1 */}
        <div className="w-full h-8 font-bold text-2xl">
          CineAPI – Documentação de Referência
        </div>
        {/* text */}
        <div className="w-full h-8">
          Base URL:{" "}
          <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm">
            https://api.cineapi.dev/v1
          </span>
        </div>
        <div className="w-full h-8">
          Autenticação: Bearer Token (header{" "}
          <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm">
            Authorization
          </span>
          )
        </div>
        <div className="w-full h-0.5 rounded-full my-2 bg-foreground/40"></div>
        {/* Paragraph */}
        <div className="w-full h-8 font-medium text-lg">Endpoints</div>
        {/* Hightlight */}
        <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm">
          GET /movies
        </span>
        <div className="w-full h-8">
          Lista filmes com suporte a filtros e paginação.
        </div>
        <div className="w-full h-8 font-bold">Query params:</div>

        <ul className="flex flex-col gap-1.5 list-disc translate-x-10">
          <li>
            <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm w-fit">
              page
            </span>{" "}
            (int) – página atual, default 1
          </li>
          <li>
            <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm w-fit">
              limit
            </span>{" "}
            (int) – itens por página, max 50
          </li>
          <li>
            <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm w-fit">
              genre
            </span>{" "}
            (string) – ex: action, drama, horror
          </li>
          <li>
            <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm w-fit">
              year
            </span>{" "}
            (int) – ano de lançamento
          </li>
          <li>
            <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm w-fit">
              sort
            </span>{" "}
            (string) – rating, release_date, title
          </li>
        </ul>

        <div className="w-full h-8 font-bold">Response 200:</div>

        <Light
          language="json"
          style={vs2015}
          customStyle={{ overflow: "visible", borderRadius: "10px" }}
        >
          {JSON.stringify(
            {
              data: [
                {
                  id: "tt0111161",
                  title: "The Shawshank Redemption",
                  year: 1994,
                  genre: ["drama"],
                  rating: 9.3,
                  poster_url: "https://cdn.cineapi.dev/posters/tt0111161.jpg",
                },
              ],
              pagination: {
                page: 1,
                limit: 20,
                total: 4820,
              },
            },
            null,
            2,
          )}
        </Light>

        <span className="text-orange-600 dark:bg-foreground/10 bg-foreground/5 p-1 rounded-[6px] text-sm">
          GET /movies/:id
        </span>
        <div className="w-full h-8">
          Retorna detalhes completos de um filme.
        </div>
        <div className="w-full h-8 font-bold">Response 200:</div>
        <Light
          language="json"
          style={vs2015}
          customStyle={{ overflow: "visible", borderRadius: "10px" }}
        >
          {JSON.stringify(
            {
              id: "tt0111161",
              title: "The Shawshank Redemption",
              year: 1994,
              synopsis: "Two imprisoned men bond over years...",
              duration_min: 142,
              genre: ["drama"],
              director: "Frank Darabont",
              cast: ["Tim Robbins", "Morgan Freeman"],
              rating: 9.3,
              poster_url: "https://cdn.cineapi.dev/posters/tt0111161.jpg",
              backdrop_url: "https://cdn.cineapi.dev/backdrops/tt0111161.jpg",
              trailer_url: "https://youtube.com/watch?v=6hB3S9bIaco",
            },
            null,
            2,
          )}
        </Light>

        <div className="text-foreground/40 py-4">
          Write, type '/' for commands…
        </div>
      </div>
    </div>
  );
}
