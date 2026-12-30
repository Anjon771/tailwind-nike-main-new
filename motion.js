// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  const turn = (k, a, y) => $(k).setAttribute("transform", `rotate(${a} 0 ${y})`);
  const walk = (k, a) => { turn(k + "l", a, -124); turn(k + "r", -a, -124); turn(k + "a", -a, -216); turn(k + "b", a, -216); };
  // Walk, lose the hat, hang on the lamp post, end in a tree
  function scene(p) {
    const w = part(p, 0, 0.42), l = part(p, 0.42, 0.54), g = part(p, 0.68, 0.84), f = Math.sin(p * 260);
    const st = p < 0.42 ? Math.sin(p * 120) * 26 : 0, wind = part(p, 0.12, 0.5);
    let x = 90 + w * 210, y = 528, r = -wind * 0 + part(p, 0.2, 0.42) * 14; if (l > 0) { x = 300 + l * 150 ; y = 528 - l * 260; r = 14 + l * 70 + f * 4; } if (g > 0) { x = 450 + (330 - 450) * g; y = 268 + (420 - 268) * g - Math.sin(g * Math.PI) * 240; r = 84 + (360 - 84) * g; }
    $("pe").setAttribute("transform", `translate(${x} ${y}) scale(.72) ${l > 0 && g === 0 ? `rotate(${r})` : `rotate(${r} 0 -150)`}`); walk("w", st); if (l > 0) { turn("wl", f * 10, -124); turn("wr", -f * 10, -124); turn("wa", 180, -216); turn("wb", 170, -216); } if (g > 0.98) { turn("wl", -80, -124); turn("wr", -88, -124); turn("wa", -20, -216); turn("wb", -20, -216); }
    const h = part(p, 0.24, 0.42); $("ht").setAttribute("transform", h > 0 ? `translate(${x + 4 + h * 520} ${302 - Math.sin(h * 2.6) * 150}) rotate(${h * 700}) scale(.74)` : `translate(${x + 4 + part(p, 0.2, 0.42) * 40} ${304 + part(p, 0.2, 0.42) * 6}) rotate(${r}) scale(.74)`);
    $("tr").setAttribute("transform", `translate(${330 + (1 - part(p, 0.58, 0.72)) * 460} 524) scale(1.08)`); $("lp").setAttribute("transform", `translate(${part(p, 0.6, 0.74) * -420} 0)`); turn("tl", wind * 9 + f * 2, 0);
    $("wi").style.opacity = p > 0.84 ? 0 : wind; $("wi").setAttribute("transform", `translate(${((p * 4200) % 900) - 160} 180)`); $("cl").setAttribute("transform", `translate(${p * 240} 0)`);
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
