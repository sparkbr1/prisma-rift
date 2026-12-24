import * as THREE from 'three';

/** A brief change of framing: `closer` is the share of the way to its subject, `turn` how much it looks at it */
export interface Shot {
  at: THREE.Vector3;
  closer: number;
  turn: number;
}

export interface CameraMoment {
  /** Seconds since the frame before, and since the page opened */
  dt: number;
  t: number;
  shake: number;
  shot: Shot | null;
  /** A finger is on the screen */
  held: boolean;
  /** Warnings on the floor: the whole arena has to be in view */
  danger: boolean;
  /** Reduced motion */
  still: boolean;
}

const EYE = new THREE.Vector3(0, 11.2, 18.8);
const LOOK = new THREE.Vector3(0, 0.55, 0.6);

/** From the middle of a hero to the tip of a wing or tail */
const HERO_REACH = 1.4;
/** Any farther and the end of the floor shows at the bottom */
const FARTHEST = -0.17;

/** On the team, up to `closest`; farther back when someone stands by the edge of a narrow screen */
export function wholeTeam(camera: THREE.PerspectiveCamera, team: readonly { x: number; z: number }[], closest: number): Shot {
  const at = new THREE.Vector3(0, 1, team.reduce((sum, spot) => sum + spot.z, 0) / Math.max(1, team.length));
  const ahead = at.clone().sub(EYE);
  const away = ahead.length();
  ahead.normalize();
  const widening = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
  const spare = team.map(({ x, z }) => new THREE.Vector3(0, 1, z).sub(EYE).dot(ahead) - (Math.abs(x) + HERO_REACH) / widening);
  return { at, closer: THREE.MathUtils.clamp(Math.min(...spare) / away, FARTHEST, closest), turn: 0.12 };
}

/** The battle's camera. What it shows is also what turns a touch into a place on the floor. */
export class StageCamera {
  private readonly eye = EYE.clone();
  private readonly look = LOOK.clone();
  private readonly toEye = new THREE.Vector3();
  private readonly toLook = new THREE.Vector3();

  frame(camera: THREE.Camera, { dt, t, shake, shot, held, danger, still }: CameraMoment): void {
    // Any move, even the shake, would slide the floor under the finger
    if (held) return;
    this.toEye.copy(EYE);
    this.toLook.copy(LOOK);
    if (still) {
      this.eye.copy(EYE);
      this.look.copy(LOOK);
    } else {
      const playing = shot && !danger ? shot : null;
      if (playing) {
        this.toLook.lerp(playing.at, playing.turn);
        this.toEye.lerp(playing.at, playing.closer);
      }
      this.toEye.x += Math.sin(t * 0.45) * 0.22;
      const ease = 1 - Math.exp(-dt * (danger ? 12 : playing ? 7 : 4));
      this.eye.lerp(this.toEye, ease);
      this.look.lerp(this.toLook, ease);
    }
    camera.position.copy(this.eye);
    if (shake > 0.2 && !still) {
      camera.position.x += (Math.random() - 0.5) * shake * 0.06;
      camera.position.y += (Math.random() - 0.5) * shake * 0.06;
    }
    camera.lookAt(this.look);
  }
}
