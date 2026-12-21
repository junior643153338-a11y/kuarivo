import { base } from "../catalog/es";
export function start() {
  const story = document.getElementById("story")!;
  const art = story.querySelector<HTMLElement>(".art")!;
  const poster = story.querySelector<HTMLImageElement>("#poster")!;
  const steps = story.querySelectorAll<HTMLElement>(".step");
  const bar = story.querySelector<HTMLElement>(".track i")!;
  const motion = story.querySelector<HTMLButtonElement>("#motion")!;
  const device = story.querySelector<HTMLElement>(".device")!;
  let draw:
    | ((progress: number, x: number, y: number, time: number) => void)
    | undefined;
  let paused = false,
    x = 0,
    y = 0,
    clock = 0,
    last = 0,
    active = -1,
    frame = 0;
  function update(time: number) {
    frame = 0;
    const offset = -story.getBoundingClientRect().top;
    if (document.hidden || offset > story.offsetHeight || offset < -innerHeight)
      return;
    const stationary = getComputedStyle(motion).display === "none";
    const progress = stationary
      ? 0
      : Math.min(
          4,
          (4 * Math.max(0, offset)) /
            Math.max(
              1,
              story.offsetHeight - story.firstElementChild!.clientHeight,
            ),
        );
    const index = Math.round(progress);
    if (index !== active) {
      steps.forEach((el, i) => (el.hidden = index !== i));
      if (index)
        device.querySelector("img")!.src =
          base + "area-" + [0, 0, 4, 2, 3][index] + ".webp";
      active = index;
    }
    if (!paused && !stationary) clock += Math.min(40, time - last);
    last = time;
    const fade = Math.min(1, progress * 2);
    poster.style.opacity = String(1 - fade);
    poster.style.transform =
      "rotateY(" +
      x * 13 +
      "deg) rotateX(" +
      -y * 13 +
      "deg) scale(" +
      (1 - 0.4 * fade) +
      ")";
    bar.style.transform = "scaleX(" + (0.03 + (0.97 * progress) / 4) + ")";
    device.style.display = index && !draw ? "block" : "none";
    device.style.transform =
      "rotateY(" + (x * 14 - 12) + "deg) rotateX(" + y * 12 + "deg)";
    art.querySelector("canvas")?.toggleAttribute("hidden", stationary);
    if (!stationary) draw?.(progress, x, y, clock / 1000);
    if (!paused && !stationary && draw && offset > -innerHeight * 0.9)
      frame = requestAnimationFrame(update);
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  motion.onclick = () => {
    paused = !paused;
    poster.style.animationPlayState = paused ? "paused" : "running";
    motion.textContent = paused ? "▷" : "Ⅱ";
    motion.setAttribute(
      "aria-label",
      paused ? "Reanudar animación" : "Pausar animación",
    );
    refresh();
  };
  addEventListener("pointermove", (e) => {
    if (!paused && getComputedStyle(motion).display !== "none") {
      x = (e.clientX / innerWidth) * 2 - 1;
      y = (e.clientY / innerHeight) * 2 - 1;
      refresh();
    }
  });
  for (const event of ["scroll", "resize", "pageshow", "visibilitychange"])
    addEventListener(event, refresh);
  refresh();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const probe = document.createElement("canvas").getContext("webgl2");
  if (probe) {
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    import("./studio")
      .then((module) => {
        draw = module.create(art, () => {
          draw = undefined;
          refresh();
        });
        refresh();
      })
      .catch(refresh);
  }
}
