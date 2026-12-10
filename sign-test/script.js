const questionDiv = document.getElementById("question");
const start = document.getElementById("pre");
const context = document.getElementById("context");
const image = document.getElementById("image");
const results = document.getElementById("results");
const resultsText = document.getElementById("result-text-1");
const stupid_result = document.getElementById("youre_stupid");

const info = document.getElementById("info");
const meaning = document.getElementById("meaning");
const rev = document.getElementById("rev");
const typ = document.getElementById("type");

const optionsForm = document.getElementById("options-form");

const questionCount = 20

async function getRandomTableItems() {
    try {
        const response = await fetch('questions.json');
        if (!response.ok) throw new Error('Failed to load JSON file');
        
        const data = await response.json();

        const selectedItems = getRandomUnique(data, questionCount);

        return selectedItems

    } catch (error) {
        console.error('Error:', error);
        alert("There seems to have been an error");
        return null
    }
}

function getRandomUnique(arr, count) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, Math.min(count, shuffled.length));
}

function getShuffledOptions(question) {
    const incorrects = [...question.possible_incorrect];
    for (let i = incorrects.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [incorrects[i], incorrects[j]] = [incorrects[j], incorrects[i]];
    }

    const selectedIncorrects = incorrects.slice(0, 3);

    const allOptions = [...selectedIncorrects, question.correct];

    for (let i = allOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
    }

    return allOptions;
}


function waitForNextClick() {
    return new Promise((resolve) => {
        const nextButton = document.getElementById("next");
        
        const handleClick = () => {
            nextButton.removeEventListener("click", handleClick);
            resolve();
        };

        nextButton.addEventListener("click", handleClick);
    });
}


async function startTest() {
    let questions = await getRandomTableItems();
    let correct = 0;
    
    const optionLabels = document.querySelectorAll("#options-form .option");

    question.removeAttribute("style");
    start.style.display = "none";
    results.style.display = 'none';
    
    for (let i = 0; i < questions.length; i++) {
        let currentQuestion = questions[i];
    
        let choices = getShuffledOptions(currentQuestion);
        
        image.src = (currentQuestion.image && currentQuestion.image.trim() !== "") 
        ? currentQuestion.image 
        : "https://placehold.co/512";
        context.textContent = currentQuestion.context

        optionLabels.forEach((labelElement, index) => {
            const radioInput = labelElement.querySelector("input");
            const textSpan = labelElement.querySelector(".option-text");

            textSpan.textContent = choices[index];

            radioInput.value = choices[index];
        });

        let selectedRadio = null;
        while (!selectedRadio) {
            await waitForNextClick();

            selectedRadio = document.querySelector('input[name="sign-option"]:checked');

            if (!selectedRadio) {
                alert("You must pick an option!");
            }
        }
        
        if (selectedRadio) {
            const userChoice = selectedRadio.value;
            
            if (userChoice === currentQuestion.correct) {
                correct++;
            }

            selectedRadio.closest('.option').style.backgroundColor = "#ff0000";
            document.querySelectorAll('input[name="sign-option"]').forEach(radio => {
                if (radio.value === currentQuestion.correct) {
                    radio.closest('.option').style.backgroundColor = "#91eb2a";
                }
            });
            
            meaning.textContent = currentQuestion.meaning;
            rev.textContent = currentQuestion?.rev ? `This is the ${currentQuestion.rev} version of this sign` : "";
            typ.textContent = currentQuestion?.type ? `This is a ${currentQuestion.type} sign` : "";
            info.style.display = ''

        } else {
            console.log("No option selected (timed out or skipped).");
        }

        document.querySelectorAll('input[name="sign-option"]').forEach(radio => {
            radio.checked = false;
        });

        await waitForNextClick();

        document.querySelectorAll('input[name="sign-option"]').forEach(radio => {
            radio.closest('.option').style.backgroundColor = "";
        });

        info.style.display = 'none'

        document.querySelectorAll('input[name="sign-option"]').forEach(radio => {
            radio.checked = false;
        });
    }

    questionDiv.style.display = 'none';
    results.style.display = '';
    resultsText.textContent = `Congradulations, ${correct / questionCount < 0.8 ? "You failed!" : "You passed!"}, you got ${correct}/${questionCount} (${correct/questionCount*100}%)`
    stupid_result.style.display = correct > 5 ? 'none' : '';
}