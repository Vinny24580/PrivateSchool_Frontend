import { useState } from 'react';

/*
  Step navigation shared by every application form
  (Form-I, Form-II, NOC, Review). It only tracks which step is open.
*/
export function useFormSteps(totalSteps: number) {
  const [activeIndex, setActiveIndex] = useState(0);

  const goTo = (index: number) => setActiveIndex(index);
  const next = () => setActiveIndex((i) => Math.min(i + 1, totalSteps - 1));
  const back = () => setActiveIndex((i) => Math.max(i - 1, 0));

  /* 0% on the first step, as in the design */
  const progress = Math.round((activeIndex / totalSteps) * 100);

  return { activeIndex, goTo, next, back, progress };
}
