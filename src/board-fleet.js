import { bikeCode, limeCode } from "./ride-code.js";
import { groundY } from "./motion.js";

// Every scooter and bike has one number in the whole room. A held one is
// with a rider, so it is neither drawn nor offered where it last stood.
export function boardFleet(scooters, grid) {
  const boards = new Map();
  const waiting = new Map();
  const add = (board, code) => {
    board.code = code;
    board.held = false;
    board.home = { x: board.x, z: board.z, angle: board.angle, y: board.y };
    boards.set(code, board);
  };
  scooters.forEach((board, i) => add(board, limeCode + i));
  function show(board, at) {
    const home = at === board.home;
    board.held = false;
    Object.assign(board, at);
    if (board.kind !== "bike") return grid.add(board);
    board.moved = !home;
    board.batch.userData.setParked?.(board.index, home);
  }
  function hold(code) {
    const board = boards.get(code);
    if (!board) return void waiting.set(code, () => hold(code));
    board.held = true;
    if (board.kind !== "bike") grid.remove(board);
    else board.batch.userData.setParked?.(board.index, false);
  }
  function parkAt(packet) {
    const [code, x, z, angle, y] = packet;
    const board = boards.get(code);
    if (board) show(board, { x, z, angle, y });
    else waiting.set(code, () => parkAt(packet));
  }
  function goHome(code) {
    const board = boards.get(code);
    if (board) show(board, board.home);
    else waiting.delete(code);
  }
  return {
    get: (code) => boards.get(code),
    hold,
    parkAt,
    goHome,
    bikes(list) {
      list.forEach((bike, i) => add(bike, bikeCode + i));
      for (const run of waiting.values()) run();
      waiting.clear();
    },
    nearest(p, bikes = []) {
      let found,
        best = 2.5 ** 2;
      for (const list of [grid.near(p), bikes])
        for (const board of list) {
          if (board.held) continue;
          const gap = (p.x - board.x) ** 2 + (p.z - board.z) ** 2;
          if (
            gap >= best ||
            Math.abs((board.y ?? groundY(board.x, board.z)) - p.y) >= 1.2
          )
            continue;
          found = board;
          best = gap;
        }
      return found;
    },
    reset(keep) {
      waiting.clear();
      for (const board of boards.values())
        if (
          board !== keep &&
          (board.held || board.x !== board.home.x || board.z !== board.home.z)
        )
          show(board, board.home);
    },
  };
}
