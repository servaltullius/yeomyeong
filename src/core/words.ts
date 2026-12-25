/** 0부터 9까지 읽은 소리에 받침이 있나. 0으로 끝난 수는 십, 백처럼 읽는다. */
const DIGITS = [true, true, false, true, false, false, true, true, true, false];
/** 끝 글자에 받침이 있나. 한글도 숫자도 아니면 없는 것으로 친다. */
const closed = (word: string): boolean => {
  const last = word.slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  return code >= 0 && code <= 11171 ? code % 28 > 0 : (DIGITS[Number.parseInt(last, 10)] ?? false);
};
/** 낱말 뒤에 받침에 맞는 '을'이나 '를'을 붙인다. */
export const object = (word: string): string => word + (closed(word) ? '을' : '를');
/** 낱말 뒤에 받침에 맞는 '이'나 '가'를 붙인다. */
export const subject = (word: string): string => word + (closed(word) ? '이' : '가');
/** 영어로 센다. 하나가 아니면 낱말 뒤에 s를 붙인다. */
export const many = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`;
/** 홀로 설 때 대문자로 시작하는 영어 구절을 문장 가운데에 잇는다. */
export const inner = (phrase: string): string => phrase.charAt(0).toLowerCase() + phrase.slice(1);
