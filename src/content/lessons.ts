// 챕터별 학습 내용. 모두 자체 제작이며 학교 수업 자료가 아니다.
// 구성: 목표 문제 → 수학적 정의 → 손으로 할 때의 불편 → 필요한 Python 개념 → 예제 → 흔한 오류와 수정.

export interface Lesson {
  /** 예상 소요 시간(분). 자체 추정치. */
  minutes: number;
  /** 이 챕터가 풀려는 대표 문제 */
  target: string;
  /** 수학적 정의·가정·입출력 */
  definition: string[];
  /** 직접 계산해 볼 때 생기는 불편 → 개념이 필요한 이유 */
  friction: string;
  /** steps 가 있으면 text 대신 번호 붙은 순서로 보여 준다. */
  points: { term: string; text: string; steps?: string[]; /** figures.tsx 의 FIGURES 키 */ figure?: string }[];
  example: { caption: string; code: string };
  pitfall: { title: string; wrong: string; why: string; fix: string };
  checklist?: string[];
}

export const LESSONS: Record<string, Lesson> = {
  CH01: {
    minutes: 30,
    target: '시·분·초로 주어진 시간을 초 단위의 정수 하나로 바꾸고, 반대로 초를 시·분·초로 되돌린다.',
    definition: [
      'T = 3600h + 60m + s (h, m, s 는 음이 아닌 정수)',
      '역변환: h = ⌊T / 3600⌋, m = ⌊(T mod 3600) / 60⌋, s = T mod 60',
      '정수 나눗셈의 정의: a = b·q + r, 0 ≤ r < b (b > 0) 일 때 q = a // b, r = a % b',
    ],
    friction: '같은 계산을 값만 바꿔 여러 번 하려면 중간 결과에 이름을 붙여 두어야 한다. 값에 이름을 붙이는 것을 연결(binding)이라고 한다.',
    points: [
      {
        term: '식과 문장 (expression / statement)',
        text: '',
        figure: 'expr-statement',
        steps: [
          '식(expression)은 계산하면 값 하나가 나오는 것이다. 예: 3 + 4, T // 60, 7',
          'Python 은 식을 만나면 먼저 계산해서 값 하나로 바꾼다. 3 + 4 는 7 이 된다. (이 계산을 "평가한다" 고 부른다.)',
          'x = 3 + 4 를 만나면 ① 오른쪽 식을 계산해 7 을 만들고 ② 이름 x 를 그 7 에 연결한다.',
          '이렇게 "무엇을 해라" 라고 시키는 한 줄을 문장(statement)이라고 한다. x = 3 + 4 줄 전체가 문장이다. (= 기호 하나가 문장인 것은 아니다.)',
          '정리: 식은 값이 "나오는" 것, 문장은 일을 "시키는" 것. x = 3 + 4 에서 3 + 4 는 식이고, 줄 전체는 문장이다.',
        ],
      },
      {
        term: '이름과 연결 (name / binding)',
        text: '',
        figure: 'binding',
        steps: [
          'x = 7 은 "x 라는 상자에 7 을 넣는다" 보다 "7 에 x 라는 이름표를 붙인다" 로 생각하면 정확하다.',
          '이름표를 붙이는 일을 연결(binding)이라고 한다.',
          'x = 7 다음에 x = 10 을 하면, 이름표 x 를 7 에서 떼어 10 에 다시 붙인다. 7 이 10 으로 변하는 것이 아니다.',
          'y = x 는 x 가 붙어 있는 값에 이름표 y 를 하나 더 붙인다. 그 뒤에 x 를 다른 값에 붙여도 y 는 그대로다.',
        ],
      },
      {
        term: '정수와 실수 (int / float)',
        text: '',
        figure: 'division',
        steps: [
          '소수점이 없는 수는 정수(int), 소수점이 있는 수는 실수(float)다. 3 은 int, 3.0 은 float.',
          '/ 는 나눗셈이고 결과는 항상 실수다. 7 / 2 → 3.5, 6 / 2 → 3.0 (3 이 아니다).',
          '// 는 몫만 구한다. 7 // 2 → 3',
          '% 는 나머지만 구한다. 7 % 2 → 1',
          '** 는 거듭제곱이다. 2 ** 3 → 8',
          '개수처럼 정수여야 하는 답에는 / 대신 // 를 쓴다.',
        ],
      },
      {
        term: '계산 순서 (연산 우선순위)',
        text: '',
        figure: 'precedence',
        steps: [
          '수학처럼 곱셈·나눗셈을 덧셈·뺄셈보다 먼저 한다.',
          '순서: ① ** (거듭제곱) → ② 앞에 붙는 - (음수 부호) → ③ *, /, //, % → ④ +, -',
          '주의: -3 ** 2 는 9 가 아니라 -9 다. 거듭제곱을 먼저 하고 그다음 - 를 붙이기 때문이다. 9 를 원하면 (-3) ** 2 로 쓴다.',
          '헷갈리면 괄호를 친다. 괄호 안이 항상 먼저 계산된다.',
        ],
      },
      {
        term: '입력과 출력 (input / print)',
        text: '',
        figure: 'input-output',
        steps: [
          'input() 은 키보드로 입력받은 것을 돌려준다. 숫자를 쳐도 항상 글자(str)로 온다.',
          '숫자로 계산하려면 int(...) 로 바꿔야 한다. 예: n = int(input())',
          'print(...) 는 값을 화면에 보여 준다.',
          'PT 문제는 대개 input 과 print 를 쓰지 않는다. 값은 함수의 괄호 안 이름(parameter)으로 받고, 답은 return 으로 돌려준다. (2장에서 배운다.)',
        ],
      },
    ],
    example: {
      caption: '초를 시·분·초로 분해',
      code: 'T = 3723\nh = T // 3600          # 1\nrest = T % 3600        # 123\nm = rest // 60         # 2\ns = rest % 60          # 3\nprint(h, m, s)         # 1 2 3',
    },
    pitfall: {
      title: '/ 와 // 의 혼동',
      wrong: 'boxes = (a + b - 1) / b      # 10, 3 → 4.0 (float)',
      why: '개수처럼 정수여야 하는 값에 / 를 쓰면 float 가 된다. 값이 같아 보여도 타입이 다르고, 큰 수에서는 정밀도 문제도 생긴다.',
      fix: 'boxes = (a + b - 1) // b     # 10, 3 → 4 (int)',
    },
  },
  CH02: {
    minutes: 30,
    target: '수학의 함수 f(t) = t² + 1 을 Python 함수로 정의하고, 합성 f(f(x)) 를 계산한다.',
    definition: [
      '함수는 입력(정의역)과 출력(공역)의 대응이다. 계약(contract) = 입력의 조건 + 반환값의 의미와 타입.',
      '합성: (f∘f)(x) = f(f(x)). 안쪽 호출의 값이 먼저 정해져야 바깥 호출을 할 수 있다.',
    ],
    friction: '같은 식을 여러 곳에 복사하면 한 군데만 고쳐도 틀린다. 식에 이름을 붙여 한 번만 정의한다.',
    points: [
      {
        term: '받는 이름과 넘기는 값 (parameter / argument)',
        text: '',
        figure: 'param-arg',
        steps: [
          '함수는 "값을 받아서 계산하고 결과를 돌려주는 것" 에 이름을 붙인 것이다. 수학의 f(t) = t² + 1 과 같다.',
          'def f(t): 에서 괄호 안의 t 는 "나중에 값이 들어올 자리" 의 이름이다. 이것을 parameter 라고 한다.',
          'f(5) 처럼 함수를 쓰는 것을 호출이라고 한다. 이때 넘기는 실제 값 5 를 argument 라고 한다.',
          '호출하면 이름 t 가 값 5 에 연결된다. 1장의 t = 5 와 같은 일이 자동으로 일어난다.',
          '정리: parameter 는 정의에 쓴 이름, argument 는 호출할 때 넘긴 값.',
        ],
      },
      {
        term: '함수의 작업 공간 (frame / local)',
        text: '',
        figure: 'frames',
        steps: [
          '함수를 호출할 때마다 그 호출만을 위한 작업 공간이 새로 생긴다. 이것을 frame 이라고 한다.',
          '함수 안에서 만든 이름(t, inner 등)은 그 작업 공간 안에만 있다. 이런 이름을 local 이라고 한다.',
          '함수가 끝나면 작업 공간은 통째로 사라진다. 안에 있던 이름도 함께 사라진다.',
          '그래서 같은 함수를 두 번 호출해도 서로의 이름이 섞이지 않는다. 첫 번째 호출의 t 와 두 번째 호출의 t 는 다른 것이다.',
          '함수 안에서 함수를 부르면 안쪽 함수가 먼저 끝나야 바깥 함수가 다음 줄로 넘어간다.',
        ],
      },
      {
        term: '값 돌려주기 (return)',
        text: '',
        figure: 'return-value',
        steps: [
          'return 식 은 식을 계산한 값을 함수를 호출한 자리로 돌려준다.',
          '그래서 f(3) + 1 에서 f(3) 은 돌려받은 값 10 으로 바뀌고, 전체는 11 이 된다.',
          'return 을 만나면 함수는 그 자리에서 바로 끝난다. 그 아래 줄은 실행되지 않는다.',
          'return 없이 함수가 끝나면 "값이 없음" 을 뜻하는 None 이 돌려진다.',
        ],
      },
      {
        term: 'print 와 return 은 다르다',
        text: '',
        figure: 'print-vs-return',
        steps: [
          'print 는 값을 화면에 보여 주기만 한다. 호출한 쪽에 값을 돌려주지는 않는다.',
          'return 은 값을 호출한 쪽에 돌려준다. 화면에는 아무것도 보이지 않는다.',
          '문제가 "값을 반환하라(return)" 고 하면 반드시 return 을 써야 한다.',
          'return 자리에 print 를 쓰면 화면에는 답이 보여도 돌려주는 값은 None 이라서 오답이 된다.',
        ],
      },
      {
        term: '들여쓰기 (indentation)',
        text: '',
        figure: 'indentation',
        steps: [
          'def f(t): 줄은 반드시 콜론(:)으로 끝난다.',
          '그 아래에 공백 4칸을 들여 쓴 줄들이 함수의 몸체다. 들여쓰기가 "여기까지가 함수 안" 이라는 표시다.',
          '들여쓰기를 멈춘 줄부터는 함수 밖이다.',
          '손코딩에서는 줄 앞에 세로선을 그어 깊이를 맞추면 실수가 줄어든다.',
        ],
      },
    ],
    example: {
      caption: '보조 함수와 중첩 호출',
      code: 'def f(t):\n    return t * t + 1\n\ndef twice(x):\n    inner = f(x)       # 안쪽 호출 먼저\n    return f(inner)\n\ntwice(2)               # f(2) = 5, f(5) = 26',
    },
    pitfall: {
      title: 'return 누락',
      wrong: 'def area(w, h):\n    result = w * h         # 계산만 하고 돌려주지 않는다',
      why: '몸체가 끝나면 None 이 반환된다. area(2, 3) + 1 은 TypeError 가 된다.',
      fix: 'def area(w, h):\n    return w * h',
    },
  },
  CH03: {
    minutes: 30,
    target: '구간별로 정의된 함수(piecewise function)와, 두 구간의 위치 관계 분류.',
    definition: [
      '경우 나누기: 정의역을 서로 겹치지 않고 빠짐없는 경우들로 분할한다 (mutually exclusive, collectively exhaustive).',
      '각 경계값이 정확히 어느 경우에 속하는지 정한다: x < 0 / 0 ≤ x < 3 / x ≥ 3 에서 0 과 3 의 소속.',
    ],
    friction: '경우가 3개 이상이면 조건을 독립된 if 로 나열할 때 겹치거나 빠지는 값이 생기기 쉽다. if / elif / else 는 "위에서부터 처음 참인 하나" 만 실행해 분할을 보장한다.',
    points: [
      {
        term: '비교하기 (comparison)',
        text: '',
        figure: 'comparison',
        steps: [
          '두 값을 비교하면 결과는 True(참) 아니면 False(거짓) 둘 중 하나다. 이 두 값을 bool 이라고 한다.',
          '비교 기호: < (작다), <= (작거나 같다), > (크다), >= (크거나 같다), == (같다), != (다르다).',
          '주의: = 는 "이름을 값에 연결하라" 는 뜻이고(1장), == 는 "둘이 같은가?" 라는 질문이다. 조건에는 == 를 쓴다.',
          '<= 와 >= 는 기호 순서가 정해져 있다. =< 나 => 로 쓰면 오류다.',
        ],
      },
      {
        term: '갈래 나누기 (if / elif / else)',
        text: '',
        figure: 'if-elif',
        steps: [
          'if 조건: 은 조건이 True 일 때만 그 아래 들여 쓴 줄을 실행한다.',
          'elif 조건: 은 "위의 조건이 모두 False 였다면, 이 조건을 검사해라" 라는 뜻이다. (else if 의 줄임말)',
          'else: 는 "위의 조건이 모두 False 였다면 무조건 여기" 라는 뜻이다. 조건을 쓰지 않는다.',
          'Python 은 위에서부터 차례로 검사하다가 처음 True 가 나온 갈래 하나만 실행하고, 나머지는 검사하지도 않는다.',
          '그래서 if x < 0 다음의 elif x < 3 은 이미 "x 는 0 이상" 이 보장된 상태다. 즉 0 이상이면서 3 미만을 뜻한다.',
          'if, elif, else 줄은 모두 콜론(:)으로 끝난다.',
        ],
      },
      {
        term: '조건 안의 조건 (nested if)',
        text: '',
        figure: 'nested-if',
        steps: [
          'if 의 몸체 안에 또 if 를 쓸 수 있다. 이것을 중첩(nested)이라고 한다.',
          '안쪽 if 는 바깥 조건이 True 일 때만 검사된다. 바깥이 False 면 안쪽은 건너뛴다.',
          '안쪽 if 는 한 단계 더 들여 쓴다(공백 8칸). 들여쓰기 깊이가 "어느 조건 안에 있는지" 를 나타낸다.',
          '중첩이 깊어지면 읽기 어렵다. elif 로 펼칠 수 있으면 펼치는 편이 실수가 적다.',
        ],
      },
      {
        term: '갈래마다 return 하기 (multiple returns)',
        text: '',
        figure: 'multi-return',
        steps: [
          '함수 안에서는 갈래마다 바로 return 할 수 있다.',
          'return 을 만나면 함수가 끝나므로(2장), 그 아래 줄은 "위의 경우가 아닐 때" 만 실행된다.',
          '꼭 확인할 것: 어떤 값이 들어와도 return 에 닿는가? 닿지 않는 길이 있으면 그때는 None 이 돌려진다.',
          '마지막을 else 로 끝내면 빠지는 경우가 없어서 안전하다.',
        ],
      },
      {
        term: '경계값으로 확인하기',
        text: '',
        figure: 'boundary',
        steps: [
          '조건문에서 가장 많이 틀리는 곳은 경계다. < 로 써야 할 곳에 <= 를 쓰는 식의 실수다.',
          '경계가 3 이라면 세 값을 넣어 본다: 바로 아래(2), 경계(3), 바로 위(4).',
          '< 와 <= 는 경계값 3 에서만 결과가 다르다. 그래서 3 을 넣어 봐야 틀린 것을 찾을 수 있다.',
          '문제에 "이상", "초과", "이하", "미만" 이 나오면 밑줄을 긋고 경계가 포함되는지부터 정한다.',
        ],
      },
    ],
    example: {
      caption: '절댓값 구간 분류',
      code: 'def band(x):\n    if x < -1:\n        return -1\n    elif x <= 1:        # 여기서는 x >= -1 이 보장된다\n        return 0\n    else:\n        return 1',
    },
    pitfall: {
      title: '독립된 if 의 연쇄',
      wrong: 'if x < 3:\n    y = 1\nif x < 10:\n    y = 2          # x = 1 일 때도 실행되어 y 를 덮어쓴다',
      why: '두 if 는 서로 무관하게 각각 검사된다. 배타적인 경우 나누기가 아니다.',
      fix: 'if x < 3:\n    y = 1\nelif x < 10:\n    y = 2',
    },
  },
  CH04: {
    minutes: 30,
    target: '"n 이 a, b 중 정확히 하나로만 나누어 떨어진다" 같은 복합 조건을 참/거짓을 반환하는 함수로 만든다.',
    definition: [
      'predicate: 입력에 대해 True 또는 False 를 돌려주는 함수 P(x).',
      '논리 연산: P ∧ Q (and), P ∨ Q (or), ¬P (not). 배타적 논리합 P ⊕ Q 는 P != Q.',
      'De Morgan: ¬(P ∧ Q) = ¬P ∨ ¬Q, ¬(P ∨ Q) = ¬P ∧ ¬Q.',
    ],
    friction: '긴 조건을 한 줄에 쓰면 검증하기 어렵다. 부분 조건에 이름을 붙여 분해하면 진리표로 하나씩 확인할 수 있다.',
    points: [
      {
        term: '조건을 바로 돌려주기 (boolean return)',
        text: '',
        figure: 'bool-return',
        steps: [
          'True 나 False 를 돌려주는 함수를 Boolean 함수라고 한다. 이름은 보통 is_even 처럼 질문 형태로 짓는다.',
          'n % 2 == 0 같은 비교는 계산하면 그 자체가 True 또는 False 다(3장).',
          '그래서 if 조건: return True / else: return False 로 길게 쓸 필요가 없다. return 조건 한 줄이면 같은 뜻이다.',
          '조건이 길면 부분마다 이름을 붙인다. 예: inside = ..., first = ..., 그리고 return inside and first.',
        ],
      },
      {
        term: 'and, or, not',
        text: '',
        figure: 'short-circuit',
        steps: [
          'A and B 는 둘 다 True 일 때만 True 다.',
          'A or B 는 둘 중 하나라도 True 면 True 다.',
          'not A 는 True 와 False 를 뒤집는다.',
          'Python 은 왼쪽부터 계산하다가 결과가 정해지면 멈춘다. A and B 에서 A 가 False 면 B 는 계산하지 않는다. (short circuit 이라고 부른다.)',
          'A or B 에서는 A 가 True 면 B 를 계산하지 않는다.',
          '그래서 "0 으로 나누지 않는지" 같은 안전 검사를 왼쪽에 둔다.',
        ],
      },
      {
        term: '계산 순서: not → and → or',
        text: '',
        figure: 'bool-precedence',
        steps: [
          '셋이 섞여 있으면 not 을 가장 먼저, 그다음 and, 마지막에 or 를 계산한다.',
          'a or b and c 는 a or (b and c) 로 읽힌다. 왼쪽부터 차례로 읽히는 것이 아니다.',
          '(a or b) and c 를 뜻했다면 반드시 괄호를 쳐야 한다.',
          '헷갈리면 괄호를 친다. 괄호는 많아도 틀리지 않는다.',
        ],
      },
      {
        term: '흔한 실수: x == 1 or 2',
        text: '',
        figure: 'or-mistake',
        steps: [
          '"x 가 1 또는 2" 를 x == 1 or 2 로 쓰면 틀린다.',
          'Python 은 이것을 (x == 1) or 2 로 읽는다. 뒤의 2 는 비교가 아니라 그냥 수 2 다.',
          '0 이 아닌 수는 조건 자리에서 참으로 취급된다. 그래서 이 식은 x 가 무엇이든 항상 참이 된다.',
          '옳게 쓰려면 비교를 양쪽에 모두 쓴다: x == 1 or x == 2.',
        ],
      },
    ],
    example: {
      caption: '부분 조건에 이름 붙이기',
      code: 'def in_first_quadrant_disk(x, y, r):\n    inside = x * x + y * y <= r * r\n    first = x > 0 and y > 0\n    return inside and first',
    },
    pitfall: {
      title: '불필요한 if 와 == True',
      wrong: 'if (n % 2 == 0) == True:\n    return True\nelse:\n    return False',
      why: '틀리지는 않지만 길고, 분기에서 True/False 를 뒤집어 쓰는 실수가 생긴다.',
      fix: 'return n % 2 == 0',
    },
  },
  CH05: {
    minutes: 60,
    target: '길이가 정해진 수열 (v₀, v₁, …, vₙ₋₁) 에서 특정 위치의 값을 읽고, 이웃한 항의 관계를 조사한다.',
    definition: ['리스트 values 는 유한 수열 v₀, …, vₙ₋₁ 의 표현이다. n = len(values), vᵢ = values[i], 0 ≤ i ≤ n−1.', '이웃한 쌍 (vᵢ, vᵢ₊₁) 은 i = 0, …, n−2 에 대해 n−1 개 존재한다 (n ≥ 1).'],
    friction: '원소마다 변수 a0, a1, a2… 를 따로 만들면 개수가 바뀔 때마다 코드를 고쳐야 한다. 인덱스로 위치를 계산한다.',
    points: [
      {
        term: '칸 번호 (index)',
        text: '',
        figure: 'list-index',
        steps: [
          '리스트는 값을 순서대로 늘어놓은 것이다. 예: values = [7, 2, 9, 4]',
          '각 칸에는 번호가 있고, 이 번호를 인덱스(index)라고 한다. 번호는 1 이 아니라 0 부터 시작한다.',
          'values[0] 은 첫 칸의 값 7, values[2] 는 셋째 칸의 값 9 다.',
          '칸이 4 개면 번호는 0, 1, 2, 3 이다. 마지막 번호는 개수보다 1 작다.',
          '없는 번호를 쓰면(values[4]) IndexError 라는 오류가 난다.',
        ],
      },
      {
        term: '길이 (len)',
        text: '',
        steps: [
          'len(values) 는 칸의 개수를 알려 준다. [7, 2, 9, 4] 의 길이는 4 다.',
          '마지막 칸의 번호는 항상 len(values) - 1 이다.',
          '빈 리스트 [] 의 길이는 0 이다. 칸이 하나도 없으므로 values[0] 도 오류다.',
        ],
      },
      {
        term: '칸의 값 바꾸기 (mutation)',
        text: '',
        figure: 'list-mutation',
        steps: [
          'values[i] = x 는 i 번 칸의 값을 x 로 바꾼다.',
          '이것은 이름표를 옮기는 것(1장)과 다르다. 리스트 자체의 내용이 바뀐다.',
          'b = a 는 리스트를 복사하지 않는다. 같은 리스트에 이름표 b 를 하나 더 붙일 뿐이다.',
          '그래서 b[0] = 99 를 하면 a[0] 도 99 로 보인다. 리스트는 하나뿐이기 때문이다.',
        ],
      },
      {
        term: '번호로 차례차례 보기: range(len(values))',
        text: '',
        figure: 'first-drop',
        steps: [
          'range(n) 은 0, 1, 2, …, n-1 을 차례로 낸다. n 은 포함되지 않는다.',
          'for i in range(len(values)): 라고 쓰면 i 가 모든 칸 번호를 차례로 지나간다.',
          '이웃한 두 칸 values[i] 와 values[i + 1] 을 비교할 때는 주의한다. i 가 마지막 번호면 i + 1 은 범위 밖이다.',
          '그래서 이웃을 볼 때는 range(len(values) - 1) 로 한 칸 덜 간다.',
        ],
      },
      {
        term: '빈 리스트일 때',
        text: '',
        steps: [
          '문제가 빈 리스트 [] 도 입력으로 허용하는지 먼저 확인한다.',
          '빈 리스트면 for 의 몸체는 한 번도 실행되지 않는다. 그때 무엇을 돌려줄지 정해 두어야 한다.',
          '위 그림에서 "[ ] 빈 리스트" 를 눌러 몸체가 0번 실행되는 것을 확인하자.',
        ],
      },
    ],
    example: {
      caption: '이웃한 항의 차 중 최초의 음수 위치',
      code: 'def first_drop(values):\n    for i in range(len(values) - 1):    # i+1 <= n-1\n        if values[i + 1] < values[i]:\n            return i + 1\n    return -1',
    },
    pitfall: {
      title: '이웃 접근의 범위 초과',
      wrong: 'for i in range(len(values)):\n    if values[i] == values[i + 1]:    # i = n-1 일 때 values[n]',
      why: '마지막 반복에서 i + 1 = n 이 되어 IndexError. 빈 리스트에서는 우연히 통과해 발견이 늦어진다.',
      fix: 'for i in range(len(values) - 1):\n    if values[i] == values[i + 1]:',
    },
  },
  CH06: {
    minutes: 60,
    target: '수열의 최댓값 max{v₀, …, vₙ₋₁} 과 그 위치를, 내장 함수 없이 한 번의 순회로 구한다.',
    definition: [
      'M = max{v₀, …, vₙ₋₁}: 모든 i 에 대해 M ≥ vᵢ 이고, 어떤 k 에 대해 M = vₖ.',
      '점화 관계: Mₖ = max(Mₖ₋₁, vₖ), M₀ = v₀. 여기서 Mₖ 는 앞의 k+1 개 항의 최댓값.',
      '빈 수열의 최댓값은 정의되지 않는다 → 계약에서 제외하거나 별도 반환값을 정한다.',
    ],
    friction: '사람은 한눈에 가장 큰 수를 찾지만, 원소가 1000개면 "지금까지 본 것 중 가장 큰 값" 하나만 기억하며 차례로 비교해야 한다.',
    points: [
      {
        term: 'range(start, stop)',
        text: '',
        figure: 'range',
        steps: [
          'range(start, stop) 은 start 부터 시작해서 stop 바로 앞까지 낸다.',
          'start 는 포함되고 stop 은 포함되지 않는다. range(1, 5) 는 1, 2, 3, 4 다.',
          'range(1, len(values)) 는 1 번 칸부터 마지막 칸까지의 번호다. 0 번 칸을 건너뛸 때 쓴다.',
          '"1 이상 n 이하" 는 range(1, n + 1) 이다. + 1 을 빼먹는 실수가 아주 흔하다.',
        ],
      },
      {
        term: '가장 큰 값 찾기 (최댓값 패턴)',
        text: '',
        figure: 'max-scan',
        steps: [
          '사람은 한눈에 가장 큰 수를 찾지만, 컴퓨터는 한 번에 두 값만 비교할 수 있다.',
          '그래서 "지금까지 본 것 중 가장 큰 값" 하나만 best 에 기억하며 앞에서부터 차례로 본다.',
          '새 칸의 값이 best 보다 크면 best 를 그 값으로 바꾼다. 아니면 그대로 둔다.',
          '매번 반복을 시작할 때 "best 는 이미 본 칸들 중 최댓값" 이라는 사실이 항상 참이다. 이렇게 반복 내내 지켜지는 사실을 invariant 라고 한다.',
          '모든 칸을 다 봤다면, 그 사실에 의해 best 는 전체의 최댓값이다.',
          '가장 작은 값을 찾으려면 > 를 < 로 바꾸기만 하면 된다.',
        ],
      },
      {
        term: '시작 값 정하기 (초기화)',
        text: '',
        figure: 'max-init',
        steps: [
          'best 를 처음에 무엇으로 둘지가 중요하다.',
          'best = 0 으로 시작하면 음수만 있는 리스트에서 틀린다. 리스트에 없는 0 이 답으로 나온다.',
          '안전한 방법은 best = values[0], 즉 첫 칸의 값으로 시작하는 것이다.',
          '그러면 반복은 1 번 칸부터 하면 된다: range(1, len(values)).',
        ],
      },
      {
        term: '더해 나가기 (+=)',
        text: '',
        figure: 'sum',
        steps: [
          'total += x 는 total = total + x 를 줄여 쓴 것이다. "total 에 x 를 더해서 다시 total 이라고 부른다" 는 뜻이다.',
          '합을 구할 때는 total = 0 으로 시작해서 값을 하나씩 더해 나간다.',
          '같은 모양으로 -= (빼기), *= (곱하기)도 있다.',
          'for x in values: 는 번호 없이 값을 바로 하나씩 꺼낸다. 번호가 필요 없을 때 쓴다.',
        ],
      },
      {
        term: '같은 값이 여러 번 나올 때 (동률)',
        text: '',
        figure: 'argmax-tie',
        steps: [
          '가장 큰 값이 있는 "위치" 를 구할 때, 같은 최댓값이 두 번 나오면 어느 위치를 답할지 정해야 한다.',
          '> 로 비교하면 같은 값은 무시하므로 처음 나온 위치가 남는다.',
          '>= 로 비교하면 같은 값에서도 바꾸므로 마지막에 나온 위치가 남는다.',
          '문제가 "처음" 을 묻는지 "마지막" 을 묻는지 확인하고 기호를 고른다.',
        ],
      },
    ],
    example: {
      caption: '최댓값이 마지막으로 나타난 위치',
      code: 'def last_argmax(values):\n    best_i = 0\n    for i in range(1, len(values)):\n        if values[i] >= values[best_i]:    # 동률이면 뒤쪽으로 갱신\n            best_i = i\n    return best_i',
    },
    pitfall: {
      title: 'best = 0 초기화',
      wrong: 'best = 0\nfor v in values:\n    if v > best:\n        best = v          # [-3, -5] 에서 0 을 반환',
      why: '0 은 리스트에 없는 값이다. 모든 원소가 음수면 한 번도 갱신되지 않는다.',
      fix: 'best = values[0]\nfor i in range(1, len(values)):\n    if values[i] > best:\n        best = values[i]',
    },
  },
  CH07: {
    minutes: 60,
    target: '집합 { x ∈ S : P(x) } 의 원소 수를 센다. 예: 1 이상 n 이하에서 k 의 배수의 개수, n 의 양의 약수의 개수.',
    definition: ['count = |{ x ∈ S : P(x) }| = Σ_{x ∈ S} [P(x)]  ([·] 는 참이면 1, 거짓이면 0)', '약수의 개수: d(n) = |{ d : 1 ≤ d ≤ n, n mod d = 0 }|'],
    friction: '공식이 없는 조건(예: 양쪽 이웃보다 큰 원소)은 하나씩 검사하며 세는 수밖에 없다.',
    points: [
      {
        term: '개수 세기 (counter 패턴)',
        text: '',
        figure: 'counter',
        steps: [
          '"조건에 맞는 것이 몇 개인가" 를 구할 때 쓰는 정해진 모양이 있다. 세 부분으로 이루어진다.',
          '① 반복 전에 count = 0 으로 시작한다.',
          '② 반복 안에서 조건에 맞으면 count += 1 로 하나 늘린다.',
          '③ 반복이 다 끝난 뒤에 return count 로 돌려준다.',
          '주의: return count 는 for 와 같은 깊이(들여쓰기)에 쓴다. for 안쪽에 쓰면 첫 번째에서 끝나 버린다.',
        ],
      },
      {
        term: '더하기·곱하기도 같은 모양 (accumulation)',
        text: '',
        figure: 'product',
        steps: [
          '합을 구할 때는 total = 0 으로 시작해서 total += x 로 더해 나간다(6장).',
          '곱을 구할 때는 prod = 1 로 시작해서 prod *= x 로 곱해 나간다.',
          '시작 값은 "아무 영향이 없는 수" 여야 한다. 더하기는 0, 곱하기는 1 이다.',
          '곱을 0 으로 시작하면 무엇을 곱해도 계속 0 이다.',
        ],
      },
      {
        term: 'range 의 끝값',
        text: '',
        figure: 'range-end',
        steps: [
          'range 의 끝값은 포함되지 않는다(6장).',
          '"1 이상 n 이하" 를 모두 보려면 range(1, n + 1) 로 써야 한다.',
          'range(1, n) 으로 쓰면 n 이 빠진다. 아주 흔한 실수다.',
          '확신이 없으면 n 에 작은 수(예: 3)를 넣고 나오는 값을 손으로 적어 본다.',
        ],
      },
      {
        term: '어디부터 어디까지 볼지 (탐색 범위)',
        text: '',
        figure: 'inner-sum',
        steps: [
          '"양 끝은 제외" 같은 조건은 if 로 거르지 않고 range 의 시작과 끝으로 나타낸다.',
          '첫 칸을 빼려면 1 부터 시작한다: range(1, ...).',
          '마지막 칸을 빼려면 len(values) - 1 에서 멈춘다: range(1, len(values) - 1).',
          '이웃 values[i - 1], values[i + 1] 을 볼 때도 이렇게 하면 범위를 벗어나지 않는다.',
        ],
      },
      {
        term: '로봇과의 연결',
        text: '',
        steps: ['같은 동작을 k 번 반복하는 것도 같은 모양이다: for i in range(k): 다음에 동작을 쓴다.', '로봇이 세 칸 앞으로 가는 것은 for i in range(3): move() 다 (10장에서 배운다).'],
      },
    ],
    example: {
      caption: '1..n 에서 제곱수의 개수',
      code: 'def count_squares(n):\n    count = 0\n    for k in range(1, n + 1):\n        if k * k <= n:\n            count += 1\n    return count',
    },
    pitfall: {
      title: 'return 의 들여쓰기',
      wrong: 'for i in range(len(values)):\n    if values[i] > 0:\n        count += 1\n    return count        # 첫 반복에서 함수가 끝난다',
      why: 'return 이 for 몸체 안에 있으면 첫 원소만 보고 반환한다.',
      fix: 'for i in range(len(values)):\n    if values[i] > 0:\n        count += 1\nreturn count',
    },
  },
  CH08: {
    minutes: 60,
    target: '"음수가 하나라도 있는가(∃)" 와 "모든 원소가 짝수인가(∀)" 를 판정한다.',
    definition: [
      '∃x ∈ S, P(x): P 를 만족하는 원소(증거, witness)가 적어도 하나 있다.',
      '∀x ∈ S, P(x): 모든 원소가 P 를 만족한다 ⇔ ¬∃x ∈ S, ¬P(x) (반례가 없다).',
      'S = ∅ 일 때: ∃ 는 False, ∀ 는 True (vacuous truth).',
    ],
    friction: 'counter 로 세어 count > 0 을 검사해도 되지만, 첫 원소에서 답이 정해져도 끝까지 본다. 답이 확정되는 순간 멈추는 편이 정의에 더 가깝다.',
    points: [
      {
        term: '하나라도 있는가 (exists 패턴)',
        text: '',
        figure: 'exists',
        steps: [
          '"조건에 맞는 것이 하나라도 있는가?" 를 묻는 문제다.',
          '앞에서부터 하나씩 보다가 조건에 맞는 것(증거)을 찾으면 바로 return True 한다.',
          '증거가 아니면 아무것도 하지 않고 다음 칸으로 넘어간다. 아직 답을 모르기 때문이다.',
          '반복이 끝까지 갔다면 증거가 하나도 없었다는 뜻이다. 그때 return False 한다.',
        ],
      },
      {
        term: '모두 그러한가 (forall 패턴)',
        text: '',
        figure: 'forall',
        steps: [
          '"모든 값이 조건에 맞는가?" 를 묻는 문제다.',
          '이번에는 조건에 어긋나는 것(반례)을 찾는다. 하나라도 찾으면 바로 return False 한다.',
          '어긋나지 않으면 아무것도 하지 않고 다음 칸으로 넘어간다.',
          '반복이 끝까지 갔다면 어긋나는 것이 하나도 없었다는 뜻이다. 그때 return True 한다.',
          '빈 리스트는 어긋나는 것이 없으므로 True 가 된다.',
        ],
      },
      {
        term: '반복 도중에 끝내기 (early return)',
        text: '',
        steps: [
          'return 은 반복 도중에도 함수를 즉시 끝낸다(2장).',
          '답이 정해진 순간 바로 끝내면 남은 칸을 볼 필요가 없다.',
          '개수를 다 센 다음 count > 0 인지 보는 방법도 답은 같지만, 끝까지 다 봐야 한다.',
        ],
      },
      {
        term: '반복 안에서는 한쪽 결론만 낸다',
        text: '',
        figure: 'forall-bug',
        steps: [
          '가장 흔한 실수는 반복 안에서 if ... return True / else: return False 로 양쪽을 다 쓰는 것이다.',
          '그러면 첫 칸만 보고 함수가 끝난다. 나머지 칸은 보지도 않는다.',
          '"하나라도 있는가" 는 반복 안에서 True 만 낼 수 있다. False 는 반복이 끝난 뒤에만 낸다.',
          '"모두 그러한가" 는 반복 안에서 False 만 낼 수 있다. True 는 반복이 끝난 뒤에만 낸다.',
        ],
      },
      {
        term: '로봇과의 연결',
        text: '',
        steps: ['"이 줄에 beeper 가 하나라도 있는가" 는 하나라도 있는가 패턴이다.', '"모든 칸에 beeper 가 있는가" 는 모두 그러한가 패턴이다.'],
      },
    ],
    example: {
      caption: '모든 이웃 쌍이 서로 다른가 (∀)',
      code: 'def no_repeat(values):\n    for i in range(len(values) - 1):\n        if values[i] == values[i + 1]:    # 반례\n            return False\n    return True                           # 반례 없음 (빈 리스트 포함)',
    },
    pitfall: {
      title: '반복 안의 else: return',
      wrong: 'for v in values:\n    if v < 0:\n        return True\n    else:\n        return False      # 첫 원소만 보고 "없다" 고 결론',
      why: '첫 원소가 증거가 아니라고 해서 증거가 없는 것이 아니다.',
      fix: 'for v in values:\n    if v < 0:\n        return True\nreturn False',
    },
  },
  CH09: {
    minutes: 60,
    target: '반복 횟수를 미리 알 수 없는 계산: 자릿수의 합, base^k ≥ limit 인 최소의 k, Euclid 호제법.',
    definition: [
      '상태(state) s₀ 에서 시작해 sₖ₊₁ = F(sₖ) 로 갱신하며, 조건 C(sₖ) 가 거짓이 되는 첫 k 에서 멈춘다.',
      '종료 증명: 음이 아닌 정수 값의 측도 μ(s) 가 매 반복마다 엄격히 감소하면 반드시 종료한다 (예: n // 10 은 n > 0 에서 n 보다 작다).',
    ],
    friction: 'for 는 "몇 번" 을 미리 알아야 한다. 자릿수가 몇 개인지 모르는 수에는 "0 이 될 때까지" 라는 조건이 필요하다.',
    points: [
      {
        term: '조건이 참인 동안 반복 (while)',
        text: '',
        figure: 'while',
        steps: [
          'for 는 몇 번 반복할지 미리 알 때 쓴다. 몇 번인지 모를 때는 while 을 쓴다.',
          'while 조건: 은 이렇게 움직인다. ① 조건을 검사한다 ② True 면 몸체를 실행한다 ③ 다시 ① 로 돌아간다.',
          '조건이 False 가 되는 순간 반복이 끝나고 그 아래 줄로 넘어간다.',
          '처음부터 조건이 False 면 몸체는 한 번도 실행되지 않는다.',
        ],
      },
      {
        term: '몸체에서 값을 바꿔야 끝난다 (state update)',
        text: '',
        figure: 'while-infinite',
        steps: [
          'while 의 몸체는 조건에 쓰인 변수를 반드시 바꿔야 한다.',
          '그것도 조건이 언젠가 False 가 되는 방향으로 바꿔야 한다.',
          '바꾸는 줄을 빠뜨리면 조건이 영원히 True 라서 끝나지 않는다. 이것을 무한 루프라고 한다.',
          '손코딩에서는 while 을 쓸 때마다 "조건의 변수를 바꾸는 줄이 있는가" 를 확인한다.',
        ],
      },
      {
        term: '정말 끝나는지 확인하기 (termination)',
        text: '',
        steps: [
          'while 을 다 쓴 뒤 스스로 두 가지를 묻는다.',
          '① 반복할 때마다 무엇이 줄어드는가? (예: n 이 10 으로 나뉘어 작아진다)',
          '② 어디까지 줄어들면 멈추는가? (예: n 이 0 이 되면 멈춘다)',
          '두 질문에 답할 수 있으면 그 반복은 반드시 끝난다.',
        ],
      },
      {
        term: '끝난 직후에 알 수 있는 것',
        text: '',
        figure: 'while-after',
        steps: [
          'while 조건: 이 끝났다는 것은 조건이 False 가 되었다는 뜻이다.',
          '예를 들어 while n % 2 == 0: 이 끝난 직후에는 n 이 홀수라는 것이 확실하다.',
          '이 사실을 이용해 "그래서 지금 돌려주는 값이 정답이다" 를 확인한다.',
        ],
      },
      {
        term: '바꾸는 순서',
        text: '',
        figure: 'update-order',
        steps: [
          '변수 두 개를 함께 바꿀 때는 줄의 순서가 결과를 바꾼다.',
          'a = b 를 먼저 하면 원래의 a 는 사라진다. 그다음 줄에서 a 를 쓰면 이미 바뀐 값이다.',
          '원래 값이 필요하면 임시 변수 t 에 먼저 적어 두고 나서 바꾼다.',
          '손으로 따라가 볼 때(dry run) 줄 순서대로 값을 하나씩 고쳐 적으면 이런 실수가 보인다.',
        ],
      },
    ],
    example: {
      caption: '2 로 나누어 떨어지는 횟수',
      code: 'def twos(n):            # n >= 1\n    k = 0\n    while n % 2 == 0:\n        n = n // 2      # 감소: n 은 양의 정수로 유지되며 줄어든다\n        k += 1\n    return k            # 종료 직후: n 은 홀수',
    },
    pitfall: {
      title: '상태 변화 누락',
      wrong: 'while n > 0:\n    total += n % 10      # n 이 변하지 않는다 → 무한 루프',
      why: '조건 n > 0 의 참·거짓을 바꿀 문장이 몸체에 없다.',
      fix: 'while n > 0:\n    total += n % 10\n    n = n // 10',
    },
  },
  CH10: {
    minutes: 60,
    target: '격자 위의 로봇이 센서 값에 따라 스스로 이동하며 beeper 를 줍는 절차를 설계하고, 그 상태 변화를 함수로 모델링한다.',
    definition: [
      '상태 = (x, y, d). d ∈ {0: E, 1: N, 2: W, 3: S}. x 는 오른쪽, y 는 위쪽으로 증가.',
      '전진: (x, y) ← (x + dx[d], y + dy[d]), dx = (1, 0, −1, 0), dy = (0, 1, 0, −1).',
      '좌회전: d ← (d + 1) mod 4. 우회전은 좌회전 3번 또는 (d + 3) mod 4.',
    ],
    friction: '로봇에게는 "저기까지 가" 가 없다. 한 칸 이동, 90° 회전, 앞이 비었는지 확인 같은 원시 동작을 반복과 조건으로 조합해야 한다.',
    points: [
      {
        term: '동작: move 와 turn_left',
        text: '',
        figure: 'robot-moves',
        steps: [
          "로봇은 격자 위의 한 칸에 서서 한 방향을 보고 있다. 이 '위치와 방향'을 로봇의 상태(state)라고 한다.",
          'move() 는 보고 있는 방향으로 한 칸 간다. turn_left() 는 제자리에서 왼쪽으로 90도 돈다.',
          '이런 명령을 동작(action)이라고 한다. 동작을 하면 로봇의 상태가 바뀐다.',
          '앞이 벽인데 move() 를 하면 오류가 나고 프로그램이 멈춘다.',
          '오른쪽으로 도는 명령은 따로 없다. turn_left() 를 세 번 하면 된다.',
        ],
      },
      {
        term: '센서: 물어보기',
        text: '',
        figure: 'robot-sensor',
        steps: [
          '센서(sensor)는 로봇이 주변을 살펴보는 명령이다.',
          "front_is_clear() 는 '앞이 비었는가', on_beeper() 는 '지금 칸에 beeper 가 있는가' 를 알려 준다.",
          '답은 True 또는 False 다. 그래서 if 나 while 의 조건 자리에 쓴다.',
          '센서는 물어보기만 한다. 물어봐도 로봇의 위치와 방향은 바뀌지 않는다.',
        ],
      },
      {
        term: '횟수를 알 때: for',
        text: '',
        figure: 'robot-for',
        steps: [
          "'세 칸 앞으로' 처럼 몇 번 할지 미리 알면 for 를 쓴다.",
          'for i in range(3): 아래에 move() 를 쓰면 move() 가 정확히 3 번 실행된다.',
          '단, 그만큼 갈 수 있는지는 로봇이 알아서 확인해 주지 않는다. 도중에 벽이 있으면 오류가 난다.',
        ],
      },
      {
        term: '횟수를 모를 때: while 과 센서',
        text: '',
        figure: 'robot-while',
        steps: [
          "'벽까지 가라' 는 몇 칸인지 미리 알 수 없다. 이럴 때 while 을 쓴다.",
          'while front_is_clear(): 아래에 move() 를 쓰면, 앞이 비어 있는 동안 계속 간다.',
          '어디서 출발하든 벽 바로 앞에서 멈춘다.',
          "반복이 끝난 직후에는 '앞이 막혔다' 가 확실하다 (9장에서 배운 것과 같다).",
        ],
      },
      {
        term: '마지막 칸 잊지 않기',
        text: '',
        figure: 'robot-fence',
        steps: [
          '칸이 4 개 있으면 이동은 3 번이다. 칸의 수보다 이동이 하나 적다.',
          "'검사하고 → 이동' 을 반복하면, 반복이 끝났을 때 마지막 칸은 아직 검사하지 않은 상태다.",
          '그래서 반복이 끝난 뒤에 마지막 칸을 한 번 더 검사해야 한다.',
          '울타리 기둥이 4 개면 그 사이 칸은 3 개인 것과 같아서, 이런 실수를 fencepost 오류라고 부른다.',
        ],
      },
      {
        term: '학교 로봇의 함수 이름은 확인되지 않았다',
        text: '',
        steps: [
          '학교에서 쓰는 로봇의 함수 이름과 격자 규칙은 확인되지 않았다. 여기 나온 이름은 예시다.',
          '이름이 달라도 생각하는 방법(상태, 센서, 반복)은 같다. 이 장에서는 그 방법을 익힌다.',
          '문제은행에서는 로봇 대신 좌표와 리스트로 같은 상황을 푼다.',
        ],
      },
    ],
    example: {
      caption: '우회전을 좌회전으로 정의하기',
      code: 'def turn_right():\n    for i in range(3):\n        turn_left()\n\ndef go_to_wall():\n    while front_is_clear():\n        move()',
    },
    pitfall: {
      title: '센서 확인 없는 이동',
      wrong: 'for i in range(5):\n    move()            # 벽이 3칸 앞에 있으면 오류',
      why: '세계의 크기를 가정했다. 가정이 깨지면 불법 동작이 된다.',
      fix: 'for i in range(5):\n    if front_is_clear():\n        move()',
    },
  },
  CH11: {
    minutes: 60,
    target: '정수의 성질(약수, 소수, 최대공약수, 자릿수)을 판정하거나 계산하는 함수를 정의에서 직접 유도한다.',
    definition: [
      'd | n (d 가 n 의 약수) ⇔ n mod d = 0.',
      'n 이 소수 ⇔ n ≥ 2 이고 1 과 n 외의 양의 약수가 없다 ⇔ ∀d (2 ≤ d ≤ n−1), n mod d ≠ 0.',
      '십진 전개: n = Σ aᵢ·10ⁱ. a₀ = n mod 10, 나머지 자릿수는 ⌊n / 10⌋ 의 전개.',
      'gcd(a, b) = gcd(b, a mod b), gcd(a, 0) = a.',
    ],
    friction: '정의는 "∀d" 나 "Σ" 로 쓰여 있다. 이를 앞 챕터의 패턴(quantifier, counter, while)으로 번역하는 것이 과제다.',
    points: [
      {
        term: '약수 찾기',
        text: '',
        figure: 'divisor-check',
        steps: [
          'd 가 n 의 약수(divisor)라는 것은 n 을 d 로 나누면 나머지가 0 이라는 뜻이다.',
          '코드로는 n % d == 0 이다. 예를 들어 12 % 4 는 0 이므로 4 는 12 의 약수다.',
          "약수가 몇 개인지 알고 싶으면 6장의 '세기' 패턴을 쓴다. d 를 1 부터 n 까지 보면서 약수일 때마다 1 을 더한다.",
          "약수의 합을 알고 싶으면 '더하기' 패턴을 쓴다. 약수일 때마다 d 를 더한다.",
        ],
      },
      {
        term: '소수인지 판정하기',
        text: '',
        figure: 'prime-check',
        steps: [
          '소수(prime)는 2 이상이고, 1 과 자기 자신 말고는 약수가 없는 수다.',
          "바꿔 말하면 '2 부터 n - 1 까지의 모든 d 가 n 을 나누어떨어지게 하지 못한다' 이다. 8장의 '모두 그러한가' 패턴이다.",
          'd 를 2 부터 n - 1 까지 보다가 n % d == 0 인 d 를 하나라도 만나면 바로 return False.',
          '끝까지 봤는데 없었으면 반복이 끝난 뒤에 return True.',
          '0 과 1 은 소수가 아니다. 맨 앞에서 if n < 2: return False 로 먼저 걸러 낸다.',
        ],
      },
      {
        term: '자릿수 꺼내기',
        text: '',
        figure: 'digits',
        steps: [
          'n % 10 은 n 의 마지막 자리 숫자다. 472 % 10 은 2.',
          'n // 10 은 마지막 자리를 뗀 나머지다. 472 // 10 은 47.',
          '이 둘을 while n > 0: 안에서 반복하면 자릿수를 뒤에서부터 하나씩 꺼낼 수 있다.',
          "n 이 0 이면 반복이 한 번도 돌지 않는다. 0 을 '자릿수 0 개' 로 볼지 '0 한 자리' 로 볼지는 문제에서 확인한다.",
        ],
      },
      {
        term: '최대공약수 (유클리드 호제법)',
        text: '',
        figure: 'euclid',
        steps: [
          '최대공약수(gcd)는 두 수를 모두 나누어떨어지게 하는 수 중 가장 큰 수다.',
          '유클리드 호제법: (a, b) 를 (b, a % b) 로 바꾸는 일을 b 가 0 이 될 때까지 반복한다. 그때의 a 가 답이다.',
          '코드는 while b != 0: 아래에 a, b = b, a % b 한 줄이다.',
          'a, b = b, a % b 가 낯설면 세 줄로 써도 된다: r = a % b, 그다음 a = b, 그다음 b = r.',
        ],
      },
      {
        term: '덜 찾아보는 방법 (선택)',
        text: '',
        figure: 'sqrt-bound',
        steps: [
          '약수는 짝을 이룬다. 12 는 1 × 12, 2 × 6, 3 × 4.',
          '짝에서 작은 쪽 d 는 항상 d * d <= n 이다. 그래서 d 를 거기까지만 봐도 된다.',
          '하지만 먼저 정의대로 끝까지 보는 코드를 옳게 쓰는 것이 우선이다. 줄이는 것은 여유가 있을 때만 한다.',
        ],
      },
    ],
    example: {
      caption: '자릿수의 곱',
      code: 'def digit_product(n):       # n >= 1\n    prod = 1                # 곱의 항등원\n    while n > 0:\n        prod *= n % 10\n        n = n // 10\n    return prod',
    },
    pitfall: {
      title: '경계: 0 과 1',
      wrong: 'def is_prime(n):\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True           # n = 0, 1 에서 True',
      why: 'n < 2 이면 range(2, n) 이 비어 ∀ 가 vacuous 하게 참이 된다. 정의의 "n ≥ 2" 조건이 코드에 없다.',
      fix: 'def is_prime(n):\n    if n < 2:\n        return False\n    ...',
    },
  },
  CH12: {
    minutes: 60,
    target: '1 ≤ a < b ≤ n 이고 a + b = s 인 정수 쌍의 수를 세고, 삼중항으로 확장한다.',
    definition: [
      '순서쌍의 집합 {(a, b) : 1 ≤ a, b ≤ n} 의 크기는 n². 그중 a < b 인 것은 C(n, 2) = n(n−1)/2 개.',
      'count = |{(a, b) : 1 ≤ a < b ≤ n, a + b = s}| = Σ_{a=1}^{n} Σ_{b=a+1}^{n} [a + b = s]',
      '조합(순서 없음)을 셀 때는 a < b < c 처럼 순서를 고정해 각 조합을 정확히 한 번만 만든다.',
    ],
    friction: '후보가 2차원으로 늘어나면 한 겹의 반복으로는 모든 쌍을 만들 수 없다. 이중합 Σ Σ 는 중첩 반복으로 번역된다.',
    points: [
      {
        term: '반복 안의 반복 (중첩 반복)',
        text: '',
        figure: 'nested-loop',
        steps: [
          'for 안에 for 를 또 쓰는 것을 중첩 반복(nested loop)이라고 한다.',
          '바깥 변수 a 가 한 값에 멈춰 있는 동안, 안쪽 변수 b 가 처음부터 끝까지 다 돈다.',
          '안쪽이 끝나면 a 가 다음 값으로 가고, b 는 다시 처음부터 돈다.',
          "그래서 안쪽 몸체는 '바깥 횟수 × 안쪽 횟수' 만큼 실행된다. 3 번 × 4 번이면 12 번.",
        ],
      },
      {
        term: '먼저 빠짐없이 나열하기',
        text: '',
        steps: [
          '쌍을 세는 문제는 두 단계로 생각한다. 첫째, 가능한 쌍(후보)을 모두 만든다. 둘째, 각 쌍이 조건에 맞는지 검사한다.',
          '후보를 만들 때는 빠진 것이 없어야 하고, 같은 것이 두 번 나와도 안 된다.',
          '이렇게 후보를 하나도 빠짐없이 늘어놓는 것을 나열(enumeration)이라고 한다. 조건 검사는 그다음이다.',
        ],
      },
      {
        term: '같은 쌍을 두 번 세지 않기',
        text: '',
        figure: 'pair-dedup',
        steps: [
          "안쪽 b 를 1 부터 돌리면 (1, 2) 와 (2, 1) 이 둘 다 나온다. '두 수의 쌍' 을 세는 문제라면 같은 쌍을 두 번 센 것이다.",
          '안쪽을 range(a + 1, n + 1) 로 시작하면 b 는 항상 a 보다 크다. 그래서 각 쌍이 딱 한 번만 나온다.',
          'if a < b 로 걸러 내도 답은 같다. 하지만 범위 자체를 a + 1 부터로 잡는 쪽이 실수가 적다.',
          '같은 수끼리의 쌍 (2, 2) 도 허용하는 문제라면 range(a, n + 1) 로 시작한다.',
        ],
      },
      {
        term: '마지막 변수는 계산으로 구하기',
        text: '',
        figure: 'prune',
        steps: [
          'a + b 가 s 여야 한다면, a 가 정해지는 순간 b 는 s - a 하나뿐이다.',
          '그러면 b 를 반복으로 찾을 필요가 없다. b = s - a 로 바로 계산한다.',
          '계산한 b 가 범위 조건(a < b, b <= n)에 맞는지만 확인하면 된다.',
          '이렇게 볼 필요가 없는 후보를 건너뛰는 것을 가지치기(pruning)라고 한다.',
        ],
      },
      {
        term: '작은 수로 확인하기',
        text: '',
        steps: [
          'n 을 4 나 5 처럼 작게 잡고, 조건에 맞는 쌍을 손으로 모두 적어 본다.',
          '손으로 센 개수와 코드를 따라가서 나온 개수가 같은지 비교한다.',
          '다르면 빠뜨린 쌍이 있거나 두 번 센 쌍이 있는 것이다.',
        ],
      },
    ],
    example: {
      caption: '곱이 p 인 쌍 (a ≤ b)',
      code: 'def count_factor_pairs(p):      # p >= 1\n    count = 0\n    for a in range(1, p + 1):\n        for b in range(a, p + 1):    # a <= b: 같은 값 허용\n            if a * b == p:\n                count += 1\n    return count',
    },
    pitfall: {
      title: '같은 쌍을 두 번 세기',
      wrong: 'for a in range(1, n + 1):\n    for b in range(1, n + 1):\n        if a + b == s:\n            count += 1     # (1, 7) 과 (7, 1), 그리고 (4, 4) 까지 센다',
      why: '순서쌍을 세고 있다. 문제는 a < b 인 쌍을 요구한다.',
      fix: 'for a in range(1, n + 1):\n    for b in range(a + 1, n + 1):\n        if a + b == s:\n            count += 1',
    },
  },
  CH13: {
    minutes: 60,
    target: '수학·물리의 정의를 주고 "이 정의대로 값을 반환하는 함수를 작성하라" 는 형식의 문제를 푼다.',
    definition: [
      '등차수열의 합: Sₙ = n·(2a + (n−1)d) / 2.',
      '조합: C(n, r) = n! / (r!(n−r)!) = Π_{i=1}^{r} (n−r+i) / i.',
      '등가속도 운동 (a 일정): x(t) = x₀ + v₀t + ½at².',
      '거리 비교: √ 는 단조 증가이므로 d² 끼리 비교해도 대소가 같다.',
    ],
    friction: '수식은 한 줄이지만 코드는 계산 순서, 정수/실수 타입, 경계(n = 0, r = 0)를 모두 정해야 한다.',
    points: [
      {
        term: '식을 코드로 옮기는 순서',
        text: '',
        steps: [
          '첫째, 입력이 무엇이고 무엇을 반환해야 하는지 적는다.',
          '둘째, 식을 작은 계산 여러 개로 나눈다. 한 줄에 다 쓰려고 하지 않는다.',
          '셋째, 결과가 정수(int)여야 하는지 소수점이 있는 수(float)여야 하는지 정한다.',
          '넷째, 0 이나 1 같은 가장 작은 입력을 넣어서 답이 맞는지 본다.',
        ],
      },
      {
        term: '나누기는 곱한 뒤에',
        text: '',
        figure: 'div-order',
        steps: [
          '결과가 정수여야 하면 / 가 아니라 // 를 쓴다.',
          '// 는 나머지를 버린다. 그래서 너무 일찍 나누면 버려진 만큼 답이 틀린다.',
          '1 부터 n 까지의 합은 n * (n + 1) // 2 다. n * (n + 1) 은 항상 짝수라서 2 로 나눠도 버려지는 것이 없다.',
          'n // 2 * (n + 1) 로 쓰면 n 이 홀수일 때 틀린다. 5 // 2 가 2 가 되면서 0.5 가 사라지기 때문이다.',
        ],
      },
      {
        term: 'float 가 되는 계산',
        text: '',
        figure: 'float-result',
        steps: [
          '0.5 처럼 소수점이 있는 수가 계산에 하나라도 섞이면 결과는 float 가 된다.',
          '0.5 * 4 * 3 * 3 의 결과는 18 이 아니라 18.0 이다.',
          "float 는 아주 작은 오차가 생길 수 있다. 그래서 float 결과는 '거의 같으면 정답' 으로 채점한다 (이 앱의 채점기도 그렇다).",
          '문제가 정수를 요구하는지 실수를 요구하는지 먼저 확인한다.',
        ],
      },
      {
        term: '거리는 제곱으로 비교',
        text: '',
        figure: 'sq-distance',
        steps: [
          '두 점 사이의 거리는 √(dx² + dy²) 다. dx 는 x 좌표의 차이, dy 는 y 좌표의 차이.',
          "'어느 쪽이 더 가까운가' 만 알고 싶으면 루트를 씌우지 않고 dx*dx + dy*dy 끼리 비교해도 된다.",
          '거리가 더 길면 그 제곱도 더 크기 때문이다.',
          '정수끼리만 계산하므로 오차가 없고, sqrt 도 필요 없다.',
        ],
      },
      {
        term: '물리 공식은 소재일 뿐',
        text: '',
        steps: ['문제에 물리 공식이 나와도 겁낼 필요가 없다. 공식은 문제에 주어진다.', '주어진 식을 그대로 코드로 옮기면 된다.', '문제에 없는 물리 지식을 스스로 덧붙이지 않는다.'],
      },
    ],
    example: {
      caption: '삼각수와 그 역',
      code: 'def triangular(n):          # 1 + 2 + ... + n\n    return n * (n + 1) // 2\n\ndef is_triangular(m):       # m 이 삼각수인가 (∃ 패턴)\n    n = 0\n    while triangular(n) < m:\n        n += 1\n    return triangular(n) == m',
    },
    pitfall: {
      title: '나눗셈의 시점',
      wrong: 'def choose2(n):\n    return n // 2 * (n - 1)      # n = 5 → 2 * 4 = 8 (정답 10)',
      why: 'n // 2 에서 이미 나머지가 버려졌다. n(n−1) 은 항상 짝수이므로 곱한 뒤에 나눠야 한다.',
      fix: 'def choose2(n):\n    return n * (n - 1) // 2',
    },
  },
  CH14: {
    minutes: 45,
    target: '컴퓨터 없이 코드를 눈으로 실행해 결과를 예측하고, 틀린 코드의 원인이 되는 줄을 찾아 고친다.',
    definition: [
      'dry run: 변수마다 열을 만든 상태표(trace table)를 그리고, 한 줄 실행할 때마다 한 행을 추가한다.',
      '버그 = 기대하는 상태와 실제 상태가 처음으로 달라지는 지점. 그 직전에 실행된 줄이 원인이다.',
    ],
    friction: '손코딩 시험에서는 실행 버튼이 없다. 제출 전에 자기 코드를 검증할 방법은 dry run 뿐이다.',
    points: [
      {
        term: '하나 차이 오류',
        text: '',
        figure: 'off-by-one',
        steps: [
          "반복이 한 번 더 돌거나 한 번 덜 도는 실수를 '하나 차이 오류(off-by-one)' 라고 한다.",
          '주로 세 곳에서 생긴다: range 의 끝값, < 와 <= 의 선택, 인덱스 n 과 n - 1.',
          '찾는 방법: 반복의 첫 회와 마지막 회를 따로 따라가 본다.',
          'range(1, n) 의 마지막 값은 n - 1 이다. n 까지 필요하면 range(1, n + 1) 로 쓴다.',
        ],
      },
      {
        term: '초기화 위치',
        text: '',
        figure: 'init-in-loop',
        steps: [
          '합이나 개수를 모으는 변수는 반복을 시작하기 전에 한 번만 초기화한다.',
          '초기화를 반복 안에 쓰면 매 회마다 0 으로 되돌아가서, 마지막 회의 결과만 남는다.',
          '초깃값도 확인한다. 합과 개수는 0, 곱은 1 로 시작한다.',
        ],
      },
      {
        term: 'return 의 위치',
        text: '',
        figure: 'return-place',
        steps: [
          'return 을 만나면 함수는 그 자리에서 바로 끝난다.',
          'return 이 반복 안에 들여쓰기 되어 있으면 첫 회에서 함수가 끝나 버린다.',
          "'다 보고 나서 답하기' 라면 return 은 for 와 같은 깊이(반복 밖)에 둔다.",
          "'찾자마자 답하기'(8장)일 때만 반복 안의 if 아래에 둔다.",
        ],
      },
      {
        term: '테스트 입력 고르기',
        text: '',
        figure: 'test-inputs',
        steps: [
          '문제에 나온 예시만 넣어 보면 버그를 놓치기 쉽다. 예시는 대개 평범한 경우이기 때문이다.',
          '네 종류를 넣어 본다. ① 문제의 예시 ② 가장 작은 입력(빈 리스트, 0, 1) ③ 경계(답이 맨 앞이나 맨 끝에 있는 경우) ④ 특수한 값(모두 같은 값, 음수만).',
          '시험에서는 시간이 부족하므로 적어도 예시 1 개와 가장 작은 입력 1 개는 꼭 따라가 본다.',
        ],
      },
      {
        term: '아래 시뮬레이터 쓰는 법',
        text: '',
        steps: ['아래 시뮬레이터에는 버그가 있는 코드가 들어 있다. 끝까지 한 줄씩 따라간다.', '어느 줄이 원인인지 먼저 스스로 예측한다.', '그다음 고친 코드를 확인한다.'],
      },
    ],
    example: {
      caption: 'trace table 예 (values = [2, 5, 3])',
      code: '# best = values[0]; for i in range(1, 3): if values[i] > best: best = values[i]\n#\n#  i | values[i] | values[i] > best | best\n# ---+-----------+------------------+-----\n#  - |     -     |        -         |  2\n#  1 |     5     |      True        |  5\n#  2 |     3     |      False       |  5',
    },
    pitfall: {
      title: '예시 입력만으로 확인',
      wrong: '# 예시 [3, 9, 5] 에서 맞았으니 제출',
      why: '예시는 대개 평범한 경우다. 버그는 빈 입력, 음수, 동률, 마지막 원소에서 드러난다.',
      fix: '# 최소 입력 1개 + 경계 1개 + 특수 값 1개를 추가로 dry run',
    },
  },
  CH15: {
    minutes: 90,
    target: '처음 보는 복합 문제를 제한 시간 안에, 실행 없이, 종이 위에서 완성한다.',
    definition: [
      '복합 문제 = 앞 챕터 패턴의 조합. 예: "약수가 정확히 3개인 수의 개수" = counter(바깥) × counter(안쪽, 약수 세기).',
      '문제를 읽으면 먼저 수학적 정의를 집합·합·한정사 기호로 다시 쓴다. 그 기호가 곧 반복 구조다.',
    ],
    friction: '아는 패턴도 시간 압박과 빈 종이 앞에서는 나오지 않는다. 절차를 고정해 두면 생각할 양이 줄어든다.',
    points: [
      {
        term: '① 계약 확인 (2분)',
        text: '',
        figure: 'pt-process',
        steps: [
          '문제를 읽으며 세 가지에 밑줄을 친다: 입력이 무엇인가, 무엇을 반환하는가, 쓰면 안 되는 기능이 무엇인가.',
          '이 세 가지를 함수의 계약이라고 부른다.',
          '예시 하나를 손으로 직접 계산해 본다. 문제를 제대로 이해했는지 확인하는 단계다.',
        ],
      },
      {
        term: '② 설계 (3분)',
        text: '',
        steps: [
          '코드를 쓰기 전에, 어떤 패턴인지 정한다 (세기, 더하기, 가장 큰 값, 있는가, 모두 그러한가 등).',
          "필요한 변수를 적고, 각 변수가 무엇을 뜻하는지 한 줄씩 쓴다. 예: 'count: 지금까지 찾은 개수'.",
          '변수의 뜻을 적어 두면 초깃값과 갱신하는 줄이 저절로 정해진다.',
        ],
      },
      {
        term: '③ 작성',
        text: '',
        steps: [
          '정해진 순서로 쓴다: 함수 첫 줄 → 초기화 → 반복 → 조건 → 갱신 → return.',
          '종이에서는 들여쓰기가 흐트러지기 쉽다. 같은 깊이의 줄이 세로로 한 줄에 맞도록 쓴다.',
          'def, for, if, while 줄 끝의 콜론(:)을 잊지 않는다.',
        ],
      },
      {
        term: '④ 검증 (3분)',
        text: '',
        steps: ['예시 하나와 가장 작은 입력 하나를 표로 따라가 본다 (14장).', '마지막으로 세 가지를 훑어본다: 콜론, return 의 위치, range 의 끝값.'],
      },
      {
        term: '복합 문제는 패턴의 조합',
        text: '',
        figure: 'compose',
        steps: [
          '처음 보는 긴 문제도 대부분 앞에서 배운 패턴 두 개를 겹친 것이다.',
          '바깥 패턴과 안쪽 패턴을 먼저 구분한다.',
          '금지되지 않았다면 안쪽 계산을 보조 함수로 떼어 낸다. 그러면 각 함수는 패턴 하나만 담는다.',
          '한 함수에 다 넣어야 한다면, 안쪽 변수의 초기화가 바깥 반복 안에 있는지 꼭 확인한다.',
        ],
      },
      {
        term: '시간 나누기',
        text: '',
        steps: [
          '한 문제에 오래 매달리지 않는다. 막히면 표시해 두고 다음 문제로 간다.',
          '모든 문제에 무엇이라도 적는다. 함수 첫 줄과 초기화, 반복의 뼈대만 써도 부분 점수가 있을 수 있다 (이 앱의 자체 기준).',
          '남은 시간에 표시해 둔 문제로 돌아온다.',
        ],
      },
      {
        term: '확인되지 않은 것',
        text: '',
        steps: ['실제 PT 의 시험 시간, 쓸 수 있는 문법, 합격 기준은 확인되지 않았다.', '이 앱의 90 분과 100 점은 연습을 위해 정한 값이다. 학교의 안내가 나오면 그것을 따른다.'],
      },
    ],
    example: {
      caption: '패턴 조합: 완전수의 개수',
      code: 'def divisor_sum(n):                 # accumulation\n    total = 0\n    for d in range(1, n):\n        if n % d == 0:\n            total += d\n    return total\n\ndef count_perfect(limit):           # counter + 보조 함수\n    count = 0\n    for n in range(1, limit + 1):\n        if divisor_sum(n) == n:\n            count += 1\n    return count',
    },
    pitfall: {
      title: '한 함수에 모든 것을 넣기',
      wrong: '# 3중 반복과 조건 4개가 한 함수에 섞여 변수 이름이 겹친다',
      why: '안쪽 계산의 변수(count, total)가 바깥 것과 섞이면 초기화 위치 버그가 생긴다.',
      fix: '# 안쪽 계산을 보조 함수로 분리한다 (금지되지 않았다면). 각 함수는 패턴 하나만 담는다.',
    },
    checklist: [
      '문제의 금지 조건(max, sort, 문자열, slicing 등)을 지켰는가',
      '빈 리스트 / n = 0 / n = 1 에서 반환값이 정의대로인가',
      '모든 경로가 return 에 도달하는가 (None 이 새어 나오지 않는가)',
      'range 의 끝값이 포함되어야 하는 값 + 1 인가',
      '누적 변수의 초기화가 올바른 깊이에 있는가',
      'while 의 조건 변수가 몸체에서 종료 방향으로 변하는가',
      '반환 타입이 요구와 같은가 (int vs float, bool vs int, list)',
    ],
  },
};
