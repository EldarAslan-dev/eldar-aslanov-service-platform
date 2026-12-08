const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let observer: IntersectionObserver | undefined;
let frame = 0;
let updateViewport: () => void = () => {};

function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    updateViewport();
  });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
window.visualViewport?.addEventListener("resize", onScroll);

export function trackPage() {
  const header = document.querySelector<HTMLElement>(".header")!;
  const bar = document.querySelector<HTMLElement>(".mobile-order")!;
  const order = document.querySelector<HTMLElement>("#order")!;
  const hero = document.querySelector<HTMLElement>(".hero")!;
  const links = Array.from(header.querySelectorAll<HTMLAnchorElement>("nav a"));
  const sections = links.map((link) => document.getElementById(link.hash.slice(1))!);
  const process = Array.from(document.querySelectorAll<HTMLElement>(".process article"));
  let active = -2;
  let processActive = -2;
  updateViewport = () => {
    const headerHeight = header.offsetHeight;
    const heroBottom = hero.getBoundingClientRect().bottom;
    const orderTop = order.getBoundingClientRect().top;
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const editing = document.activeElement?.matches("#order input, #order textarea, #order select, #order iframe");
    const keyboard = viewportHeight < window.innerHeight * 0.8;
    let index = -1;
    const position = headerHeight + Math.min(160, innerHeight * 0.23);
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= position) index = i;
    });
    if (orderTop <= position) index = -1;
    let stage = -1;
    const midpoint = innerHeight * 0.56;
    const processVisible = process[0]!.getBoundingClientRect().top < midpoint &&
      process.at(-1)!.getBoundingClientRect().bottom > headerHeight;
    if (processVisible) {
      let nearest = Infinity;
      process.forEach((item, i) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - midpoint) + i * 0.01;
        if (distance < nearest) { nearest = distance; stage = i; }
      });
    }
    header.toggleAttribute("data-scrolled", scrollY > 8);
    const show = heroBottom < headerHeight + 24 && orderTop > viewportHeight && !editing && !keyboard &&
      !header.querySelector("[data-open]");
    if (!show && bar.contains(document.activeElement)) order.focus({ preventScroll: true });
    bar.hidden = !show;
    if (active !== index) {
      active = index;
      links.forEach((link, i) => {
        if (i === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    if (processActive !== stage) {
      processActive = stage;
      process.forEach((item, i) => item.toggleAttribute("data-active", i === stage));
    }
  };
  onScroll();
}

document.addEventListener("focusin", onScroll);
document.addEventListener("focusout", onScroll);
export const refreshViewport = onScroll;

export function stopReveals(container: ParentNode) {
  container.querySelectorAll("[data-reveal]").forEach((item) => observer?.unobserve(item));
}

export function reveal(container: ParentNode, reset = false) {
  if (reset) {
    observer?.disconnect();
    observer = undefined;
  }
  if (reduced.matches || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
  observer ??= new IntersectionObserver((entries, current) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      current.unobserve(target);
      if (target.matches(":focus-within") || reduced.matches) continue;
      const delay = Number((target as HTMLElement).dataset.reveal || 0);
      const animation = target.animate(
        [{ opacity: 0.68, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }],
        { duration: 300, delay, easing: "ease-out" },
      );
      const finish = () => animation.finish();
      target.addEventListener("focusin", finish, { once: true });
      const clean = () => target.removeEventListener("focusin", finish);
      void animation.finished.then(clean, clean);
    }
  }, { threshold: 0.06 });
  container.querySelectorAll("[data-reveal]").forEach((item) => observer!.observe(item));
}
