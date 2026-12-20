import { useEffect } from "react";

const burstDirections = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

export default function ChemistryEffects() {
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.button !== 0 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const target = event.target;
      if (
        !(target instanceof Element) ||
        target.closest("input, textarea, select, [contenteditable='true']")
      )
        return;

      const burst = document.createElement("span");
      burst.className = "chemistry-click-burst";
      burst.setAttribute("aria-hidden", "true");
      burst.style.left = `${event.clientX}px`;
      burst.style.top = `${event.clientY}px`;

      burstDirections.forEach(([x, y], index) => {
        const bubble = document.createElement("i");
        bubble.className = `click-bubble click-bubble-${index + 1}`;
        bubble.style.setProperty(
          "--burst-x",
          `${x * (18 + (index % 3) * 7)}px`,
        );
        bubble.style.setProperty(
          "--burst-y",
          `${y * (18 + (index % 2) * 10)}px`,
        );
        burst.append(bubble);
      });

      const sparkle = document.createElement("b");
      sparkle.className = "click-sparkle";
      sparkle.textContent = "✦";
      burst.append(sparkle);
      document.body.append(burst);
      window.setTimeout(() => burst.remove(), 750);
    };

    document.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return (
    <div className="ambient-bubbles" aria-hidden="true">
      <span className="ambient-bubble ambient-bubble-one" />
      <span className="ambient-bubble ambient-bubble-two" />
      <span className="ambient-bubble ambient-bubble-three" />
      <span className="ambient-bubble ambient-bubble-four" />
      <span className="ambient-bubble ambient-bubble-five" />
    </div>
  );
}
