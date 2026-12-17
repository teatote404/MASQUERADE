// =====================================
// MASQUERADE
// Game Script
// =====================================


// =====================================
// ゲーム状態
// =====================================

let screenState = 0;

// 0 = タイトル
// 4 = ROUND 1 準備
// 1 = ゲーム中
// 2 = ROUND 1 結果・ROUND 2 準備
// 3 = 最終結果

let mannerCount = 0;

let score1 = 0;
let score2 = 0;

let roundNumber = 0;

let currentBgmIndex = -1;

let firstGroupA = false;
let currentGroupA = false;

let bgmHasStarted = false;

let currentBgm = null;

let cameraStream = null;


// =====================================
// HTML要素取得
// =====================================

const screens = {
    title: document.getElementById("title-screen"),
    prep: document.getElementById("prep-screen"),
    game: document.getElementById("game-screen"),
    result1: document.getElementById("result1-screen"),
    final: document.getElementById("final-screen")
};

const counterElement = document.getElementById("counter");

const mannerButton = document.getElementById("manner-button");

const resetButton = document.getElementById("reset-button");

const cameraElement = document.getElementById("camera");

const noMannerAudio = document.getElementById("no-manner-audio");


// =====================================
// BGM読み込み
// =====================================

const bgms = [];

for (let i = 1; i <= 12; i++) {

    const audio = new Audio(`bgm/bgm${i}.mp3`);

    audio.preload = "auto";

    bgms.push(audio);
}


// =====================================
// 画面切り替え
// =====================================

function showScreen(screen) {

    Object.values(screens).forEach(element => {
        element.classList.remove("active");
    });

    screen.classList.add("active");
}


// =====================================
// マナー名取得
// =====================================

function getMannerName(groupA) {

    if (groupA) {
        return "TABLE MANNERS";
    }

    return "APOLOGY MANNERS";
}


// =====================================
// BGM停止
// =====================================

function stopCurrentBgm() {

    if (currentBgm) {

        currentBgm.pause();

        currentBgm.currentTime = 0;

        currentBgm.onended = null;

        currentBgm = null;
    }

    bgmHasStarted = false;
}


// =====================================
// カメラ停止
// =====================================

function stopCamera() {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;
    }

    cameraElement.srcObject = null;
}


// =====================================
// タイトル画面
// =====================================

document.getElementById("start-button").addEventListener("click", () => {

    firstGroupA = Math.random() < 0.5;

    score1 = 0;
    score2 = 0;

    setupRound(1, firstGroupA);

});


// =====================================
// ラウンド準備
// =====================================

function setupRound(round, groupA) {

    roundNumber = round;

    currentGroupA = groupA;

    mannerCount = 0;

    bgmHasStarted = false;

    updateCounter();

    // BGM選択

    if (currentGroupA) {

        // BGM1～9
        currentBgmIndex = Math.floor(Math.random() * 9) + 1;

    } else {

        // BGM10～12
        currentBgmIndex = Math.floor(Math.random() * 3) + 10;

    }

    console.log("ROUND:", roundNumber);

    console.log("MANNER:", getMannerName(currentGroupA));

    console.log("BGM:", currentBgmIndex);


    if (round === 1) {

        document.getElementById("prep-manner").textContent =
            getMannerName(currentGroupA);

        showScreen(screens.prep);

    } else {

        document.getElementById("second-manner").textContent =
            getMannerName(currentGroupA);

        document.getElementById("score1-label").textContent =
            `NO MANNER COUNT: ${score1} TIMES`;

        showScreen(screens.result1);

    }

}


// =====================================
// ROUND 1 START
// =====================================

document.getElementById("prep-start-button").addEventListener("click", () => {

    startPlayingBgmAndGame();

});


// =====================================
// ROUND 2 START
// =====================================

document.getElementById("round2-button").addEventListener("click", () => {

    startPlayingBgmAndGame();

});


// =====================================
// BGM再生・ゲーム開始
// =====================================

async function startPlayingBgmAndGame() {

    stopCurrentBgm();

    // カメラ起動
    startCamera();

    // ゲーム画面へ
    showScreen(screens.game);

    // 表示更新
    document.getElementById("game-manner").textContent =
        getMannerName(currentGroupA);

    document.getElementById("round-label").textContent =
        `ROUND ${roundNumber}`;

    updateCounter();

    // BGM選択
    currentBgm = bgms[currentBgmIndex - 1];

    currentBgm.currentTime = 0;

    currentBgm.onended = () => {

        finishRound();

    };

    try {

        await currentBgm.play();

        bgmHasStarted = true;

        console.log("BGM START");

    } catch (error) {

        console.error("BGM再生エラー:", error);

        alert("BGMを再生できませんでした。もう一度STARTを押してください。");

    }

}


// =====================================
// カメラ起動
// =====================================

async function startCamera() {

    stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {

        console.log("カメラを利用できません");

        return;
    }

    try {

        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: "user"
            },

            audio: false

        });

        cameraElement.srcObject = cameraStream;

        console.log("カメラ起動成功");

    } catch (error) {

        console.error("カメラ起動エラー:", error);

        cameraStream = null;

    }

}


// =====================================
// カウンター更新
// =====================================

function updateCounter() {

    counterElement.textContent = mannerCount;

}


// =====================================
// NO MANNERボタン
// =====================================

mannerButton.addEventListener("click", () => {

    if (screenState !== 1 && !screens.game.classList.contains("active")) {
        return;
    }

    mannerCount++;

    updateCounter();

    // 効果音再生
    playNoMannerSound();

    console.log("NO MANNER:", mannerCount);

});


// =====================================
// 効果音再生
// =====================================

function playNoMannerSound() {

    noMannerAudio.pause();

    noMannerAudio.currentTime = 0;

    noMannerAudio.play().catch(error => {

        console.log("効果音再生エラー:", error);

    });

}


// =====================================
// RESETボタン
// =====================================

resetButton.addEventListener("click", () => {

    mannerCount = 0;

    updateCounter();

    console.log("COUNTER RESET");

});


// =====================================
// ラウンド終了
// =====================================

function finishRound() {

    if (!screens.game.classList.contains("active")) {
        return;
    }

    console.log("ROUND FINISHED");

    // カメラ停止
    stopCamera();

    // BGM停止
    stopCurrentBgm();

    // 効果音停止
    noMannerAudio.pause();

    noMannerAudio.currentTime = 0;


    // ROUND 1終了
    if (roundNumber === 1) {

        score1 = mannerCount;

        console.log("SCORE 1:", score1);

        // ROUND 2のマナーは反対
        setupRound(2, !firstGroupA);

    }

    // ROUND 2終了
    else if (roundNumber === 2) {

        score2 = mannerCount;

        console.log("SCORE 2:", score2);

        showFinalResult();

    }

}


// =====================================
// 最終結果
// =====================================

function showFinalResult() {

    document.getElementById("final-score1").textContent =
        score1;

    document.getElementById("final-score2").textContent =
        score2;

    document.getElementById("total-score").textContent =
        score1 + score2;

    showScreen(screens.final);

}


// =====================================
// タイトルに戻る
// =====================================

document.getElementById("back-button").addEventListener("click", () => {

    returnToTitle();

});


function returnToTitle() {

    stopCurrentBgm();

    stopCamera();

    noMannerAudio.pause();

    noMannerAudio.currentTime = 0;

    mannerCount = 0;

    score1 = 0;

    score2 = 0;

    roundNumber = 0;

    currentBgmIndex = -1;

    bgmHasStarted = false;

    updateCounter();

    showScreen(screens.title);

    console.log("BACK TO TITLE");

}


// =====================================
// 初期化
// =====================================

showScreen(screens.title);

console.log("MASQUERADE READY");