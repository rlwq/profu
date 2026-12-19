export type Subject = "math" | "rom" | "hist";

/** One line of the official marking scheme. `rule` says how the points inside the step are given. */
export type Step = { points: number; text: string; rule?: string };

export type Source = { label: string; text?: string; image?: string; seen?: string; from?: string };

export type Task = {
  number: number;
  topic: string;
  points: number;
  text: string;
  /** Right or possible answer from the marking scheme. */
  answer: string;
  /** Boxes that take one exact value each, so code can check them. */
  blanks?: { label: string; value: string }[];
  image?: string;
  caption?: string;
  /** What the picture shows, for a model that cannot see it. Not shown to the pupil: it may give the answer away. */
  seen?: string;
  /** Labels of the exam sources that the task refers to. */
  sources?: string[];
  steps: Step[];
  note?: string;
  /** Nothing to write here: the points are for spelling and punctuation in all the other answers. */
  whole?: boolean;
};

export type Exam = {
  subject: Subject;
  year: number;
  date: string;
  minutes: number;
  points: number;
  language: "ru" | "ro";
  rules: string[];
  sources?: Source[];
  tasks: Task[];
};
