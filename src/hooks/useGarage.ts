import { useState } from 'react';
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

  const [selection, setSelection] = useState<{ carId: string; direction: SwitchDirection }>({
    carId: firstCar.id,
    direction: 0,
  });
  const car = cars.find((c) => c.id === selection.carId) ?? firstCar;
  const view = buildCarView(car, now);

  const select = (id: string): void => {
    const nextIndex = cars.findIndex((c) => c.id === id);
    const next = cars[nextIndex];
    if (next === undefined || id === selection.carId) return;
    const currentIndex = cars.findIndex((c) => c.id === selection.carId);
    setSelection({ carId: id, direction: nextIndex > currentIndex ? 1 : -1 });
    haptic(buildCarView(next, now).worst === 'overdue' ? 'carSelectOverdue' : 'carSelect');
  };

  const selectIndex = (index: number): void => {
    const target = cars[index];
    if (target !== undefined) select(target.id);
  };

  const index = Math.max(0, cars.findIndex((c) => c.id === car.id));
  return { cars, car, view, direction: selection.direction, select, selectIndex, index };
}
