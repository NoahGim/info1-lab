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
      { term: 'boolean return', text: '비교식의 값이 이미 bool 이다. if 조건: return True / else: return False 대신 return 조건 으로 쓴다.' },
      { term: 'short circuit', text: 'A and B 는 A 가 False 면 B 를 평가하지 않는다. A or B 는 A 가 True 면 B 를 평가하지 않는다. 안전 검사를 왼쪽에 둔다.' },
      { term: '우선순위', text: 'not → and → or. a or b and c 는 a or (b and c). 괄호로 의도를 드러낸다.' },
      { term: '흔한 실수', text: 'x == 1 or 2 는 (x == 1) or 2 로 해석되어 항상 참이다. x == 1 or x == 2 로 쓴다.' },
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
    definition: [
      '리스트 values 는 유한 수열 v₀, …, vₙ₋₁ 의 표현이다. n = len(values), vᵢ = values[i], 0 ≤ i ≤ n−1.',
      '이웃한 쌍 (vᵢ, vᵢ₊₁) 은 i = 0, …, n−2 에 대해 n−1 개 존재한다 (n ≥ 1).',
    ],
    friction: '원소마다 변수 a0, a1, a2… 를 따로 만들면 개수가 바뀔 때마다 코드를 고쳐야 한다. 인덱스로 위치를 계산한다.',
    points: [
      { term: 'index', text: '첫 원소는 0 번, 마지막 원소는 len(values) - 1 번. values[len(values)] 는 IndexError.' },
      { term: 'len', text: '원소의 개수. 빈 리스트 [] 의 길이는 0 이며 어떤 인덱스도 유효하지 않다.' },
      { term: 'index update (mutation)', text: 'values[i] = x 는 리스트 object 자체를 바꾼다. 같은 리스트를 가리키는 다른 이름에서도 바뀐 값이 보인다.' },
      { term: 'range(len(values))', text: '0, 1, …, n−1 을 차례로 낸다. 이웃 쌍을 볼 때는 range(len(values) - 1) 로 i+1 이 범위를 넘지 않게 한다.' },
      { term: '빈 리스트', text: '문제의 계약이 빈 리스트를 허용하는지 먼저 확인하고, 허용한다면 몸체가 0번 실행될 때의 반환값을 정한다.' },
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
      { term: 'range(start, stop)', text: 'start 부터 stop−1 까지. range(1, len(values)) 는 1 번 원소부터 끝까지.' },
      { term: 'invariant', text: '반복의 매 회 시작 시 항상 참인 명제. "best 는 values[0..i−1] 의 최댓값" 이 유지되면, 끝났을 때 전체의 최댓값이다.' },
      { term: '초기화', text: 'best = values[0]. 0 이나 임의의 큰 수로 시작하면 입력 범위에 따라 틀린다.' },
      { term: '+= (누적 대입)', text: 'total += x 는 total = total + x. 합·개수처럼 누적하는 값에 쓴다.' },
      { term: '동률 처리', text: '> 로 비교하면 처음 나온 최댓값의 위치가, >= 로 비교하면 마지막 위치가 남는다. 문제가 어느 쪽을 요구하는지 확인한다.' },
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
    definition: [
      'count = |{ x ∈ S : P(x) }| = Σ_{x ∈ S} [P(x)]  ([·] 는 참이면 1, 거짓이면 0)',
      '약수의 개수: d(n) = |{ d : 1 ≤ d ≤ n, n mod d = 0 }|',
    ],
    friction: '공식이 없는 조건(예: 양쪽 이웃보다 큰 원소)은 하나씩 검사하며 세는 수밖에 없다.',
    points: [
      { term: 'counter', text: '세 부분으로 구성된다: ① count = 0 ② 조건을 만족하면 count += 1 ③ 반복이 끝난 뒤 return count.' },
      { term: 'accumulation', text: '합(total += x), 곱(prod *= x, 초기값 1)도 같은 구조. 초기값은 그 연산의 항등원이다.' },
      { term: 'range 의 끝값', text: '1 이상 n 이하는 range(1, n + 1). 끝값은 포함되지 않는다.' },
      { term: '탐색 범위', text: '"양 끝 제외" 같은 조건은 range 의 시작과 끝으로 표현한다: range(1, len(values) - 1).' },
      { term: '로봇 기본 이동과의 연결', text: '같은 동작을 k 번 반복하는 것도 for i in range(k) 다 (CH10).' },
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
      { term: 'exists 패턴', text: '반복 중 증거를 만나면 return True. 반복이 끝나면 return False.' },
      { term: 'forall 패턴', text: '반복 중 반례를 만나면 return False. 반복이 끝나면 return True.' },
      { term: 'early return', text: 'return 은 반복 도중에도 함수를 즉시 끝낸다. "아직 모른다" 인 경우에는 아무것도 하지 않고 다음 원소로 넘어간다.' },
      { term: '비대칭', text: '반복 안에서는 한쪽 결론만 낼 수 있다. ∃ 는 True 만, ∀ 는 False 만. 반대쪽 결론은 반복이 끝난 뒤에만 낸다.' },
      { term: '로봇과의 연결', text: '"줄에 beeper 가 하나라도 있는가" 는 ∃, "모든 칸에 beeper 가 있는가" 는 ∀ 다.' },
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
      { term: 'while 조건:', text: '조건을 검사 → True 면 몸체 실행 → 다시 조건 검사. 처음부터 False 면 몸체는 0번 실행된다.' },
      { term: 'state update', text: '몸체는 조건에 쓰인 변수를 종료 방향으로 바꿔야 한다. 그렇지 않으면 무한 루프.' },
      { term: 'termination', text: '손코딩을 마치면 "무엇이 줄어드는가? 하한은 무엇인가?" 를 한 줄로 적어 본다.' },
      { term: '종료 직후의 사실', text: 'while C: 가 끝난 직후에는 not C 가 참이다. 이 사실로 반환값이 옳은지 논증한다.' },
      { term: '갱신 순서', text: '여러 변수를 갱신할 때는 순서가 결과를 바꾼다. 필요하면 임시 변수에 먼저 저장한다.' },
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
      { term: 'move / turn', text: '동작(action)은 상태를 바꾼다. 불가능한 move 는 오류로 프로그램을 멈춘다.' },
      { term: 'sensor', text: 'front_is_clear(), on_beeper() 는 상태를 바꾸지 않고 bool 을 돌려준다. 조건식에 쓴다.' },
      { term: 'for + 동작', text: '횟수를 아는 반복: for i in range(k): move().' },
      { term: 'while + sensor', text: '횟수를 모르는 반복: while front_is_clear(): move(). 종료 직후 "앞이 막혔다" 가 참이다.' },
      { term: 'fencepost', text: '칸이 n 개면 이동은 n−1 번이다. "검사 → 이동" 을 n−1 번 한 뒤 마지막 칸을 한 번 더 검사한다.' },
      { term: 'API 미확인', text: '학교에서 쓰는 로봇의 함수 이름과 격자 규칙은 확인되지 않았다. 여기서는 개념(상태·센서·반복)을 연습하고, 문제은행에서는 좌표와 리스트로 같은 상황을 모델링한다.' },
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
      { term: 'divisors', text: '약수 판정은 n % d == 0. 약수의 개수는 counter, 약수의 합은 accumulation.' },
      { term: 'prime', text: '소수 판정은 ∀ 패턴: 2 ≤ d < n 에서 약수(반례)를 찾으면 False. n < 2 는 먼저 걸러 낸다.' },
      { term: 'digits', text: 'while n > 0: d = n % 10; n = n // 10. n = 0 의 처리(자릿수 0개 vs "0" 한 자리)를 문제에서 확인한다.' },
      { term: 'gcd', text: 'Euclid: while b != 0: a, b = b, a % b. 동시 대입이 낯설면 임시 변수 r 을 쓴다.' },
      { term: '탐색 범위 줄이기 (선택)', text: 'd·d ≤ n 까지만 보아도 소수 판정이 된다. 먼저 정의대로 옳게 쓰고, 여유가 있으면 줄인다.' },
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
      { term: 'nested loop', text: '바깥 변수 하나가 고정된 동안 안쪽 반복이 처음부터 끝까지 돈다. 안쪽 몸체의 총 실행 횟수는 두 범위 크기의 곱(또는 합).' },
      { term: 'enumeration', text: '모든 후보를 빠짐없이, 중복 없이 나열하는 것이 먼저다. 조건 검사는 그다음.' },
      { term: '중복 제거', text: '안쪽 범위를 range(a + 1, n + 1) 로 시작하면 a < b 가 구조적으로 보장된다. if a < b 로 거르는 것보다 범위로 표현한다.' },
      { term: 'pruning', text: '마지막 변수는 탐색하지 않고 식으로 구할 수 있다: b = s − a 를 계산한 뒤 범위 조건만 확인.' },
      { term: '검증', text: '작은 n 에서 손으로 모든 쌍을 나열해 코드의 결과와 비교한다.' },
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
      { term: '절차', text: '① 입력·출력·가정을 적는다 ② 식을 부분 계산으로 나눈다 ③ 타입(int / float)을 정한다 ④ 경계 입력을 대입해 본다.' },
      { term: '정수 유지', text: '결과가 정수여야 하면 // 를 쓰되, 나누어 떨어지는 시점에 나눈다. n * (n + 1) // 2 는 옳지만 n // 2 * (n + 1) 은 홀수 n 에서 틀린다.' },
      { term: 'float', text: '0.5 * a * t * t 는 float 가 된다. 실수 결과의 비교는 허용 오차를 둔다 (채점기도 그렇게 한다).' },
      { term: '제곱으로 비교', text: '정수 좌표의 거리 비교는 dx*dx + dy*dy 로 한다. sqrt 가 필요 없고 오차도 없다.' },
      { term: '물리는 소재', text: '물리 공식은 문제의 소재일 뿐이다. 공식이 주어지면 그대로 옮기고, 주어지지 않은 물리 지식을 가정하지 않는다.' },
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
      { term: 'off-by-one', text: 'range 의 끝값, <  와 <=, 인덱스 n 과 n−1. 반복의 첫 회와 마지막 회를 따로 확인한다.' },
      { term: 'initialization', text: '누적 변수의 초기값과 초기화 위치. 반복 안에서 초기화하면 매번 지워진다.' },
      { term: 'return placement', text: 'return 의 들여쓰기 깊이가 "언제 끝나는가" 를 정한다. 반복 안 / 반복 밖을 구분한다.' },
      { term: '테스트 입력 고르기', text: '① 문제의 예시 ② 가장 작은 입력(빈 리스트, 0, 1) ③ 경계 ④ 모두 같은 값·음수 등 특수한 값.' },
      { term: '시뮬레이터 사용법', text: '아래 시뮬레이터에서 버그가 있는 코드의 trace 를 끝까지 따라가고, 원인 줄을 먼저 예측한 뒤 수정안을 확인한다.' },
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
      { term: '① 계약 (2분)', text: '입력의 타입·범위, 반환값의 타입·의미, 금지된 기능을 문제에서 밑줄 친다. 예시 한 개를 손으로 계산한다.' },
      { term: '② 설계 (3분)', text: '정의를 기호로 쓴다 (Σ, ∃, ∀, max). 필요한 변수와 각 변수의 의미(invariant)를 한 줄씩 적는다.' },
      { term: '③ 작성', text: '시그니처 → 초기화 → 반복 골격 → 조건 → 갱신 → return 순서로. 들여쓰기는 세로선으로 맞춘다.' },
      { term: '④ 검증 (3분)', text: '예시 1개와 최소·경계 입력 1개를 trace table 로 dry run. 콜론, return 위치, range 끝값을 마지막에 훑는다.' },
      { term: '시간 배분', text: '배점이 큰 문제에 매달리지 않는다. 계약과 초기화·골격만 써도 부분 점수가 가능하다고 가정하고 모든 문제에 흔적을 남긴다 (자체 기준).' },
      { term: '공식 정보의 한계', text: 'PT 의 시험 시간·허용 문법·합격선은 확인되지 않았다. 이 앱의 90분·100점은 연습을 위한 자체 설정이다.' },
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
