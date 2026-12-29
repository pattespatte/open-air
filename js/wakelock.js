/* ===========================================================================
   wakelock.js — Shared screen wake lock for the breathing timers.
   Holds the device awake while a breathing session runs (elevator, plane).
   Silent: if the API is unavailable or denied, breathing continues without it.
   =========================================================================== */

let sentinel = null;
let wanted = false;

function reacquire() {
  if (!wanted || document.hidden || sentinel) return;
  acquire();
}

async function acquire() {
  if (!('wakeLock' in navigator)) return;
  try {
    sentinel = await navigator.wakeLock.request('screen');
  } catch {
    return;
  }
  if (!wanted) {
    // The request resolved after release() was called — drop the lock.
    sentinel.release().catch(() => {});
    return;
  }
  sentinel.addEventListener('release', () => {
    sentinel = null;
  });
}

export async function requestWakeLock() {
  wanted = true;
  if (!sentinel) await acquire();
}

export function releaseWakeLock() {
  wanted = false;
  if (sentinel) {
    sentinel.release().catch(() => {});
    sentinel = null;
  }
}

document.addEventListener('visibilitychange', reacquire);
