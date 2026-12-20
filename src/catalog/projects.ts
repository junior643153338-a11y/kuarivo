// Publicar solo casos aprobados. Las rutas de medios son relativas a public/.
export interface Project {
  slug: string;
  title: string;
  cover: string;
  video?: string;
  problem: string;
  solution: string;
  features: string[];
  benefits: string;
  technology: string[];
  demo?: string;
}
export const projects: Project[] = [];
