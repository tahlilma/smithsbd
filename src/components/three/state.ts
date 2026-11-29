/** Written by the home page's scroll handler; read every frame by the 3D bar. stage ∈ [0, BAR_STAGES-1]. */
export const bar = {
  stage: 0,
  pointerX: 0,
  pointerY: 0,
  /** set once the intro is out of the way: the station lights then come on one by one along the counter */
  open: false,
  /** prefers-reduced-motion: no idle motion (bean pour, cooling arm, camera breathing) */
  reduced: false,
};
/** 0 the bar · 1 espresso · 2 grinding · 3 roasting & beans · 4 flavours · 5 tools · 6 behind the bar (services) */
export const BAR_STAGES = 7;
