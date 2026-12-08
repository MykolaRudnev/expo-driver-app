import {
  DRAG_FOLLOW,
  EDGE_FOLLOW,
  SWIPE_DISTANCE,
  SWIPE_VELOCITY,
  dragOffset,
  dragProgress,
  swipeTarget,
} from './swipe';

describe('swipeTarget', () => {
  const cases: [string, number, number, number, number, number][] = [
    // name, index, count, translationX, velocityX, expected
    ['left swipe at exactly the distance goes next', 1, 3, -SWIPE_DISTANCE, 0, 2],
    ['right swipe at exactly the distance goes previous', 1, 3, SWIPE_DISTANCE, 0, 0],
    ['left swipe just below the distance stays', 1, 3, -(SWIPE_DISTANCE - 1), 0, 1],
    ['right swipe just below the distance stays', 1, 3, SWIPE_DISTANCE - 1, 0, 1],
    ['short but fast left fling goes next', 1, 3, -10, -SWIPE_VELOCITY, 2],
    ['short but fast right fling goes previous', 1, 3, 10, SWIPE_VELOCITY, 0],
    ['short fling just below the velocity stays', 1, 3, -10, -(SWIPE_VELOCITY - 1), 1],
    ['short drag left, fast flick back right stays', 1, 3, -10, SWIPE_VELOCITY * 2, 1],
    ['short drag right, fast flick back left stays', 1, 3, 10, -SWIPE_VELOCITY * 2, 1],
    ['long drag left wins over opposite fling', 1, 3, -SWIPE_DISTANCE, SWIPE_VELOCITY * 2, 2],
    ['first car, swipe right stays', 0, 3, SWIPE_DISTANCE * 2, 0, 0],
    ['first car, swipe left goes next', 0, 3, -SWIPE_DISTANCE, 0, 1],
    ['last car, swipe left stays', 2, 3, -SWIPE_DISTANCE * 2, 0, 2],
    ['last car, swipe right goes previous', 2, 3, SWIPE_DISTANCE, 0, 1],
    ['last car, fast left fling stays', 2, 3, -10, -SWIPE_VELOCITY, 2],
    ['single car, swipe left stays', 0, 1, -SWIPE_DISTANCE, -SWIPE_VELOCITY, 0],
    ['single car, swipe right stays', 0, 1, SWIPE_DISTANCE, SWIPE_VELOCITY, 0],
    ['no movement stays', 1, 3, 0, 0, 1],
  ];

  it.each(cases)('%s', (_name, index, count, x, vx, expected) => {
    expect(swipeTarget(index, count, x, vx)).toBe(expected);
  });
});

describe('dragProgress', () => {
  const cases: [string, number, number, number, number][] = [
    // name, index, count, translationX, expected
    ['no drag is 0', 1, 3, 0, 0],
    ['left drag is positive (toward next)', 1, 3, -SWIPE_DISTANCE / 2, 0.5],
    ['right drag is negative (toward previous)', 1, 3, SWIPE_DISTANCE / 2, -0.5],
    ['clamps to 1 for a long left drag', 1, 3, -SWIPE_DISTANCE * 5, 1],
    ['clamps to -1 for a long right drag', 1, 3, SWIPE_DISTANCE * 5, -1],
    ['full travel exactly at the distance', 1, 3, -SWIPE_DISTANCE, 1],
    ['first car: right drag gives 0', 0, 3, SWIPE_DISTANCE, 0],
    ['first car: left drag still travels', 0, 3, -SWIPE_DISTANCE / 2, 0.5],
    ['last car: left drag gives 0', 2, 3, -SWIPE_DISTANCE, 0],
    ['last car: right drag still travels', 2, 3, SWIPE_DISTANCE / 2, -0.5],
    ['single car: any drag gives 0', 0, 1, -SWIPE_DISTANCE, 0],
    ['single car: any right drag gives 0', 0, 1, SWIPE_DISTANCE, 0],
  ];

  it.each(cases)('%s', (_name, index, count, x, expected) => {
    expect(dragProgress(index, count, x)).toBeCloseTo(expected);
  });
});

describe('dragOffset', () => {
  const cases: [string, number, number, number, number][] = [
    ['middle car follows at DRAG_FOLLOW (left)', 1, 3, -100, -100 * DRAG_FOLLOW],
    ['middle car follows at DRAG_FOLLOW (right)', 1, 3, 100, 100 * DRAG_FOLLOW],
    ['first car toward neighbour follows normally', 0, 3, -100, -100 * DRAG_FOLLOW],
    ['first car past the end resists', 0, 3, 100, 100 * EDGE_FOLLOW],
    ['last car toward neighbour follows normally', 2, 3, 100, 100 * DRAG_FOLLOW],
    ['last car past the end resists', 2, 3, -100, -100 * EDGE_FOLLOW],
    ['single car resists both ways (left)', 0, 1, -100, -100 * EDGE_FOLLOW],
    ['single car resists both ways (right)', 0, 1, 100, 100 * EDGE_FOLLOW],
    ['zero stays zero', 0, 3, 0, 0],
  ];

  it.each(cases)('%s', (_name, index, count, x, expected) => {
    expect(dragOffset(index, count, x)).toBeCloseTo(expected);
  });
});
