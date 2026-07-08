// 游戏状态管理
let gameState = {
    isPlaying: false,
    timeLeft: 60,
    timerInterval: null,
    startTime: null,
    currentText: '',
    typedText: '',
    correctChars: 0,
    totalChars: 0,
    errors: 0
};

// 不同难度的文本库
const textDatabase = {
    easy: [
        "The quick brown fox jumps over the lazy dog.",
        "A journey of a thousand miles begins with a single step.",
        "Time flies when you are having fun.",
        "Practice makes perfect in everything you do.",
        "Every cloud has a silver lining waiting to be found."
    ],
    medium: [
        "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        "The only way to do great work is to love what you do and pursue it with passion.",
        "Innovation distinguishes between a leader and a follower in the modern world.",
        "The future belongs to those who believe in the beauty of their dreams and aspirations.",
        "Quality is not an act, it is a habit that we develop through consistent practice."
    ],
    hard: [
        "The greatest glory in living lies not in never falling, but in rising every time we fall with determination and resilience.",
        "In the middle of difficulty lies opportunity, and those who recognize this truth can transform challenges into achievements.",
        "The only impossible journey is the one you never start, so take that first step towards your dreams today.",
        "Your time is limited, don't waste it living someone else's life and pursuing their dreams instead of your own.",
        "Excellence is not a destination; it is a continuous journey that requires dedication, perseverance, and unwavering commitment."
    ]
};

// DOM 元素引用
const elements = {
    difficultySelect: document.getElementById('difficulty'),
    timeLimitSelect: document.getElementById('timeLimit'),
    timerDisplay: document.getElementById('timer'),
    wpmDisplay: document.getElementById('wpm'),
    accuracyDisplay: document.getElementById('accuracy'),
    errorsDisplay: document.getElementById('errors'),
    targetText: document.getElementById('targetText'),
    typingInput: document.getElementById('typingInput'),
    startBtn: document.getElementById('startBtn'),
    resetBtn: document.getElementById('resetBtn'),
    resultsModal: document.getElementById('resultsModal'),
    closeModal: document.getElementById('closeModal')
};

// 初始化事件监听器
function initEventListeners() {
    elements.startBtn.addEventListener('click', startGame);
    elements.resetBtn.addEventListener('click', resetGame);
    elements.closeModal.addEventListener('click', closeModal);
    elements.typingInput.addEventListener('input', handleTyping);

    // 防止选项在游戏进行中被更改
    elements.difficultySelect.addEventListener('change', () => {
        if (!gameState.isPlaying) {
            generateNewText();
        }
    });
}

// 生成新的测试文本
function generateNewText() {
    const difficulty = elements.difficultySelect.value;
    const texts = textDatabase[difficulty];
    const randomText = texts[Math.floor(Math.random() * texts.length)];
    gameState.currentText = randomText;
    displayText(randomText);
}

// 显示文本（带字符高亮）
function displayText(text) {
    elements.targetText.textContent = text;
}

// 更新文本显示（显示输入进度）
function updateTextDisplay() {
    const text = gameState.currentText;
    const typed = gameState.typedText;
    let html = '';

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (i < typed.length) {
            // 已输入的字符
            if (typed[i] === char) {
                html += `<span class="correct">${char}</span>`;
            } else {
                html += `<span class="incorrect">${char}</span>`;
            }
        } else if (i === typed.length) {
            // 当前光标位置
            html += `<span class="current">${char}</span>`;
        } else {
            // 未输入的字符
            html += char;
        }
    }

    elements.targetText.innerHTML = html;
}

// 开始游戏
function startGame() {
    if (gameState.isPlaying) return;

    // 重置游戏状态
    gameState.isPlaying = true;
    gameState.timeLeft = parseInt(elements.timeLimitSelect.value);
    gameState.startTime = Date.now();
    gameState.typedText = '';
    gameState.correctChars = 0;
    gameState.totalChars = 0;
    gameState.errors = 0;

    // 生成新文本
    generateNewText();

    // 启用输入框
    elements.typingInput.disabled = false;
    elements.typingInput.value = '';
    elements.typingInput.focus();

    // 禁用开始按钮
    elements.startBtn.disabled = true;
    elements.startBtn.textContent = '游戏进行中...';

    // 禁用选项
    elements.difficultySelect.disabled = true;
    elements.timeLimitSelect.disabled = true;

    // 启动计时器
    startTimer();

    // 更新显示
    updateStats();
}

// 启动计时器
function startTimer() {
    elements.timerDisplay.textContent = gameState.timeLeft;

    gameState.timerInterval = setInterval(() => {
        gameState.timeLeft--;
        elements.timerDisplay.textContent = gameState.timeLeft;

        if (gameState.timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// 处理用户输入
function handleTyping(e) {
    if (!gameState.isPlaying) return;

    const inputText = e.target.value;
    gameState.typedText = inputText;
    gameState.totalChars = inputText.length;

    // 计算正确字符数和错误数
    let correct = 0;
    let errors = 0;

    for (let i = 0; i < inputText.length; i++) {
        if (i < gameState.currentText.length) {
            if (inputText[i] === gameState.currentText[i]) {
                correct++;
            } else {
                errors++;
            }
        }
    }

    gameState.correctChars = correct;
    gameState.errors = errors;

    // 更新文本显示
    updateTextDisplay();

    // 更新统计数据
    updateStats();

    // 检查是否完成当前文本
    if (inputText === gameState.currentText) {
        // 用户完成了当前文本，生成新的
        generateNewText();
        elements.typingInput.value = '';
        gameState.typedText = '';
    }
}

// 更新统计数据
function updateStats() {
    // 计算 WPM (Words Per Minute)
    const timeElapsed = (Date.now() - gameState.startTime) / 1000 / 60; // 转换为分钟
    const wordsTyped = gameState.correctChars / 5; // 标准：5个字符 = 1个单词
    const wpm = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0;

    // 计算准确率
    const accuracy = gameState.totalChars > 0
        ? Math.round((gameState.correctChars / gameState.totalChars) * 100)
        : 100;

    // 更新显示
    elements.wpmDisplay.textContent = wpm;
    elements.accuracyDisplay.textContent = accuracy + '%';
    elements.errorsDisplay.textContent = gameState.errors;
}

// 结束游戏
function endGame() {
    gameState.isPlaying = false;

    // 停止计时器
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }

    // 禁用输入框
    elements.typingInput.disabled = true;

    // 显示结果
    showResults();
}

// 显示结果模态框
function showResults() {
    // 计算最终统计
    const timeElapsed = (Date.now() - gameState.startTime) / 1000 / 60;
    const wordsTyped = gameState.correctChars / 5;
    const finalWpm = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0;
    const finalAccuracy = gameState.totalChars > 0
        ? Math.round((gameState.correctChars / gameState.totalChars) * 100)
        : 100;

    // 更新结果显示
    document.getElementById('finalWpm').textContent = finalWpm + ' WPM';
    document.getElementById('finalAccuracy').textContent = finalAccuracy + '%';
    document.getElementById('finalChars').textContent = gameState.correctChars;
    document.getElementById('finalErrors').textContent = gameState.errors;

    // 生成评价
    const rating = getRating(finalWpm, finalAccuracy);
    document.getElementById('ratingText').textContent = rating;

    // 显示模态框
    elements.resultsModal.classList.add('active');
}

// 根据成绩生成评价
function getRating(wpm, accuracy) {
    if (accuracy < 80) {
        return "继续练习，注意准确率！Accuracy needs improvement!";
    } else if (wpm < 20) {
        return "不错的开始！Keep practicing! 🌱";
    } else if (wpm < 40) {
        return "良好！继续加油！Good job! 👍";
    } else if (wpm < 60) {
        return "很棒！你的速度很快！Great speed! 🚀";
    } else if (wpm < 80) {
        return "优秀！你是打字高手！Excellent! 🌟";
    } else {
        return "惊人！你是打字大师！Amazing! You're a typing master! 🏆";
    }
}

// 关闭结果模态框
function closeModal() {
    elements.resultsModal.classList.remove('active');
    resetGame();
}

// 重置游戏
function resetGame() {
    // 停止计时器
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }

    // 重置状态
    gameState.isPlaying = false;
    gameState.timeLeft = parseInt(elements.timeLimitSelect.value);
    gameState.typedText = '';
    gameState.correctChars = 0;
    gameState.totalChars = 0;
    gameState.errors = 0;

    // 重置显示
    elements.timerDisplay.textContent = gameState.timeLeft;
    elements.wpmDisplay.textContent = '0';
    elements.accuracyDisplay.textContent = '100%';
    elements.errorsDisplay.textContent = '0';

    // 重置输入框
    elements.typingInput.value = '';
    elements.typingInput.disabled = true;

    // 重置按钮
    elements.startBtn.disabled = false;
    elements.startBtn.textContent = '开始游戏';

    // 启用选项
    elements.difficultySelect.disabled = false;
    elements.timeLimitSelect.disabled = false;

    // 生成新文本
    generateNewText();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    generateNewText();

    // 设置初始时间显示
    elements.timerDisplay.textContent = elements.timeLimitSelect.value;
});
