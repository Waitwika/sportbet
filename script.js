
const matches = {
    Football: [
        { id: 1, home: "Arsenal", away: "Chelsea", odds: [1.80, 3.40, 2.50] },
        { id: 2, home: "Liverpool", away: "Manchester City", odds: [2.20, 3.20, 2.00] },
        { id: 3, home: "Real Madrid", away: "Barcelona", odds: [2.10, 3.50, 2.30] }
    ],
    Basketball: [
        { id: 4, home: "Lakers", away: "Warriors", odds: [1.75, 2.10] },
        { id: 5, home: "Bulls", away: "Celtics", odds: [2.40, 1.60] }
    ],
    Tennis: [
        { id: 6, home: "Player A", away: "Player B", odds: [1.65, 2.20] },
        { id: 7, home: "Player C", away: "Player D", odds: [1.90, 1.90] }
    ],
    Rugby: [
        { id: 8, home: "Kenya", away: "South Africa", odds: [2.80, 1.40] },
        { id: 9, home: "England", away: "France", odds: [1.85, 2.00] }
    ]
};

let currentSport = "Football";
let selections = [];

const matchList = document.getElementById("matchList");
const slipItems = document.getElementById("slipItems");
const totalOddsElement = document.getElementById("totalOdds");
const stakeInput = document.getElementById("stake");
const potentialReturn = document.getElementById("potentialReturn");
const placeBetButton = document.getElementById("placeBet");
const betMessage = document.getElementById("betMessage");

function showMatches() {
    matchList.innerHTML = "";

    matches[currentSport].forEach(match => {
        const card = document.createElement("div");
        card.className = "match-card";

        const outcomes = match.odds.length === 3
            ? ["Home", "Draw", "Away"]
            : ["Home", "Away"];

        card.innerHTML = `
            <h3>${match.home} vs ${match.away}</h3>
            <p>Demo fixture · ${currentSport}</p>
            <div class="odds">
                ${match.odds.map((odd, index) => `
                    <button class="odd-button"
                        data-id="${match.id}"
                        data-outcome="${outcomes[index]}"
                        data-odd="${odd}">
                        ${outcomes[index]}<br>${odd.toFixed(2)}
                    </button>
                `).join("")}
            </div>
        `;

        matchList.appendChild(card);
    });
}

function updateSlip() {
    if (selections.length === 0) {
        slipItems.innerHTML = "<p>No selections yet.</p>";
    } else {
        slipItems.innerHTML = selections.map((selection, index) => `
            <div class="slip-item">
                <p><strong>${selection.home} vs ${selection.away}</strong></p>
                <p>${selection.outcome} @ ${selection.odd.toFixed(2)}</p>
                <button class="remove-selection" data-index="${index}">Remove</button>
            </div>
        `).join("");
    }

    const combinedOdds = selections.reduce(
        (total, selection) => total * selection.odd, 1
    );

    totalOddsElement.textContent = combinedOdds.toFixed(2);
    calculateReturn();
}

function calculateReturn() {
    const stake = Number(stakeInput.value);
    const combinedOdds = selections.reduce(
        (total, selection) => total * selection.odd, 1
    );

    const result = stake > 0 && selections.length > 0
        ? stake * combinedOdds
        : 0;

    potentialReturn.textContent = result.toFixed(2);
}

document.addEventListener("click", function(event) {
    const oddButton = event.target.closest(".odd-button");

    if (oddButton) {
        const id = Number(oddButton.dataset.id);
        const match = Object.values(matches)
            .flat()
            .find(item => item.id === id);

        if (!match) return;

        const selection = {
            id,
            home: match.home,
            away: match.away,
            outcome: oddButton.dataset.outcome,
            odd: Number(oddButton.dataset.odd)
        };

        selections = selections.filter(item => item.id !== id);
        selections.push(selection);

        betMessage.textContent = "";
        updateSlip();
        return;
    }

    const removeButton = event.target.closest(".remove-selection");

    if (removeButton) {
        selections.splice(Number(removeButton.dataset.index), 1);
        updateSlip();
    }
});

document.querySelectorAll(".sport-btn").forEach(button => {
    button.addEventListener("click", () => {
        currentSport = button.dataset.sport;

        document.querySelectorAll(".sport-btn").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        showMatches();
    });
});

stakeInput.addEventListener("input", calculateReturn);

placeBetButton.addEventListener("click", function() {
    betMessage.textContent = "";

    const user = JSON.parse(
        localStorage.getItem("betzoneCurrentUser") || "null"
    );

    if (!user) {
        betMessage.textContent = "Please log in before placing a demo bet.";
        return;
    }

    const stake = Number(stakeInput.value);

    if (selections.length === 0) {
        betMessage.textContent = "Please select at least one odd.";
        return;
    }

    if (!Number.isFinite(stake) || stake <= 0) {
        betMessage.textContent = "Enter a valid stake greater than zero.";
        return;
    }

    let balance = Number(localStorage.getItem("betzoneBalance"));

    if (!Number.isFinite(balance)) {
        balance = 10000;
    }

    if (stake > balance) {
        betMessage.textContent = "Insufficient demo balance.";
        return;
    }

    const combinedOdds = selections.reduce(
        (total, selection) => total * selection.odd, 1
    );

    const bet = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        stake,
        odds: Number(combinedOdds.toFixed(2)),
        potentialReturn: Number((stake * combinedOdds).toFixed(2)),
        selections: [...selections],
        status: "Pending demo"
    };

    const bets = JSON.parse(localStorage.getItem("betzoneBets") || "[]");

    bets.unshift(bet);

    localStorage.setItem("betzoneBets", JSON.stringify(bets));
    localStorage.setItem("betzoneBalance", String(balance - stake));

    betMessage.textContent =
        "Demo bet placed successfully! Your demo balance has been updated.";

    selections = [];
    stakeInput.value = "";
    updateSlip();
});

showMatches();
updateSlip();
