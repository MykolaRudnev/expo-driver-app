import { useCallback, useMemo, useRef, useState } from 'react';
import { cars } from '../data';
import { haptic } from '../logic/haptics';
import { buildCarView } from '../logic/service';
import type { Car, CarView } from '../types/garage';

/** -1 = moved to a tab on the left, 1 = to the right, 0 = first render (no transition). */
export type SwitchDirection = -1 | 0 | 1;

interface Garage {
  cars: readonly Car[];
  car: Car;
  view: CarView;
  direction: SwitchDirection;
  select: (id: string) => void;
  /** Swipe path: same as tapping that tab (state, direction, haptic). */
  selectIndex: (index: number) => void;
  index: number;
}

export function useGarage(now: Date = new Date()): Garage {
  const [firstCar] = cars;
  if (firstCar === undefined) throw new Error('garage.json has no cars');

  // shortcut: "today" is fixed when the screen mounts; re-read it on app foreground if the app lives for days.
  const [today] = useState(now);
  const [selection, setSelection] = useState<{ carId: string; direction: SwitchDirection }>({
    carId: firstCar.id,
    direction: 0,
  });
  // Read by `select`: two swipes can land before React re-renders, and a stale closure would then
  // compute the wrong direction or fire a second haptic for the same car.
  const current = useRef(selection.carId);

  const car = cars.find((c) => c.id === selection.carId) ?? firstCar;
  // derived once per car, not on every drawer rise/rest re-render
  const view = useMemo(() => buildCarView(car, today), [car, today]);

  const select = useCallback(
    (id: string): void => {
      const nextIndex = cars.findIndex((c) => c.id === id);
      const next = cars[nextIndex];
      if (next === undefined || id === current.current) return;
      const currentIndex = cars.findIndex((c) => c.id === current.current);
      current.current = id;
      setSelection({ carId: id, direction: nextIndex > currentIndex ? 1 : -1 });
      haptic(buildCarView(next, today).worst === 'overdue' ? 'carSelectOverdue' : 'carSelect');
    },
    [today],
  );

  const selectIndex = useCallback(
    (index: number): void => {
      const target = cars[index];
      if (target !== undefined) select(target.id);
    },
    [select],
  );

  const index = Math.max(0, cars.findIndex((c) => c.id === car.id));
  return { cars, car, view, direction: selection.direction, select, selectIndex, index };
}
