# KUARIVO

Usá Node 22.12+ o 24 y ejecutá `npm ci`, `npm run dev`. La ruta base es `/kuarivo/`. Para verificar la entrega ejecutá `npx astro check`, `npm run build` y `npm run preview`. GitHub Pages puede servir el contenido completo de dist, incluido .nojekyll.

## Sistema de diseño

- En src/design/brand.ts se definen la firma, el símbolo, la imagen social, el eslogan y el mercado. Los recursos se guardan en public.
- En src/design/theme.css se asignan los colores semánticos, tipografía, escala, espaciado, márgenes y radios. Para otro cliente creá su tema, importá la familia elegida en Layout y sustituí la dirección artística de Hero y sus materiales.
- Layout.astro controla la estructura, navegación, metadatos y entradas al desplazar. system.css aporta secciones, cuadrícula, acciones, botones, estados de foco y movimiento reducido. forms.css define controles y resúmenes.
- Usá una acción primaria por grupo, revisá el contraste de cada tema y comprobá teclado, pantallas de 320 px, movimiento reducido y la alternativa sin WebGL.
- Las imágenes de producto son composiciones conceptuales. La portada combina una superficie de relieve texturizada, un nudo paramétrico y dispositivos 3D. La versión sin aceleración utiliza imágenes y transformaciones CSS.

## Publicar un caso

En src/catalog/projects.ts agregá un objeto Project aprobado con slug único, título, portada, problema, solución, funcionalidades, beneficios potenciales y tecnologías. El vídeo y el enlace de demostración son opcionales. Una compilación genera la tarjeta, la ruta proyectos/slug/ y la entrada en el sitemap. Conservá la autorización para publicar los recursos.

## Adaptación comercial

- La carpeta src/catalog/es contiene la oferta. Astro reserva en y pt para futuras traducciones con prefijo de idioma. Para otra publicación actualizá site y base en astro.config.mjs.
- PUBLIC_WHATSAPP acepta un número comercial confirmado con prefijo de país y solo dígitos. Si se omite queda desactivado.
- La función toOpportunity del planificador prepara los campos para un futuro conector CRM. El PDF y el ZIP se crean en el navegador. El panel usa datos ficticios y el análisis es ilustrativo.
