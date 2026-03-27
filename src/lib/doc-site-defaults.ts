import { v4 as uuidv4 } from "uuid";
import type { DocSiteConfig } from "./doc-site-types";

export function createDefaultDocConfig(): DocSiteConfig {
  const p1 = uuidv4();
  const p2 = uuidv4();
  const p3 = uuidv4();
  const p4 = uuidv4();
  const s1 = uuidv4();
  const s2 = uuidv4();

  return {
    logoSrc: null,
    logoText: "GeekDocs",
    baseSlug: "docs",
    header: {
      tabs: [
        { id: uuidv4(), label: "Documentação", href: "/" },
        { id: uuidv4(), label: "Guias", href: "/guias" },
        { id: uuidv4(), label: "Referência API", href: "/api" },
        { id: uuidv4(), label: "Changelog", href: "/changelog" },
      ],
      actionButtons: [
        { id: uuidv4(), label: "Começar grátis", href: "/signup" },
      ],
    },
    navbar: [
      {
        id: s1,
        title: "Começar",
        icon: "Rocket",
        pages: [
          { id: p1, slug: "introducao", title: "Introdução", icon: "BookOpen" },
          { id: p2, slug: "instalacao", title: "Instalação", icon: "Package" },
        ],
      },
      {
        id: s2,
        title: "Configuração",
        icon: "Settings",
        pages: [
          {
            id: p3,
            slug: "configuracoes-globais",
            title: "Configurações globais",
            icon: "Settings",
          },
          {
            id: p4,
            slug: "navegacao",
            title: "Navegação",
            icon: "LayoutDashboard",
          },
        ],
      },
    ],
    pages: {
      [p1]: {
        id: p1,
        slug: "introducao",
        title: "Introdução",
        blocks: [
          {
            id: uuidv4(),
            type: "h1",
            content: [{ text: "Introdução" }],
          },
          {
            id: uuidv4(),
            type: "p",
            content: [
              {
                text: "Bem-vindo à documentação. Este guia vai te ajudar a começar rapidamente.",
              },
            ],
          },
          {
            id: uuidv4(),
            type: "h2",
            content: [{ text: "O que é GeekDocs?" }],
          },
          {
            id: uuidv4(),
            type: "p",
            content: [
              {
                text: "GeekDocs é uma plataforma de documentação moderna, rápida e fácil de usar.",
              },
            ],
          },
          {
            id: uuidv4(),
            type: "h2",
            content: [{ text: "Recursos principais" }],
          },
          {
            id: uuidv4(),
            type: "bullet-list",
            content: [],
            items: [
              [{ text: "Editor de blocos intuitivo" }],
              [{ text: "Auto-save com localStorage" }],
              [{ text: "Sistema de draft e publicação" }],
              [{ text: "Navegação editável" }],
            ],
          },
        ],
      },
      [p2]: {
        id: p2,
        slug: "instalacao",
        title: "Instalação",
        blocks: [
          {
            id: uuidv4(),
            type: "h1",
            content: [{ text: "Instalação" }],
          },
          {
            id: uuidv4(),
            type: "p",
            content: [
              {
                text: "Siga os passos abaixo para instalar e configurar sua documentação.",
              },
            ],
          },
          {
            id: uuidv4(),
            type: "h2",
            content: [{ text: "Pré-requisitos" }],
          },
          {
            id: uuidv4(),
            type: "bullet-list",
            content: [],
            items: [
              [{ text: "Node.js 18+" }],
              [{ text: "npm, yarn ou bun" }],
            ],
          },
          {
            id: uuidv4(),
            type: "h2",
            content: [{ text: "Instalação rápida" }],
          },
          {
            id: uuidv4(),
            type: "code",
            content: [{ text: "bun install\nbun dev" }],
          },
        ],
      },
      [p3]: {
        id: p3,
        slug: "configuracoes-globais",
        title: "Configurações globais",
        blocks: [
          {
            id: uuidv4(),
            type: "h1",
            content: [{ text: "Configurações globais" }],
          },
          {
            id: uuidv4(),
            type: "p",
            content: [
              {
                text: "Configure sua documentação com as opções globais disponíveis.",
              },
            ],
          },
          {
            id: uuidv4(),
            type: "h2",
            content: [{ text: "Campos obrigatórios" }],
          },
          {
            id: uuidv4(),
            type: "p",
            content: [
              {
                text: "Você deve definir os seguintes campos para ter um site funcionando.",
              },
            ],
          },
          {
            id: uuidv4(),
            type: "h2",
            content: [{ text: "Configuração mínima" }],
          },
          {
            id: uuidv4(),
            type: "p",
            content: [
              {
                text: "Para a melhor experiência de edição, configure as opções abaixo.",
              },
            ],
          },
        ],
      },
      [p4]: {
        id: p4,
        slug: "navegacao",
        title: "Navegação",
        blocks: [
          {
            id: uuidv4(),
            type: "h1",
            content: [{ text: "Navegação" }],
          },
          {
            id: uuidv4(),
            type: "p",
            content: [
              {
                text: "Configure a estrutura de navegação da sua documentação.",
              },
            ],
          },
        ],
      },
    },
    footer: {
      logoText: "GeekDocs",
      columns: [
        {
          id: uuidv4(),
          title: "Produto",
          links: [
            { id: uuidv4(), label: "Documentação", href: "#" },
            { id: uuidv4(), label: "Changelog", href: "#" },
            { id: uuidv4(), label: "Status", href: "#" },
          ],
        },
        {
          id: uuidv4(),
          title: "Recursos",
          links: [
            { id: uuidv4(), label: "Blog", href: "#" },
            { id: uuidv4(), label: "Tutoriais", href: "#" },
            { id: uuidv4(), label: "Comunidade", href: "#" },
          ],
        },
        {
          id: uuidv4(),
          title: "Empresa",
          links: [
            { id: uuidv4(), label: "Sobre nós", href: "#" },
            { id: uuidv4(), label: "Carreiras", href: "#" },
            { id: uuidv4(), label: "Contato", href: "#" },
          ],
        },
        {
          id: uuidv4(),
          title: "Legal",
          links: [
            { id: uuidv4(), label: "Privacidade", href: "#" },
            { id: uuidv4(), label: "Termos", href: "#" },
            { id: uuidv4(), label: "Segurança", href: "#" },
          ],
        },
      ],
      socials: [
        { id: uuidv4(), platform: "twitter", href: "#" },
        { id: uuidv4(), platform: "github", href: "#" },
        { id: uuidv4(), platform: "linkedin", href: "#" },
        { id: uuidv4(), platform: "discord", href: "#" },
      ],
      legalLinks: [
        { id: uuidv4(), label: "Política de Privacidade", href: "#" },
        { id: uuidv4(), label: "Termos de Serviço", href: "#" },
        { id: uuidv4(), label: "Segurança", href: "#" },
      ],
      copyright: `© ${new Date().getFullYear()} GeekApps. Todos os direitos reservados.`,
    },
  };
}
