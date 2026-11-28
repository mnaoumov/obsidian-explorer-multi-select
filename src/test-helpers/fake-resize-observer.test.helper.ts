/**
 * @file
 *
 * The jsdom window has no `ResizeObserver`, which the selection mode uses to measure its action bar. This stand-in
 * records what it observes, so a test can fire a resize by hand.
 */

import { vi } from 'vitest';

/**
 * A `ResizeObserver` that only records its callback, its targets and whether it was disconnected.
 */
export class FakeResizeObserver {
  public readonly callback: ResizeObserverCallback;
  public isDisconnected = false;
  public readonly targets: Element[] = [];

  public constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    createdResizeObservers.push(this);
  }

  public disconnect(): void {
    this.isDisconnected = true;
  }

  public observe(target: Element): void {
    this.targets.push(target);
  }
}

const createdResizeObservers: FakeResizeObserver[] = [];

/**
 * Replaces the global `ResizeObserver` with {@link FakeResizeObserver}. Undo it with `vi.unstubAllGlobals()`.
 *
 * @returns The observers created from now on, in creation order.
 */
export function stubResizeObserver(): readonly FakeResizeObserver[] {
  createdResizeObservers.length = 0;
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  return createdResizeObservers;
}
