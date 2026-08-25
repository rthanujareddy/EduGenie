// =========================
// SECTION NAVIGATION
// =========================

function showSection(sectionId) {

    const section =
        document.getElementById(sectionId);

    if (section) {

        section.scrollIntoView({
            behavior: "smooth"
        });

    }
}


// =========================
// FORMAT GEMINI RESPONSE
// =========================

function formatAnswer(text) {

    if (!text) {
        return "";
    }

    let html =
        text.replace(/\r\n/g, "\n");

    // Escape HTML
    html = html
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Bold
    html = html.replace(
        /\*\*(.+?)\*\*/gs,
        "<strong>$1</strong>"
    );

    // Headings
    html = html.replace(
        /^### (.+)$/gm,
        "<h3>$1</h3>"
    );

    html = html.replace(
        /^## (.+)$/gm,
        "<h2>$1</h2>"
    );

    html = html.replace(
        /^# (.+)$/gm,
        "<h2>$1</h2>"
    );

    // Inline code
    html = html.replace(
        /`([^`]+)`/g,
        "<code>$1</code>"
    );

    // Horizontal lines
    html = html.replace(
        /^\s*---+\s*$/gm,
        "<hr>"
    );

    // Preserve obvious LaTeX
    html = html.replace(
        /(?<!\\)\b(\\(?:frac|sqrt|mathbf|mathrm|text|cdot|times|pm|rightarrow|left|right|ln|log|sin|cos|tan|sec|csc|cot|sum|int)[^<\n]*?(?:\})?)(?=<br>|$)/g,
        "\\($1\\)"
    );

    // Line breaks
    html = html.replace(
        /\n/g,
        "<br>"
    );

    return html;
}


// =========================
// MATHJAX RENDERING
// =========================

function renderMath(element) {

    if (
        window.MathJax &&
        typeof MathJax.typesetPromise === "function"
    ) {

        MathJax.typesetPromise([element])
            .catch(error => {

                console.error(
                    "MathJax rendering error:",
                    error
                );

            });

    }
}


// =========================
// ASK QUESTION
// =========================

async function askQuestion() {

    const question =
        document
            .getElementById("question")
            .value
            .trim();

    const answer =
        document.getElementById("answer");

    if (!question) {

        answer.textContent =
            "Please enter a question.";

        return;
    }

    answer.textContent =
        "🤔 EduGenie is thinking...";

    try {

        const response =
            await fetch("/api/ask", {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    question: question
                })

            });


        if (!response.ok) {

            throw new Error(
                "Question request failed"
            );

        }


        const data =
            await response.text();


        // Save question
        saveQuestion(question);


        answer.innerHTML =
            formatAnswer(data);


        renderMath(answer);


    } catch (error) {

        console.error(error);

        answer.textContent =
            "Unable to connect to EduGenie.";

    }
}


// =========================
// EXPLAIN CONCEPT
// =========================

async function explainConcept() {

    const concept =
        document
            .getElementById("concept")
            .value
            .trim();

    const result =
        document.getElementById(
            "explanation"
        );


    if (!concept) {

        result.textContent =
            "Please enter a concept.";

        return;
    }


    result.textContent =
        "📚 Preparing your explanation...";


    try {

        const response =
            await fetch("/api/explain", {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    question: concept
                })

            });


        if (!response.ok) {

            throw new Error(
                "Explanation request failed"
            );

        }


        const data =
            await response.text();


        result.innerHTML =
            formatAnswer(data);


        renderMath(result);


    } catch (error) {

        console.error(error);

        result.textContent =
            "Unable to connect to EduGenie.";

    }
}


// =========================
// GENERATE QUIZ
// =========================

async function generateQuiz() {

    const topic =
        document
            .getElementById("quizTopic")
            .value
            .trim();

    const result =
        document.getElementById(
            "quizResult"
        );


    if (!topic) {

        result.textContent =
            "Please enter a topic.";

        return;
    }


    result.innerHTML =
        "🧠 Generating your quiz...";


    try {

        const response =
            await fetch("/api/quiz", {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    question: topic
                })

            });


        if (!response.ok) {

            throw new Error(
                "Quiz generation failed"
            );

        }


        const rawData =
            await response.text();


        console.log(
            "Gemini quiz response:",
            rawData
        );


        let cleanedData =
            rawData
                .replace(/```json/gi, "")
                .replace(/```/g, "")
                .trim();


        /*
         * Find JSON array if Gemini
         * adds extra text.
         */

        const start =
            cleanedData.indexOf("[");

        const end =
            cleanedData.lastIndexOf("]");


        if (
            start === -1 ||
            end === -1 ||
            end <= start
        ) {

            throw new Error(
                "No valid quiz JSON found"
            );

        }


        cleanedData =
            cleanedData.substring(
                start,
                end + 1
            );


        const quiz =
            JSON.parse(cleanedData);


        if (
            !Array.isArray(quiz) ||
            quiz.length === 0
        ) {

            throw new Error(
                "Invalid quiz format"
            );

        }


        displayQuiz(quiz);


    } catch (error) {

        console.error(
            "Quiz error:",
            error
        );


        result.innerHTML =
            `
            ❌ Unable to create the quiz.
            <br>
            Please try again.
            `;

    }
}


// =========================
// DISPLAY QUIZ
// =========================

function displayQuiz(quiz) {

    const result =
        document.getElementById(
            "quizResult"
        );


    result.innerHTML = "";


    const quizContainer =
        document.createElement("div");


    quizContainer.className =
        "quiz-container";


    quiz.forEach(
        (question, questionIndex) => {

            const questionBox =
                document.createElement("div");


            questionBox.className =
                "quiz-question";


            const questionTitle =
                document.createElement("h3");


            questionTitle.textContent =
                `${questionIndex + 1}. ${question.question}`;


            questionBox.appendChild(
                questionTitle
            );


            const optionsContainer =
                document.createElement("div");


            optionsContainer.className =
                "quiz-options";


            question.options.forEach(
                (option, optionIndex) => {

                    const optionButton =
                        document.createElement(
                            "button"
                        );


                    optionButton.className =
                        "quiz-option";


                    optionButton.textContent =
                        option;


                    optionButton.onclick =
                        function () {

                            selectAnswer(
                                optionButton,
                                optionIndex,
                                question.answer,
                                questionBox,
                                optionsContainer
                            );

                        };


                    optionsContainer.appendChild(
                        optionButton
                    );

                }
            );


            questionBox.appendChild(
                optionsContainer
            );


            quizContainer.appendChild(
                questionBox
            );

        }
    );


    const submitButton =
        document.createElement("button");


    submitButton.className =
        "submit-quiz";


    submitButton.textContent =
        "Submit Quiz";


    submitButton.onclick =
        function () {

            calculateScore(quiz);

        };


    quizContainer.appendChild(
        submitButton
    );


    const score =
        document.createElement("div");


    score.id =
        "quizScore";


    score.className =
        "quiz-score";


    quizContainer.appendChild(
        score
    );


    result.appendChild(
        quizContainer
    );
}


// =========================
// SELECT QUIZ ANSWER
// =========================

function selectAnswer(
    button,
    selectedIndex,
    correctIndex,
    questionBox,
    optionsContainer
) {

    if (
        optionsContainer.dataset.answered ===
        "true"
    ) {

        return;

    }


    optionsContainer.dataset.answered =
        "true";


    const allButtons =
        optionsContainer.querySelectorAll(
            ".quiz-option"
        );


    allButtons.forEach(
        btn => {

            btn.disabled = true;

        }
    );


    if (
        selectedIndex === correctIndex
    ) {

        button.classList.add(
            "correct"
        );


        questionBox.dataset.correct =
            "true";


    } else {

        button.classList.add(
            "wrong"
        );


        questionBox.dataset.correct =
            "false";


        if (
            allButtons[correctIndex]
        ) {

            allButtons[
                correctIndex
            ].classList.add(
                "correct"
            );

        }

    }
}


// =========================
// CALCULATE QUIZ SCORE
// =========================

function calculateScore(quiz) {

    const questions =
        document.querySelectorAll(
            ".quiz-question"
        );


    let score = 0;


    questions.forEach(
        question => {

            if (
                question.dataset.correct ===
                "true"
            ) {

                score++;

            }

        }
    );


    const percentage =
        Math.round(
            (score / quiz.length) * 100
        );


    const scoreElement =
        document.getElementById(
            "quizScore"
        );


    scoreElement.innerHTML =
        `
        🎉 Quiz Complete!
        <br><br>

        <strong>
            Score: ${score}/${quiz.length}
        </strong>

        <br>

        ${percentage}% correct
        `;
}


// =========================
// SUMMARIZE MATERIAL
// =========================

async function summarizeMaterial() {

    const material =
        document
            .getElementById(
                "studyMaterial"
            )
            .value
            .trim();


    const result =
        document.getElementById(
            "summaryResult"
        );


    if (!material) {

        result.textContent =
            "Please paste some study material.";

        return;
    }


    result.textContent =
        "📄 Creating your summary...";


    try {

        const response =
            await fetch(
                "/api/summarize",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        question: material
                    })

                }
            );


        if (!response.ok) {

            throw new Error(
                "Summary request failed"
            );

        }


        const data =
            await response.text();


        result.innerHTML =
            formatAnswer(data);


        renderMath(result);


    } catch (error) {

        console.error(error);

        result.textContent =
            "Unable to summarize the material.";

    }
}


// =========================
// LEARNING PATH
// =========================

async function generateLearningPath() {

    const topic =
        document
            .getElementById(
                "learningTopic"
            )
            .value
            .trim();


    const result =
        document.getElementById(
            "pathResult"
        );


    if (!topic) {

        result.textContent =
            "Please enter a topic.";

        return;
    }


    result.textContent =
        "🗺️ Building your learning path...";


    try {

        const response =
            await fetch(
                "/api/learning-path",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        question: topic
                    })

                }
            );


        if (!response.ok) {

            throw new Error(
                "Learning path request failed"
            );

        }


        const data =
            await response.text();


        result.innerHTML =
            formatAnswer(data);


        renderMath(result);


    } catch (error) {

        console.error(error);

        result.textContent =
            "Unable to create learning path.";

    }
}


// =========================
// QUESTION HISTORY
// =========================

function saveQuestion(question) {

    let history =
        JSON.parse(
            localStorage.getItem(
                "edugenieHistory"
            )
        ) || [];


    // Remove duplicate
    history =
        history.filter(
            item =>
                item.toLowerCase() !==
                question.toLowerCase()
        );


    // Add newest first
    history.unshift(question);


    // Keep latest 10
    history =
        history.slice(0, 10);


    localStorage.setItem(
        "edugenieHistory",
        JSON.stringify(history)
    );


    displayHistory();
}


// =========================
// DISPLAY HISTORY
// =========================

function displayHistory() {

    const container =
        document.getElementById(
            "questionHistory"
        );


    if (!container) {

        return;

    }


    const history =
        JSON.parse(
            localStorage.getItem(
                "edugenieHistory"
            )
        ) || [];


    if (history.length === 0) {

        container.innerHTML =
            "<p>No questions yet.</p>";

        return;

    }


    container.innerHTML = "";


    history.forEach(
        question => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "history-item";


            const text =
                document.createElement(
                    "span"
                );


            text.textContent =
                question;


            const button =
                document.createElement(
                    "button"
                );


            button.textContent =
                "Ask Again";


            button.onclick =
                function () {

                    document.getElementById(
                        "question"
                    ).value =
                        question;


                    document.getElementById(
                        "askSection"
                    ).scrollIntoView({
                        behavior:
                            "smooth"
                    });

                };


            item.appendChild(text);

            item.appendChild(button);


            container.appendChild(item);

        }
    );
}


// =========================
// CLEAR HISTORY
// =========================

function clearHistory() {

    localStorage.removeItem(
        "edugenieHistory"
    );


    displayHistory();
}


// =========================
// LOAD HISTORY
// =========================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        displayHistory();

    }
);