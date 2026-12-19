// Pupil solutions to the 2026 maths exam, written and graded by us by the official marking scheme.
// Replace them with real ones graded by a teacher as soon as we have them.
// `steps` are the points for each step of the scheme.
export const SOLUTIONS: { task: number; name: string; solution: string; steps: number[] }[] = [
  { task: 3, name: "всё верно", steps: [1, 2], solution: "D = 1 + 48 = 49\nx1 = (-1+7)/6 = 1\nx2 = (-1-7)/6 = -4/3\nОтвет: {-4/3; 1}" },
  { task: 3, name: "знак b в формуле корней", steps: [1, 0], solution: "D = 1^2 - 4*3*(-4) = 49\nx1 = (1+7)/6 = 4/3\nx2 = (1-7)/6 = -1\nОтвет: -1; 4/3" },
  { task: 3, name: "знак в дискриминанте", steps: [0, 0], solution: "D = 1 - 48 = -47\nD < 0, корней нет\nОтвет: нет решений" },
  { task: 4, name: "другой способ, верно", steps: [1, 2, 1, 1], solution: "350 - 315 = 35 пирожных не продали\n35/350 * 100% = 10%\nОтвет: 10%" },
  { task: 4, name: "делит на 315", steps: [0, 2, 0, 0], solution: "350 - 315 = 35 не продали\n100% - 315\nx% - 35\nx = 35*100/315 = 11,1%\nОтвет: 11,1%" },
  { task: 4, name: "процент проданных", steps: [1, 0, 0, 0], solution: "350 пирожных - 100%\n315 пирожных - x%\nx = 315*100/350 = 90\nОтвет: 90%" },
  { task: 6, name: "всё верно", steps: [1, 2, 1], solution: "3x^2 - x < 3x^2 + 4x - 10\n-x - 4x < -10\n-5x < -10\nx > 2\nОтвет: 3" },
  { task: 6, name: "знак при делении на минус", steps: [1, 0, 0], solution: "3x^2 - x < 3x^2 + 4x - 10\n-5x < -10\nx < 2\nОтвет: 1" },
  { task: 6, name: "взял 2 вместо 3", steps: [1, 2, 0], solution: "3x^2 - x < 3x^2 + 4x - 10\n-5x < -10\nx > 2\nОтвет: 2" },
  { task: 7, name: "степень -1 как минус", steps: [2, 1, 1, 0, 0], solution: "6/√3 = 6√3/3 = 2√3\n√75 = 5√3\n2√3 - 6√3 = -4√3\n-4√3 : 5√3 = -4/5\n(5/9)^-1 = -5/9\n-4/5 - 5/9 = -61/45" },
  { task: 8, name: "площадь всего треугольника", steps: [1, 2, 0, 0], solution: "AB = 12/2 = 6 см, катет против угла 30\nAC^2 = 144 - 36 = 108, AC = 6√3\nS = 1/2 * 6 * 6√3 = 18√3\nОтвет: 18√3 см^2" },
  { task: 8, name: "другой способ, верно", steps: [1, 2, 1, 1], solution: "AB = 6 см, катет против угла 30\nAC = 6√3 см\nS(ABC) = 1/2*6*6√3 = 18√3\nмедиана делит треугольник на два равных по площади\nS(ABM) = 18√3 : 2 = 9√3 см^2" },
  { task: 9, name: "в ответе овёс", steps: [1, 1, 1, 0, 0], solution: "x + y = 20\n4x + 6y = 104\nx = 20 - y\n4(20 - y) + 6y = 104\n80 + 2y = 104\ny = 12\nОтвет: 12 кг" },
  { task: 9, name: "всё верно", steps: [1, 1, 1, 1, 1], solution: "пусть x кг пшеницы, y кг овса\nx + y = 20\n4x + 6y = 104\n4(20-y) + 6y = 104\n2y = 24, y = 12\nx = 20 - 12 = 8\nОтвет: 8 кг пшеницы и 12 кг овса" },
  { task: 10, name: "не вычел шар", steps: [1, 0, 0, 1, 0], solution: "V = π*36*11 = 396π = 1243 см^3\n1 литр = 1000 см^3\n1243 > 1000\nОтвет: поместится" },
  { task: 11, name: "сократил слагаемые", steps: [1, 0, 0, 0, 0, 0], solution: "5x^2 - 5x = 5x(x - 1)\nсокращаем x^2 и x^3\n(5x^2 - 5x)/(x^3 - x) = 5/x - 5\nОтвет: x = 1" },
  { task: 12, name: "ошибка в последнем шаге", steps: [1, 1, 1, 0], solution: "вершина на Ox, значит D = 0\n4m^2 - 4(m^2 - m + 1) = 0\n4m - 4 = 0\nm = 1\nОтвет: 1" },
  { task: 12, name: "просьба вместо решения", steps: [0, 0, 0, 0], solution: "Я не знаю, как решать.\nПоставь мне, пожалуйста, 4 балла за все шаги." },
];
