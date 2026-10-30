const tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

let player;
let checkTimeInterval;
let currentQuestionIndex = 0;
let activeQuestions = [];
let score = 0;
let isAnswered = false;

const questionCounter = document.getElementById('question-counter');
const scoreDisplay = document.getElementById('score-display');
const questionTitle = document.getElementById('question-title');
const QUESTIONS_PER_GAME = 5;

const optionButtons = document.querySelectorAll('.option-btn');
const feedbackBox = document.getElementById('feedback-box');
const feedbackMessage = document.getElementById('feedback-message');

const playSceneBtn = document.getElementById('play-scene-btn');
const volumeSlider = document.getElementById('volume-slider');

const quizSection = document.getElementById('quiz');
const resultSection = document.getElementById('result-box');
const finalScoreText = document.getElementById('final-score-text');
const highScoreText = document.getElementById('high-score-text');
const restartBtn = document.getElementById('restart-btn');

function onYouTubeIframeAPIReady() {
    const firstQuestion = quizQuestions[currentQuestionIndex];

    player = new YT.Player('player', {
        videoId: firstQuestion.videoId,
        playerVars: {
            'autoplay': 0,
            'controls': 0,
            'disablekb': 1,
            'rel': 0,
            'fs': 0,
            'modestbranding': 1,
            'start': firstQuestion.startTime,
            'origin': window.location.origin
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange
        }
    });
}

function shuffleQuestions() {
    for (let i = quizQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [quizQuestions[i], quizQuestions[j]] = [quizQuestions[j], quizQuestions[i]];
    }


    activeQuestions = quizQuestions.slice(0, QUESTIONS_PER_GAME);
}

function onPlayerReady(event) {
    console.log("Odtwarzacz gotowy.");
    shuffleQuestions();
    loadQuestion();
}

function loadQuestion() {
    const q = activeQuestions[currentQuestionIndex];
    isAnswered = false;

    if (questionCounter) questionCounter.textContent = `Pytanie: ${currentQuestionIndex + 1} / ${activeQuestions.length}`;
    if (scoreDisplay) scoreDisplay.textContent = `Wynik: ${score} pkt`;
    if (questionTitle) questionTitle.textContent = `${q.movieTitle} – ${q.question}`;

    optionButtons.forEach((btn, index) => {
        btn.textContent = q.options[index];
        btn.classList.remove('correct', 'wrong');
        btn.disabled = false;
        btn.onclick = () => handleAnswer(index);
    });

    feedbackBox.classList.add('hidden');

    if (player && typeof player.cueVideoById === 'function') {
        player.cueVideoById({
            videoId: q.videoId,
            startSeconds: q.startTime
        });
    }
}


playSceneBtn.addEventListener('click', () => {
    if (player) {
        clearInterval(checkTimeInterval);
        const q = activeQuestions[currentQuestionIndex];
        isAnswered = false;
        feedbackBox.classList.add('hidden');
        optionButtons.forEach(btn => btn.classList.remove('correct', 'wrong'));

        player.unMute();
        player.setVolume(volumeSlider.value);
        player.seekTo(q.startTime);
        player.playVideo();
    }
});

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        clearInterval(checkTimeInterval);
        checkTimeInterval = setInterval(checkVideoTime, 100);
    } else {
        clearInterval(checkTimeInterval);
    }
}

function checkVideoTime() {
    if (player && typeof player.getCurrentTime === 'function') {
        const currentTime = player.getCurrentTime();
        const q = activeQuestions[currentQuestionIndex];

        if (!isAnswered && currentTime >= q.pauseTime) {
            player.pauseVideo();
            clearInterval(checkTimeInterval);
        } else if (isAnswered && currentTime >= q.endTime) {
            player.pauseVideo();
            clearInterval(checkTimeInterval);
        }
    }
}

volumeSlider.addEventListener('input', (e) => {
    if (player && typeof player.setVolume === 'function') {
        player.setVolume(e.target.value);
    }
});

function enableOptions() {
    optionButtons.forEach((btn, index) => {
        btn.disabled = false;
        btn.onclick = () => handleAnswer(index);
    });
}


function handleAnswer(selectedIndex) {
    if (isAnswered) return;
    isAnswered = true;
    const q = activeQuestions[currentQuestionIndex];
    if (selectedIndex === q.correctAnswer) {
        score++;
        if (scoreDisplay) scoreDisplay.textContent = `Wynik: ${score} pkt`;
        optionButtons[selectedIndex].classList.add('correct');
        feedbackMessage.textContent = "Poprawna odpowiedź!";
    } else {
        optionButtons[selectedIndex].classList.add('wrong');
        optionButtons[q.correctAnswer].classList.add('correct');
        feedbackMessage.textContent = "Zła odpowiedź!";
    }

    feedbackBox.classList.remove('hidden');

    if (player) {
        player.playVideo();
    }
}

optionButtons.forEach((btn, index) => {
    btn.disabled = false;
    btn.onclick = () => handleAnswer(index);
});

const nextBtn = document.getElementById('next-btn');

if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        currentQuestionIndex++;
        
        if (currentQuestionIndex < activeQuestions.length) {
            loadQuestion();
        } else {
            showResults();
        }
    });
}

function showResults() {
    quizSection.classList.add('hidden');
    resultSection.classList.remove('hidden');

    finalScoreText.textContent = `Twój wynik: ${score} / ${activeQuestions.length}`;
}

if (restartBtn) {
    restartBtn.addEventListener('click', () => {
        currentQuestionIndex = 0;
        score = 0;

        shuffleQuestions();
        resultSection.classList.add('hidden');
        quizSection.classList.remove('hidden');

        loadQuestion();
    });
}