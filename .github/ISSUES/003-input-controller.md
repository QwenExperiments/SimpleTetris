---
name: Input Controller
about: Implement keyboard and touch input handling
title: '[MVP] Implement Input Controller with Keyboard & Touch Support'
labels: enhancement, mvp
assignees: ''
---

## User Story
As a player, I want responsive controls for moving and rotating pieces so that I can play the game smoothly on both desktop and mobile devices.

## Description
Create an input controller that handles keyboard events for desktop play and touch gestures for mobile play. The controller should be configurable and support key rebinding for accessibility and modding.

## Acceptance Criteria
- [ ] Implement keyboard event listeners for arrow keys
- [ ] Implement WASD key support as alternative
- [ ] Implement space bar for hard drop
- [ ] Implement shift/c for hold piece
- [ ] Implement P key for pause
- [ ] Implement touch controls for mobile (swipe left/right/down)
- [ ] Implement tap to rotate
- [ ] Implement long press for hard drop
- [ ] Implement two-finger tap for hold
- [ ] Create key binding configuration system
- [ ] Add input visual feedback (optional overlay showing pressed keys)
- [ ] Prevent default browser scrolling when playing
- [ ] Support key repeat with configurable delay and interval
- [ ] Implement input buffering for precise control

## Technical Requirements
- Create `InputController` class with clear interface
- Decouple input from game logic (command pattern)
- Support multiple input methods simultaneously
- Configurable key bindings via JSON config
- Touch gesture recognition library (or custom implementation)
- Prevent input lag (< 50ms response time)
- Handle focus/blur events (pause on window blur)
- Support gamepad API for future expansion

## Priority
**MVP** - Required for playable game

## Additional Context
Default key bindings:
- Left Arrow / A: Move left
- Right Arrow / D: Move right
- Down Arrow / S: Soft drop
- Up Arrow / W: Rotate clockwise
- Z: Rotate counter-clockwise
- Space: Hard drop
- C / Shift: Hold piece
- P: Pause/Resume

Configuration example:
```typescript
interface InputConfig {
  moveLeft: string[];
  moveRight: string[];
  softDrop: string[];
  rotateCW: string[];
  rotateCCW: string[];
  hardDrop: string[];
  hold: string[];
  pause: string[];
  keyRepeatDelay: number;
  keyRepeatInterval: number;
}
```
