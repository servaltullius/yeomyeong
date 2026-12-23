// 부러진 시간. 재던 것이 한계를 넘으면 계기가 어긋난 여러 벌로 갈라졌다가 하나로 맞물린다.
// 갈라진 벌마다 다른 때를 가리킨다. 하나는 조금 전, 하나는 아직 오지 않은 때다.

/** 벌어지는 시간과, 끝에 맞물리는 시간(초). 천천히 다물다가 마지막에 철컥 닫힌다. */
const OPEN = 0.06;
const SHUT = 0.09;
/** 닫히기 직전까지 남아 있는 틈. */
const REST = 0.42;

export class Rift {
  private power = 0;
  private age = 0;
  private long = 0;

  /** 갈라진다. 이미 더 크게 벌어져 있으면 그대로 둔다. */
  open(power: number, seconds: number): void {
    if (this.wide > power) return;
    // 벌어진 데서 이어서 벌어진다. 닫혔다가 다시 열리는 것처럼 튀지 않는다
    this.age = (this.wide / power) * OPEN;
    this.power = power;
    this.long = seconds;
  }

  reset(): void {
    this.power = this.age = this.long = 0;
  }

  step(dt: number): void {
    this.age += dt;
  }

  /** 지금 벌어진 정도. 0이면 하나로 맞물려 있다. */
  get wide(): number {
    const { age, long, power } = this;
    if (age >= long) return 0;
    if (age < OPEN) return power * (1 - (1 - age / OPEN) ** 2);
    const shut = long - SHUT;
    if (age > shut) return power * REST * (1 - ((age - shut) / SHUT) ** 3);
    const k = (age - OPEN) / (shut - OPEN);
    return power * (1 - (1 - REST) * k * (2 - k));
  }
}
