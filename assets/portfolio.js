const $ = (selector) => document.querySelector(selector);
const work = [
  ["img/4 Maths Pathway - Student Platform.png", "Maths Pathway - Student Platform", "Education"],
  ["img/1 MarkMyWords - AI Upload Agent.png", "MarkMyWords - AI Upload Agent", "Education"],
  ["img/3 NZX Limited - Trading Interface.png", "NZX Limited - Trading Interface", "Agriculture"],
  ["img/2 Maths Pathway - Learning Platform.png", "Maths Pathway - Learning Platform", "Education"],
  ["img/5 Maths Pathway - Learning Platform.png", "Maths Pathway - Learning Platform", "Education"],
  ["img/6 Loaf - SVG Tool.png", "Loaf - SVG Tool", "Personal"],
  ["img/7 Maths Pathway - Learning Platform.png", "Maths Pathway - Learning Platform", "Education"],
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let slide = 0;
const gallery = $(".frame");
const track = document.createElement("div");
track.className = "track";
const shot = $("#shot");
shot.removeAttribute("id");
gallery.append(track);
track.append(shot);
let gesture = null,
  motion = null;
const wrap = (n) => (n + work.length) % work.length;
function neighbour(offset) {
  const image = new Image();
  image.alt = "";
  image.draggable = false;
  image.src = work[wrap(slide + offset)][0];
  return image;
}
function describe() {
  const [, title, category] = work[slide];
  track.children[1].alt = title;
  $("#work figcaption").replaceChildren(
    ...[...title.split(" - "), category].map((label) => {
      const span = document.createElement("span");
      span.textContent = label;
      return span;
    }),
  );
  $("#count").textContent = [slide + 1, work.length].map((n) => String(n).padStart(2, "0")).join(" / ");
}
track.prepend(neighbour(-1));
track.append(neighbour(1));
describe();
function settle(direction, from = 0) {
  const finish = () => {
    if (direction) {
      track.children[1].alt = "";
      slide = wrap(slide + direction);
      if (direction > 0) {
        track.firstElementChild.remove();
        track.append(neighbour(1));
      } else {
        track.lastElementChild.remove();
        track.prepend(neighbour(-1));
      }
      describe();
    }
    track.style.transform = "";
    motion = null;
  };
  if (reduced.matches || !track.animate) return finish();
  const animation = track.animate(
    [
      { transform: "translateX(calc(-100% + " + from + "px))" },
      { transform: "translateX(" + (-100 - direction * 100) + "%)" },
    ],
    { duration: 260, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" },
  );
  motion = animation;
  animation.onfinish = () => {
    animation.cancel();
    finish();
  };
}
gallery.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  if (!gesture && !motion) settle(event.key === "ArrowRight" ? 1 : -1);
});
$("#workPrev").onclick = () => {
  if (!gesture && !motion) settle(-1);
};
$("#workNext").onclick = () => {
  if (!gesture && !motion) settle(1);
};

// A trackpad swipe can keep emitting momentum events after the slide has settled.
// Advance once per burst, leaving vertical page scroll and pinch zoom alone.
let wheelDistance = 0;
let wheelConsumed = false;
let lastWheel = -Infinity;
$("#work").addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey || event.metaKey) return;
    const { deltaMode, deltaX, deltaY, timeStamp } = event;
    const horizontal = event.shiftKey && !deltaX ? deltaY : deltaX;
    if (!horizontal || (!event.shiftKey && Math.abs(deltaX) <= Math.abs(deltaY))) return;

    event.preventDefault();
    if (timeStamp - lastWheel > 150) {
      wheelDistance = 0;
      wheelConsumed = false;
    }
    lastWheel = timeStamp;
    if (gesture || motion || wheelConsumed) return;

    const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? gallery.clientWidth : 1;
    wheelDistance += horizontal * unit;
    if (Math.abs(wheelDistance) >= 40) {
      wheelConsumed = true;
      settle(Math.sign(wheelDistance));
    }
  },
  { passive: false },
);

gallery.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || motion || gesture) return;
  gallery.setPointerCapture(e.pointerId);
  gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0 };
};
gallery.onpointermove = (e) => {
  if (gesture?.id !== e.pointerId) return;
  const dx = e.clientX - gesture.x;
  if (!gesture.dx && Math.abs(dx) < Math.max(6, Math.abs(e.clientY - gesture.y))) return;
  const limit = gallery.clientWidth;
  gesture.dx = Math.max(-limit, Math.min(limit, dx));
  track.style.transform = "translateX(calc(-100% + " + gesture.dx + "px))";
};
gallery.onpointerup =
  gallery.onpointercancel =
  gallery.onlostpointercapture =
    (e) => {
      if (gesture?.id !== e.pointerId) return;
      const { dx } = gesture;
      gesture = null;
      if (!dx) return;
      const change = e.type === "pointerup" && Math.abs(dx) > Math.min(65, gallery.clientWidth * 0.16);
      settle(change ? -Math.sign(dx) : 0, dx);
    };

// Keep native summary keyboard behaviour. Reverse from the current height on repeat taps.
for (const row of document.querySelectorAll("details")) {
  const summary = row.querySelector("summary");
  const content = row.querySelector("p");
  let animation, fade;
  summary.addEventListener("click", (event) => {
    if (reduced.matches || !row.animate) return;
    event.preventDefault();
    const opening = !row.open || row.classList.contains("closing");
    const start = row.getBoundingClientRect().height;
    const opacity = row.open ? getComputedStyle(content).opacity : 0;
    animation?.cancel();
    fade?.cancel();
    row.open = true;
    row.classList.toggle("closing", !opening);
    const end = opening ? row.getBoundingClientRect().height : summary.getBoundingClientRect().height + 1;
    const duration = opening ? 350 : 265;
    animation = row.animate([{ height: start + "px" }, { height: end + "px" }], {
      duration,
      easing: "cubic-bezier(.22,.72,.18,1)",
      fill: "both",
    });
    fade = content.animate(
      [
        { opacity, transform: "translateY(" + (opening ? -5 : 0) + "px)" },
        { opacity: opening ? 1 : 0, transform: "translateY(" + (opening ? 0 : -5) + "px)" },
      ],
      { duration: duration * 0.82, easing: "ease", fill: "both" },
    );
    animation.onfinish = () => {
      row.open = opening;
      row.classList.remove("closing");
      animation.cancel();
      fade.cancel();
    };
  });
}
