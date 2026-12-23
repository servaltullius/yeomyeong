// 공개되는 소스와 배포본에 있으면 안 되는 글을 찾는다. 혼자 쓰는 판(private)의 이름은 다른 회사의 것이다.

/** 이름 뒤에 붙을 수 있는 말. '시험 날이'는 '시험 날'이지만 '시험 날짜'는 아니다. */
const TAIL = '(?![가-힣])|(?:들|은|는|이|가|을|를|의|와|과|도|만|에|에서|에게|로|으로|부터|까지|마다|처럼|보다|이다)(?![가-힣])';

/** 걸린 글의 앞뒤로 함께 보여 줄 글자 수. */
const NEAR = 16;

/** 이름표에 든 글을 모두 꺼낸다. */
const texts = (of: unknown): string[] => (typeof of === 'string' ? [of] : of && typeof of === 'object' ? Object.values(of).flatMap(texts) : []);

/** 두 이름표를 견주어 저쪽에만 있는 글을 고른다. 짧은 글은 다른 말의 한 토막일 수 있어 뺀다. */
export function onlyTheirs(theirs: unknown, ours: unknown): string[] {
  const own = texts(ours).join('\n');
  return [...new Set(texts(theirs))].filter((t) => [...t].length >= 4 && !own.includes(t));
}

/** text에서 고유한 이름(names)이나 막을 글(banned)을 하나 찾아 앞뒤와 함께 돌려준다. 없으면 null이다. */
export function leaked(text: string, names: RegExp, banned: readonly string[]): string | null {
  const found = names.exec(text) ?? banned.reduce<RegExpExecArray | null>((hit, t) => hit ?? (text.includes(t) ? new RegExp(`(?<![가-힣])${t.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')}(?:${TAIL})`).exec(text) : null), null);
  return found && text.slice(Math.max(found.index - NEAR, 0), found.index + found[0].length + NEAR).replace(/\s+/g, ' ');
}
