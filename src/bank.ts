export type Q = { type: 'mcq' | 'output' | 'coding'; tests?: { input: string; output: string }[]; topic: string; difficulty: string; prompt: string; code?: string; options?: string[]; answer: string; explanation: string; marks: number }
const m = (topic: string, difficulty: string, prompt: string, options: string[], explanation: string): Q =>
  ({ type: 'mcq', topic, difficulty, prompt, options, answer: options[0], explanation, marks: 1 })
const o = (topic: string, difficulty: string, code: string, answer: string, explanation: string): Q =>
  ({ type: 'output', topic, difficulty, prompt: 'What does this code print?', code, answer, explanation, marks: 2 })

const c = (topic: string, difficulty: string, prompt: string, answer: string, tests: [string, string][]): Q =>
  ({ type: 'coding', topic, difficulty, prompt, answer, explanation: 'Compare your program with the reference solution.', marks: 5, tests: tests.map(([input, output]) => ({ input, output })) })
export const order = ['Variables', 'Data Types', 'Input and Output', 'Operators', 'Conditionals', 'Loops', 'Strings', 'Lists', 'Tuples', 'Sets', 'Dictionaries', 'Functions']

export const bank: Q[] = [
  m('Variables', 'Easy', 'Which is a valid variable name?', ['_total2', '2total', 'total-2', 'class'], 'Names cannot start with a digit, contain hyphens or be keywords.'),
  o('Variables', 'Easy', 'a, b = 3, 7\na, b = b, a\nprint(a, b)', '7 3', 'The values are swapped.'),
  c('Variables', 'Easy', 'Read two integers, one per line. Print them in swapped order, one per line.', 'a = input()\nb = input()\nprint(b)\nprint(a)', [['1\n2', '2\n1'], ['9\n4', '4\n9']]),
  m('Data Types', 'Easy', 'What is the type of 7 / 7?', ['float', 'int', 'str', 'bool'], '/ always gives a float.'),
  o('Data Types', 'Easy', 'print(int("4") + 1, str(4) + "1")', '5 41', 'Numbers add, strings join.'),
  c('Data Types', 'Easy', 'Read a decimal number and print only its whole-number part.', 'print(int(float(input())))', [['3.9', '3'], ['-2.5', '-2']]),
  m('Input and Output', 'Easy', 'What type does input() return?', ['str', 'int', 'float', 'It depends on the input'], 'input() always returns a string.'),
  o('Input and Output', 'Medium', 'print(1, 2, 3, sep="-", end="!")', '1-2-3!', 'sep joins the values and end follows them.'),
  c('Input and Output', 'Easy', 'Read a name and print Hello, <name>!', 'print(f"Hello, {input()}!")', [['Asha', 'Hello, Asha!'], ['Ravi', 'Hello, Ravi!']]),
  m('Operators', 'Easy', 'What is 17 // 5?', ['3', '3.4', '2', '4'], '// is floor division.'),
  o('Operators', 'Medium', 'print(2 + 3 * 2 ** 2, 17 % 5)', '14 2', 'Power, then multiply, then add.'),
  c('Operators', 'Medium', 'Read two positive integers, one per line. Print the quotient and remainder separated by a space.', 'a = int(input())\nb = int(input())\nprint(a // b, a % b)', [['17\n5', '3 2'], ['8\n2', '4 0'], ['3\n7', '0 3']]),
  m('Conditionals', 'Easy', 'Which keyword checks another condition after if?', ['elif', 'else if', 'elseif', 'then'], 'Python uses elif.'),
  o('Conditionals', 'Easy', 'x = 0\nif x:\n    print("yes")\nelse:\n    print("no")', 'no', '0 is falsy.'),
  c('Conditionals', 'Easy', 'Read an integer. Print Even or Odd.', 'print("Even" if int(input()) % 2 == 0 else "Odd")', [['4', 'Even'], ['7', 'Odd'], ['0', 'Even']]),
  c('Loops', 'Medium', 'Read a positive integer n. Print the sum of 1 to n.', 'n = int(input())\nprint(sum(range(1, n + 1)))', [['5', '15'], ['1', '1'], ['100', '5050']]),
  m('Strings', 'Easy', 'What is "Python"[-1]?', ['n', 'P', 'o', 'An error'], 'Index -1 is the last character.'),
  o('Strings', 'Medium', 's = "assessment"\nprint(s[:3], s.count("s"))', 'ass 4', 'Slice three characters, then count s.'),
  c('Strings', 'Medium', 'Read a word and print it reversed.', 'print(input()[::-1])', [['code', 'edoc'], ['level', 'level'], ['ab', 'ba']]),
  c('Lists', 'Medium', 'Read integers separated by spaces and print the largest.', 'print(max(map(int, input().split())))', [['3 9 2', '9'], ['-5 -1 -8', '-1']]),
  m('Tuples', 'Easy', 'Which creates a one-item tuple?', ['(5,)', '(5)', '[5]', '{5}'], 'The comma makes the tuple.'),
  o('Tuples', 'Easy', 't = (1, 2, 3)\nprint(t[1], len(t))', '2 3', 'Indexing starts at 0.'),
  m('Sets', 'Easy', 'What is len({1, 1, 2})?', ['2', '3', '1', 'An error'], 'Sets drop duplicates.'),
  c('Sets', 'Medium', 'Read words separated by spaces and print how many are unique.', 'print(len(set(input().split())))', [['a b a', '2'], ['x x x', '1']]),
  m('Loops', 'Easy', 'Which values does range(2, 5) produce?', ['2, 3, 4', '2, 3, 4, 5', '3, 4, 5', '0, 1, 2'], 'The stop value is excluded.'),
  m('Loops', 'Medium', 'When does a for loop’s else block run?', ['When the loop ends without break', 'Only after break', 'Only if the loop never runs', 'After every iteration'], 'break skips the else block.'),
  o('Loops', 'Easy', 'for i in range(3):\n    print(i)', '0\n1\n2', 'range(3) starts at 0.'),
  o('Loops', 'Hard', 'for i in range(3):\n    for j in range(3):\n        if j == i:\n            break\n        print(i, j)', '1 0\n2 0\n2 1', 'break leaves only the inner loop.'),
  m('Lists', 'Easy', 'Which method adds one item to the end of a list?', ['append()', 'extend()', 'insert()', 'add()'], 'append adds its argument as a single item.'),
  o('Lists', 'Medium', 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)', '[1, 2, 3]', 'a and b refer to the same list.'),
  o('Lists', 'Easy', 'print([1, 2, 3, 4][::-2])', '[4, 2]', 'It steps backwards by two.'),
  m('Functions', 'Easy', 'What does a function return without a return statement?', ['None', '0', 'False', 'An error'], 'Python returns None implicitly.'),
  o('Functions', 'Hard', 'def f(x, seen=[]):\n    seen.append(x)\n    return seen\nf(1)\nprint(f(2))', '[1, 2]', 'The default list is created once.'),
  m('Dictionaries', 'Easy', 'Which call avoids KeyError for a missing key?', ['d.get(k)', 'd[k]', 'd.pop(k)', 'd.__getitem__(k)'], 'get returns None by default.'),
  o('Dictionaries', 'Medium', 'd = {"a": 1}\nd["a"] += 2\nd["b"] = 0\nprint(len(d), d["a"])', '2 3', 'There are two keys and a is now 3.'),
  c('Tuples', 'Easy', 'Read integers separated by spaces, store them in a tuple and print the first and last.', 't = tuple(input().split())\nprint(t[0], t[-1])', [['4 5 6', '4 6'], ['9', '9 9']]),
  c('Dictionaries', 'Hard', 'Read a word and print its most frequent letter. On a tie, print the one that appears first.', 's = input()\nprint(max(s, key=s.count))', [['banana', 'a'], ['zoo', 'o']]),
  c('Functions', 'Medium', 'Write a factorial function. Read n and print the factorial of n.', 'def fact(n):\n    return 1 if n < 2 else n * fact(n - 1)\nprint(fact(int(input())))', [['5', '120'], ['0', '1']])
]
export const shuffle = <T,>(a: T[]) => a.map(v => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(p => p[1])
