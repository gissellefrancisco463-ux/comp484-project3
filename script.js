const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p").textContent;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#error-count");
const topScoresList = document.querySelector("#top-scores");
const noScores = document.querySelector("#no-scores");

const paragrpahs = [];

let timerId = null;
let startTime = 0;
let finished = false;
let errorCount = 0;
let previousText = "";
const topScores = [];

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
        newEnd;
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

function recordScore(elapsedMs){
    const minutes = elapsedMs / 60000;
    const standardWords = originText.length / 5;
    const wpm = Math.round(standardWords / minutes);

    wpmDisplay.textContent = wpm;

    topScores/PushManager(wpm);
    topScores.sort((a, b) => b - a);
    topScores.splice(3);

    topScoresList.replaceChildren();

    for (const score of topScores) {
        const item = document.createElement("li");
        item.textContent = `${score} WPM`;
        topScoresList.append(item);
    }

    noScores.hidden = true;
}

// Match the text entered with the provided text on the page:
function checkText(){
    const typedText = testArea.value;
    
    //If the text matches exactly and the timer is running, end the test
    if(typedText === originText && timerId !== null){
        clearInterval(timerId);
        timerId = null;
        //Update the display one last time with the final time
        runTimer(); 
        //Mark the test as finished and lock the text box until reset
        finished = true;
        testArea.readOnly = true;
        testWrapper.style.borderColor = "green";
        recordScore(Math.max(1, performance.now() - startTime));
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
function resetTest(){
    //Stop the timer and clear the saved interval Id and start time
    clearInterval(timerId);
    timerId = null;
    startTime = 0;
    finished = false;
    //clear the test box and let the user type again
    testArea.value = "";
    testArea.readOnly = false;
    //restore the starting border color and timer display
    testWrapper.style.borderColor = "blue";
    theTimer.innerHTML = "00:00:00";
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", function(){
    startTimer();
    updateErrors();
    checkText();
});

resetButton.addEventListener("click", resetTest);