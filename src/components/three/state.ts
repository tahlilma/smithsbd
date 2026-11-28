/** Written by the home page; read every frame by the 3D scene. stage ∈ [0, STAGES-1]. */
export const story = {
  stage: 0,
  pointerX: 0,
  pointerY: 0,
  /** which official-distributor banner the hero panel shows */
  heroIndex: 0,
};
export const STAGES = 5; // 0 brand hero · 1 machines · 2 grinders · 3 beans · 4 flavours

/** DOM id of the element the 3D banner panel sits on (it tracks its box every frame, so it scrolls with the page). */
export const BANNER_SLOT_ID = "brand-slot";
