import { topics, sectors, base } from "../catalog/es";
import { projects } from "../catalog/projects";
export function GET({ site }: { site: URL }) {
  const paths = [
    "",
    "panel/",
    "solucion/",
    ...topics.map(([slug]) => slug + "/"),
    ...sectors.map(([slug]) => "sectores/" + slug + "/"),
    ...projects.map((p) => "proyectos/" + p.slug + "/"),
  ];
  return new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/1.0">' +
      paths
        .map(
          (path) => "<url><loc>" + new URL(base + path, site) + "</loc></url>",
        )
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
}
