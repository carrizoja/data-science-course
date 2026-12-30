import { useEffect, useRef, useState } from "react";
import { localePath, ui, type Locale } from "../../i18n";
import { passesQuiz, passingScore, recordQuiz, scoreQuiz } from "../../progress/quizzes";
import { progressStore } from "../../progress/use-progress";

/** Text is already in the language of the content. */
export type QuizData = {
  moduleId: string;
  questions: {
    id: string;
    lesson: string;
    lessonTitle: string;
    prompt: string;
    code?: string;
    options: { id: string; text: string }[];
    answer: string;
    explanation: string;
  }[];
};

type Props = {
  /** Language of the page. */
  locale: Locale;
  /** Language of the quiz, which is English when it has no translation. */
  contentLocale: Locale;
  data: QuizData;
};

type Attempt = { questionId: string; correct: boolean };

export default function Quiz({ locale, contentLocale, data }: Props) {
  const text = ui[locale];
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [attempt, setAttempt] = useState<Attempt[]>([]);
  const [notice, setNotice] = useState("");
  const [finished, setFinished] = useState(false);
  const questionRef = useRef<HTMLFieldSetElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  // Keyboard and screen reader users continue at the new content, but opening the page does not move focus.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (finished ? resultRef : questionRef).current?.focus();
  }, [index, finished]);

  const total = data.questions.length;
  const question = data.questions[index]!;
  const correctCount = attempt.filter((answer) => answer.correct).length;

  function submit() {
    if (selected === null) {
      setNotice(text.quizChooseAnswer);
      return;
    }
    const correct = selected === question.answer;
    const next = [...attempt, { questionId: question.id, correct }];
    setAttempt(next);
    setSubmitted(true);
    setNotice("");
    if (index === total - 1) {
      const score = scoreQuiz(next.filter((answer) => answer.correct).length, total);
      progressStore.update((latest) => recordQuiz(latest, data.moduleId, score, new Date().toISOString()));
    }
  }

  function advance() {
    if (!submitted) {
      submit();
      return;
    }
    moveFocus.current = true;
    if (index < total - 1) {
      setIndex(index + 1);
      setSelected(null);
      setSubmitted(false);
      setNotice("");
      return;
    }
    setFinished(true);
  }

  function retake() {
    moveFocus.current = true;
    setIndex(0);
    setSelected(null);
    setSubmitted(false);
    setAttempt([]);
    setNotice("");
    setFinished(false);
  }

  if (finished) {
    const score = scoreQuiz(correctCount, total);
    const passed = passesQuiz(score);
    const reviews = data.questions.filter((entry) =>
      attempt.some((answer) => answer.questionId === entry.id && !answer.correct),
    );
    const lessons = reviews
      .map((entry) => ({ id: entry.lesson, title: entry.lessonTitle }))
      .filter((lesson, position, all) => all.findIndex((entry) => entry.id === lesson.id) === position);
    return (
      <div lang={locale} className="mt-4">
        <div ref={resultRef} tabIndex={-1} role="group" aria-labelledby="quiz-score quiz-verdict">
          <p id="quiz-score" className="text-lg font-bold">{text.quizScore(correctCount, total)}</p>
          <p id="quiz-verdict" className="mt-2 font-bold">{passed ? text.quizPassed : text.quizFailed(passingScore)}</p>
        </div>
        {lessons.length > 0 && (
          <div className="mt-6">
            <h2 className="text-xl font-bold">{text.quizReview}</h2>
            <ul lang={contentLocale} className="mt-2 list-disc ps-5">
              {lessons.map((lesson) => (
                <li key={lesson.id} className="mt-2">
                  <a className="link" href={localePath(locale, `/learn/${data.moduleId}/${lesson.id}/`)}>
                    {lesson.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-6">
          <button type="button" className="button" onClick={retake}>
            {text.quizRetake}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div lang={locale} className="mt-4">
      <p id="quiz-progress" className="text-base font-bold">{text.quizQuestion(index + 1, total)}</p>
      <fieldset ref={questionRef} tabIndex={-1} aria-describedby="quiz-progress" className="mt-4 min-w-0">
        <legend className="text-xl font-bold" lang={contentLocale}>
          {question.prompt}
        </legend>
        {question.code !== undefined && (
          <pre className="code mt-3" tabIndex={0} role="region" aria-label={text.codeSample}>
            <code>{question.code}</code>
          </pre>
        )}
        <ul className="mt-4 space-y-3">
          {question.options.map((option) => {
            const isAnswer = submitted && option.id === question.answer;
            const isWrong = submitted && option.id === selected && option.id !== question.answer;
            return (
              <li key={option.id}>
                <label className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option.id}
                    checked={selected === option.id}
                    disabled={submitted}
                    onChange={() => {
                      setSelected(option.id);
                      setNotice("");
                    }}
                  />
                  <span lang={contentLocale}>{option.text}</span>
                  {isAnswer && (
                    <span className="font-bold">
                      <span aria-hidden="true">✓ </span>
                      {text.quizCorrectAnswer}
                    </span>
                  )}
                  {isWrong && (
                    <span className="font-bold">
                      <span aria-hidden="true">✗ </span>
                      {text.quizYourAnswer}
                    </span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div role="status" className="mt-4">
        {notice && <p className="font-bold">{notice}</p>}
        {submitted && (
          <div className="border-s-8 border-ink bg-mist px-5 py-4">
            <p className="font-bold">{selected === question.answer ? text.quizCorrect : text.quizIncorrect}</p>
            <p className="mt-2" lang={contentLocale}>
              {question.explanation}
            </p>
          </div>
        )}
      </div>
      <div className="mt-6">
        {/* The same button submits and moves on, so a double click or a held key must not skip the feedback. */}
        <button
          type="button"
          className="button"
          onClick={(event) => {
            if (event.detail <= 1) advance();
          }}
          onKeyDown={(event) => {
            if (event.repeat && event.key === "Enter") event.preventDefault();
          }}
        >
          {!submitted ? text.quizSubmitAnswer : index === total - 1 ? text.quizSeeResults : text.quizNextQuestion}
        </button>
      </div>
    </div>
  );
}
