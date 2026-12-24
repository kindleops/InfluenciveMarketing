import { SITES } from "@/components/decisions/flagship/web/sites";
import { compose, start, tokensOf, type PageData } from "@/components/decisions/flagship/web/model";
import type { Site } from "@/components/decisions/flagship/web/types";

/*
 * The example firm's site, twice. The English site is the one on the wall
 * (flagship/web/sites-a.ts); the Spanish one is the same pages with the
 * words written again, so both are drawn by the same template.
 */

export const en: Site = SITES["law-firms"];

const [permits, family, citizenship, asylum, employers] = en.list.entries;

export const es: Site = {
  ...en,
  place: "Queens, Nueva York",
  nav: ["Casos", "Abogados", "Preguntas"],
  act: "Pida una consulta",
  tokens: { ...en.tokens, lead1: "Abogada principal", hand: "Lo atiende nuestra abogada principal.", next: "martes, 10:00 a. m." },
  home: {
    title: "El formulario correcto, presentado a tiempo.",
    lead: "Inmigración para familias, trabajadores y empleadores, en inglés, español, bengalí y coreano.",
    say: {
      title: "Antes de contarnos nada",
      text: "Primero pedimos los nombres, para comprobar que no representamos ya a la otra parte. Su historia espera hasta que eso esté claro, y no va en el formulario web.",
    },
    facts: [
      ["Próxima consulta", "{next}"],
      ["Idiomas", "Cuatro, hablados en la oficina"],
      ["Honorarios", "Acordados antes, por escrito"],
    ],
    band: "Próxima consulta sobre permisos de trabajo: {next}, con nuestra abogada principal.",
  },
  list: {
    ...en.list,
    name: "Casos",
    title: "¿Qué necesita hacer?",
    lead: "Empiece por la pregunta. Los números de formulario son asunto nuestro.",
    entries: [
      {
        ...permits,
        name: "Mi permiso de trabajo está por vencer",
        line: "Renovaciones, y trabajar mientras espera.",
        spec: [
          ["Lo atiende", "{lead1}"],
          ["Próxima consulta", "{next}"],
          ["Traiga", "Su tarjeta y su aviso"],
          ["Idiomas", "Inglés, español"],
        ],
        body: "Lo que puede hacer mientras una renovación está pendiente depende de su categoría y del día en que la presentó. Traiga la tarjeta y el aviso de recibo, y los leeremos con usted. {hand}",
      },
      {
        ...family,
        name: "Quiero traer a mi familia",
        line: "Peticiones para cónyuge, padres o hijos.",
        val: "jueves",
        spec: [
          ["Lo atiende", "Abogada asociada"],
          ["Próxima consulta", "jueves, 2:00 p. m."],
          ["Traiga", "Prueba del parentesco"],
          ["Idiomas", "Inglés, bengalí"],
        ],
        body: "Quién puede pedir a quién, y cuánto tarda, depende de su propio estatus y del país. Revisamos las dos cosas antes de que pague una tarifa.",
      },
      { ...citizenship, name: "Quiero solicitar la ciudadanía", line: "La solicitud, la entrevista, el juramento.", val: "jueves" },
      { ...asylum, name: "Tengo miedo de regresar", line: "Asilo, y el plazo que lo acompaña." },
      { ...employers, name: "Quiero contratar a alguien del extranjero", line: "Visas y registros para empleadores.", val: "viernes" },
    ],
  },
};

export type Edition = { site: Site; tk: Record<string, string>; page: (id: string) => PageData };

/** A site as its readers first see it. */
export function edition(site: Site): Edition {
  const st = start(site);
  const pages = compose(site, st);
  return { site, tk: tokensOf(site, st), page: (id) => pages.find((p) => p.id === id)! };
}
