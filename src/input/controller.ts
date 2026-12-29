import type { InputState } from '../sim/types.ts';

export class InputController {
  private held = new Set<string>();
  private queuedJump = false;
  private queuedInteract = false;
  private queuedToss = false;
  private queuedClick: { x: number; y: number } | null = null;
  private hoverScreen: { x: number; y: number } | null = null;
  private canvas: HTMLCanvasElement | null;
  private screenToWorld?: (clientX: number, clientY: number) => { x: number; y: number };
  private onRestart?: () => void;
  private onPause?: () => void;
  private onMute?: () => void;
  private onSelectChamber?: (idx: number) => void;
  private onUnlockAudio?: () => void;

  constructor(callbacks: {
    canvas?: HTMLCanvasElement;
    screenToWorld?: (clientX: number, clientY: number) => { x: number; y: number };
    onRestart?: () => void;
    onPause?: () => void;
    onMute?: () => void;
    onSelectChamber?: (idx: number) => void;
    onUnlockAudio?: () => void;
  }) {
    this.canvas = callbacks.canvas ?? null;
    this.screenToWorld = callbacks.screenToWorld;
    this.onRestart = callbacks.onRestart;
    this.onPause = callbacks.onPause;
    this.onMute = callbacks.onMute;
    this.onSelectChamber = callbacks.onSelectChamber;
    this.onUnlockAudio = callbacks.onUnlockAudio;

    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    if (this.canvas) {
      this.canvas.addEventListener('mousemove', this.handleMouseMove);
      this.canvas.addEventListener('mousedown', this.handleMouseDown);
      this.canvas.addEventListener('mouseleave', this.handleMouseLeave);
    }
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    if (this.canvas) {
      this.canvas.removeEventListener('mousemove', this.handleMouseMove);
      this.canvas.removeEventListener('mousedown', this.handleMouseDown);
      this.canvas.removeEventListener('mouseleave', this.handleMouseLeave);
    }
  }

  public getHoverWorld(): { x: number; y: number } | null {
    if (!this.hoverScreen || !this.screenToWorld) return null;
    return this.screenToWorld(this.hoverScreen.x, this.hoverScreen.y);
  }

  public poll(): InputState {
    const state: InputState = {
      up: this.held.has('KeyW') || this.held.has('ArrowUp'),
      down: this.held.has('KeyS') || this.held.has('ArrowDown'),
      left: this.held.has('KeyA') || this.held.has('ArrowLeft'),
      right: this.held.has('KeyD') || this.held.has('ArrowRight'),
      jumpPressed: this.queuedJump,
      interactPressed: this.queuedInteract,
      tossPressed: this.queuedToss,
      clickWorldX: this.queuedClick?.x ?? null,
      clickWorldY: this.queuedClick?.y ?? null,
    };
    this.queuedJump = false;
    this.queuedInteract = false;
    this.queuedToss = false;
    this.queuedClick = null;
    return state;
  }

  public triggerJump(): void {
    this.queuedJump = true;
  }

  public triggerInteract(): void {
    this.queuedInteract = true;
  }

  public triggerToss(): void {
    this.queuedToss = true;
  }

  private handleMouseMove = (e: MouseEvent): void => {
    this.hoverScreen = { x: e.clientX, y: e.clientY };
  };

  private handleMouseLeave = (): void => {
    this.hoverScreen = null;
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (e.button !== 0 || !this.screenToWorld) return;
    this.onUnlockAudio?.();
    const world = this.screenToWorld(e.clientX, e.clientY);
    this.queuedClick = world;
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.onUnlockAudio?.();
    const code = e.code;

    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    if (!this.held.has(code)) {
      if (code === 'Space') {
        this.queuedJump = true;
      } else if (code === 'KeyE' || code === 'Enter') {
        this.queuedInteract = true;
      } else if (code === 'KeyQ' || code === 'KeyF' || code === 'ShiftLeft' || code === 'ShiftRight') {
        this.queuedToss = true;
      } else if (code === 'KeyR') {
        this.onRestart?.();
      } else if (code === 'KeyP' || code === 'Escape') {
        this.onPause?.();
      } else if (code === 'KeyM') {
        this.onMute?.();
      } else if (code >= 'Digit1' && code <= 'Digit5') {
        this.onSelectChamber?.(Number(code.slice(5)) - 1);
      }
    }

    this.held.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.held.delete(e.code);
  };

  private handleBlur = (): void => {
    this.held.clear();
    this.hoverScreen = null;
  };
}
