// Values are LaTeX strings. Lists in each group line up by index.
const DEGREES = ["0^\\circ", "30^\\circ", "45^\\circ", "60^\\circ", "90^\\circ", "120^\\circ", "135^\\circ", "150^\\circ", "180^\\circ", "210^\\circ", "225^\\circ", "240^\\circ", "270^\\circ", "300^\\circ", "315^\\circ", "330^\\circ"];
const RADIANS = ["0", "\\frac{1}{6}\\pi", "\\frac{1}{4}\\pi", "\\frac{1}{3}\\pi", "\\frac{1}{2}\\pi", "\\frac{2}{3}\\pi", "\\frac{3}{4}\\pi", "\\frac{5}{6}\\pi", "\\pi", "\\frac{7}{6}\\pi", "\\frac{5}{4}\\pi", "\\frac{4}{3}\\pi", "\\frac{3}{2}\\pi", "\\frac{5}{3}\\pi", "\\frac{7}{4}\\pi", "\\frac{11}{6}\\pi"];
const SIN = ["0", "\\frac{1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{3}}{2}", "1", "\\frac{\\sqrt{3}}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{1}{2}", "0", "-\\frac{1}{2}", "-\\frac{\\sqrt{2}}{2}", "-\\frac{\\sqrt{3}}{2}", "-1", "-\\frac{\\sqrt{3}}{2}", "-\\frac{\\sqrt{2}}{2}", "-\\frac{1}{2}"];
const COS = ["1", "\\frac{\\sqrt{3}}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{1}{2}", "0", "-\\frac{1}{2}", "-\\frac{\\sqrt{2}}{2}", "-\\frac{\\sqrt{3}}{2}", "-1", "-\\frac{\\sqrt{3}}{2}", "-\\frac{\\sqrt{2}}{2}", "-\\frac{1}{2}", "0", "\\frac{1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{3}}{2}"];
// \emptyset means undefined
const TAN = ["0", "\\frac{\\sqrt{3}}{3}", "1", "\\sqrt{3}", "\\emptyset", "-\\sqrt{3}", "-1", "-\\frac{\\sqrt{3}}{3}", "0", "\\frac{\\sqrt{3}}{3}", "1", "\\sqrt{3}", "\\emptyset", "-\\sqrt{3}", "-1", "-\\frac{\\sqrt{3}}{3}"];

const ARCSIN_INPUTS = ["0", "\\frac{1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{3}}{2}", "1", "-\\frac{\\sqrt{3}}{2}", "-\\frac{\\sqrt{2}}{2}", "-\\frac{1}{2}", "-1"];
const ARCSIN = ["0", "\\frac{\\pi}{6}", "\\frac{\\pi}{4}", "\\frac{\\pi}{3}", "\\frac{\\pi}{2}", "-\\frac{\\pi}{3}", "-\\frac{\\pi}{4}", "-\\frac{\\pi}{6}", "-\\frac{\\pi}{2}"];
const ARCCOS_INPUTS = ["1", "\\frac{1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{3}}{2}", "0", "-\\frac{\\sqrt{3}}{2}", "-\\frac{\\sqrt{2}}{2}", "-\\frac{1}{2}", "-1"];
const ARCCOS = ["0", "\\frac{\\pi}{3}", "\\frac{\\pi}{4}", "\\frac{\\pi}{6}", "\\frac{\\pi}{2}", "\\frac{5\\pi}{6}", "\\frac{3\\pi}{4}", "\\frac{2\\pi}{3}", "\\pi"];
const ARCTAN_INPUTS = ["0", "\\frac{\\sqrt{3}}{3}", "1", "\\sqrt{3}", "-\\sqrt{3}", "-1", "-\\frac{\\sqrt{3}}{3}"];
const ARCTAN = ["0", "\\frac{\\pi}{6}", "\\frac{\\pi}{4}", "\\frac{\\pi}{3}", "-\\frac{\\pi}{3}", "-\\frac{\\pi}{4}", "-\\frac{\\pi}{6}"];

// [inputs, answers, prefix, suffix]
const PROBLEM_TYPES = [
    [DEGREES, RADIANS, "", ""],
    [RADIANS, DEGREES, "", ""],
    [DEGREES, SIN, "\\sin{(", ")}"],
    [RADIANS, SIN, "\\sin{(", ")}"],
    [DEGREES, COS, "\\cos{(", ")}"],
    [RADIANS, COS, "\\cos{(", ")}"],
    [DEGREES, TAN, "\\tan{(", ")}"],
    [RADIANS, TAN, "\\tan{(", ")}"],
    [ARCSIN_INPUTS, ARCSIN, "\\sin^{-1}{(", ")}"],
    [ARCCOS_INPUTS, ARCCOS, "\\cos^{-1}{(", ")}"],
    [ARCTAN_INPUTS, ARCTAN, "\\tan^{-1}{(", ")}"],
];

// Every distinct question, so each one is picked equally often.
const PROBLEMS = new Map();
for (const [inputs, answers, prefix, suffix] of PROBLEM_TYPES) {
    inputs.forEach((input, i) => {
        PROBLEMS.set(prefix + input + suffix, { correct: answers[i], choices: [...new Set(answers)] });
    });
}
const PROMPTS = [...PROBLEMS.keys()];

const problemEl = document.getElementById("problem");
const streakEl = document.getElementById("streak");
const timerBar = document.getElementById("timer");
const timerSlider = document.getElementById("config-timer");
const timerText = document.getElementById("config-timer-text");
const buttons = [...document.getElementsByClassName("ans-button")];

let correctIndex = 0;
let streak = 0;
let busy = false;
let timerId = null;

const randomInt = (n) => Math.floor(Math.random() * n);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const showProblem = () => {
    const prompt = PROMPTS[randomInt(PROMPTS.length)];
    const { correct, choices } = PROBLEMS.get(prompt);

    // Three different wrong answers, none equal to the correct one.
    const wrong = choices.filter((a) => a !== correct);
    for (let k = wrong.length - 1; k > 0; k--) {
        const j = randomInt(k + 1);
        [wrong[k], wrong[j]] = [wrong[j], wrong[k]];
    }

    const elements = [problemEl, ...buttons];
    MathJax.typesetClear(elements);
    problemEl.textContent = "\\[" + prompt + "\\]";
    correctIndex = randomInt(4);
    buttons.forEach((button, slot) => {
        const value = slot === correctIndex ? correct : wrong.pop();
        button.textContent = "\\[" + value + "\\]";
    });
    MathJax.typeset(elements);
};

const startTimer = () => {
    const duration = timerSlider.value * 1000;
    const start = performance.now();
    timerBar.value = 100;
    timerId = setInterval(() => {
        const left = 100 * (1 - (performance.now() - start) / duration);
        if (left <= 0) {
            timerBar.value = 0;
            choose(null);
        } else {
            timerBar.value = left;
        }
    }, 10);
};

const nextProblem = () => {
    showProblem();
    streakEl.innerText = "Streak: " + streak;
    startTimer();
};

const flash = async (classesByIndex, ms) => {
    classesByIndex.forEach((cls, i) => cls && buttons[i].classList.add(cls));
    await sleep(ms);
    classesByIndex.forEach((cls, i) => cls && buttons[i].classList.remove(cls));
};

// n is the chosen button, or null when time runs out.
const choose = async (n) => {
    if (busy) return;
    busy = true;
    clearInterval(timerId);

    if (n === correctIndex) {
        streak++;
        await flash(buttons.map((_, i) => (i === n ? "correct" : null)), 100);
    } else {
        streak = 0;
        const classes = buttons.map((_, i) => {
            if (i === correctIndex) return "correct";
            if (n === null || i === n) return "wrong";
            return null;
        });
        await flash(classes, 500);
    }

    nextProblem();
    busy = false;
};

document.addEventListener("keydown", (event) => {
    const keys = ["Digit1", "Digit2", "Digit3", "Digit4"];
    const n = keys.indexOf(event.code);
    if (n !== -1) choose(n);
});

buttons.forEach((button, i) => {
    button.addEventListener("pointerdown", () => choose(i));
});

const updateTimerText = () => {
    const secs = timerSlider.value;
    timerText.innerText = secs + (Number(secs) === 1 ? " sec" : " secs");
};
// Timer setting: ?time=N in the link wins, then the last value used here, then the default.
const startTime = new URLSearchParams(location.search).get("time") ?? localStorage.getItem("trig-speedtest-time");
if (Number(startTime) > 0) timerSlider.value = startTime;
timerSlider.addEventListener("input", () => {
    localStorage.setItem("trig-speedtest-time", timerSlider.value);
    updateTimerText();
});
updateTimerText();

// Wait for MathJax to load before the first problem.
window.addEventListener("load", nextProblem);
