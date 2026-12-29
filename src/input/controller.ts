import type { InputState } from '../sim/types.ts';

export class InputController {
  private held = new Set<string>();
  private queuedJump = false;
  private queuedInteract = false;
  private queuedToss = false;
  private onRestart?: () => void;
  private onPause?: () => void;
  private onMute?: () => void;
  private onSelectChamber?: (idx: number) => void;
  private onUnlockAudio?: () => void;

  constructor(callbacks: {
    onRestart?: () => void;
    onPause?: () => void;
    onMute?: () => void;
    onSelectChamber?: (idx: number) => void;
    onUnlockAudio?: () => void;
  }) {
    this.onRestart = callbacks.onRestart;
    this.onPause = callbacks.onPause;
    this.onMute = callbacks.onMute;
    this.onSelectChamber = callbacks.onSelectChamber;
    this.onUnlockAudio = callbacks.onUnlockAudio;
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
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
    };
    this.queuedJump = false;
    this.queuedInteract = false;
    this.queuedToss = false;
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
  };
}
