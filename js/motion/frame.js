const tasks = new Set();

let frame = 0;
let lastTime = 0;

function loop(time) {
  const delta = lastTime ? time - lastTime : 16.67;
  lastTime = time;

  tasks.forEach((task) => {
    try {
      task(time, delta);
    } catch (error) {
      console.error("Motion frame task failed:", error);
    }
  });

  if (tasks.size > 0) {
    frame = requestAnimationFrame(loop);
  } else {
    frame = 0;
    lastTime = 0;
  }
}

/**
 * One rAF loop for the whole motion layer. Lenis and the telemetry rail share
 * it instead of starting competing loops.
 */
export function addFrameTask(task) {
  tasks.add(task);

  if (!frame) {
    lastTime = 0;
    frame = requestAnimationFrame(loop);
  }

  return () => {
    tasks.delete(task);

    if (tasks.size === 0 && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }
  };
}
