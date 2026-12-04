const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originParagraph = document.querySelector("#origin-text p");

const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#error-count");
const topScoresList = document.querySelector("#top-scores");
const noScores = document.querySelector("#no-scores");

const paragraphs = [
    "Short daily walks can boost focus and lower stress during a busy workday.",
    "Stepping away from a screen for just ten minutes gives your brain a mental reset, making it easier to return to tough tasks with fresh eyes.",
    "For example, many office workers take a quick loop around the block after lunch instead of scrolling on their phones.",
    "A walk around the neighborhood can break up a long afternoon. Try noticing what has changed since yesterday.",
    "You can make a short walk part of your lunch break. Pick a route that gives you enough time to get back without rushing."
];

let originText = originParagraph.textContent;
let timerId = null;
let startTime = 0;
let finished = false;
let errorCount = 0;
let previousText = "";

const scoresKey = "typing-test-scores";
const topScores = loadScores();

showScores();

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(number){
    if(number <=9){
    return "0" + number;
    }
    return String(number);

}

// Run a standard minute/second/hundredths timer:
//Updates the timer display in minutes, seconds, and hundreths
function runTimer(){
    //Find how many milliseconds have passed since the timer started
    const elapsed = performance.now() - startTime;
  
    //There are 60,000 milliseconds in one minute
    const minutes = Math.floor(elapsed / 60000);
  
    //Convert to whole seconds and use % 60 to keep the seconds between 0 and 59
    const seconds = Math.floor(elapsed / 1000) % 60;
  
    //Each hundreth is 10 milliseconds and use %100 to keep the value betwween 0 and 99 
    const hundreths = Math.floor(elapsed / 10) % 100;

    //Pad each value with a leading zero when needed, then update the display
    theTimer.textContent = `${leadingZero(minutes)}:${leadingZero(seconds)}:${leadingZero(hundreths)}`;

    const totalSeconds = elapsed /1000;
    const standardWords = testArea.value.length / 5;
    const wpm = totalSeconds > 0 ? standardWords / (totalSeconds / 60) : 0 ;

    wpmDisplay.textContent = Math.round(wpm);
    return wpm; 

}

function updateErrors(){
    const typedText = testArea.value;

    //Find the first character that changed
    let start = 0;
    while(
        start < previousText.length && start < typedText.length && previousText[start] === typedText[start]
    ) {
        start++;
    }
    //
    let oldEnd = previousText.length;
    let newEnd = typedText.length;

    while(
        oldEnd > start && newEnd > start && previousText[oldEnd - 1] === typedText[newEnd - 1]
    ){
        oldEnd--;
        newEnd--;
    }
    //count mistakes 
    for(let index = start; index < newEnd; index++){
        if(typedText[index] !== originText[index]) {
            errorCount++;
        }
    }
    
    errorDisplay.textContent = errorCount;
    previousText = typedText;  
}

function loadScores() {
    try {
        const savedScores = JSON.parse(localStorage.getItem(scoresKey) ?? "[]");

        if (Array.isArray(savedScores)) {
            return savedScores
                .filter(score => Number.isFinite(score) && score > 0)
                .sort((a, b) => b - a)
                .slice(0, 3);
        }
    } catch {
        // Use an empty leaderboard if saved scores cannot be read.
    }

    return [];
}

function showScores() {
    topScoresList.replaceChildren();
    noScores.hidden = topScores.length > 0;

    for (const score of topScores) {
        const item = document.createElement("li");
        item.textContent = `${Math.round(score)} WPM`;
        topScoresList.append(item);
    }
}

function recordScore(wpm) {
    if (!Number.isFinite(wpm) || wpm <= 0) {
        return;
    }

    topScores.push(wpm);
    topScores.sort((a, b) => b - a);
    topScores.splice(3);

    try {
        localStorage.setItem(scoresKey, JSON.stringify(topScores));
    } catch {
        // The scores still appear for this visit if storage is unavailable.
    }

    showScores();
}

// Match the text entered with the provided text on the page:
function checkText(){
    const typedText = testArea.value;
    
    //If the text matches exactly and the timer is running, end the test
    if(typedText === originText && timerId !== null){
        clearInterval(timerId);
        timerId = null;
        //Update the display one last time with the final time
        const finalWpm = runTimer();
        //Mark the test as finished and lock the text box until reset
        finished = true;
        testArea.readOnly = true;
        testWrapper.style.borderColor = "green";
        recordScore(finalWpm);
    }else if(originText.startsWith(typedText)){
        //show blue if everything typed so far matches the start of the sample
        testWrapper.style.borderColor = "blue";
    }else{
        //Show red if the typed text does not match sample
        testWrapper.style.borderColor = "red";
    }
}

// Start the timer:
function startTimer(){
    //Start only if the test is unfinished, no timer is running, and the text box has text
    if(!finished && timerId === null && testArea.value !== ""){
        //record when the timer starts so runTimer can calculate the elapsed time
        startTime = performance.now();
        //Schedule timer updates every 10 milliseconds and save the ID so we can stop them later 
        timerId = setInterval(runTimer, 10);
    }
}

// Reset everything:
function resetTest() {
    clearInterval(timerId);
    timerId = null;
    startTime = 0;
    finished = false;
    errorCount = 0;
    previousText = "";

    testArea.value = "";
    testArea.readOnly = false;
    testWrapper.style.borderColor = "blue";
    theTimer.textContent = "00:00:00";
    wpmDisplay.textContent = "0";
    errorDisplay.textContent = "0";

    // Choose a random prompt from the ones that are currently offscreen
    const choices = paragraphs.filter(paragraph => paragraph !== originText);
    const randomIndex = Math.floor(Math.random() * choices.length);
    originText = choices[randomIndex];
    originParagraph.textContent = originText;
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", function(){
    startTimer();
    updateErrors();
    checkText();
});

resetButton.addEventListener("click", resetTest);