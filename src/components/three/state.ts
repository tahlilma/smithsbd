/** Written by the home page; read every frame by the 3D scene. stage ∈ [0, STAGES-1]. */
export type HeroModel = "machine" | "grinder" | "bottles";
export const story = {
  stage: 0,
  pointerX: 0,
  pointerY: 0,
  /** the brand on the hero stage: which object stands in for it, and the finish it wears */
  hero: { model: "machine" as HeroModel, color: "#a3161f" },
};
export const STAGES = 5; // 0 brand hero · 1 machines · 2 grinders · 3 beans · 4 flavours
