
const matches = {
    Football: [
        { id: 1, home: "Real Betis", away: "Como", date: "Wed, 9 Dec 2026", time: "20:45 EAT", competition: "UEFA Champions League", odds: [1.85, 3.40, 4.10] },
        { id: 2, home: "Slovan Bratislava", away: "Shakhtar Donetsk", date: "Wed, 9 Dec 2026", time: "20:45 EAT", competition: "UEFA Champions League", odds: [2.40, 3.20, 2.60] },
        { id: 3, home: "Arsenal", away: "Real Madrid", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "UEFA Champions League", odds: [2.10, 3.30, 2.90] },
        { id: 4, home: "Borussia Dortmund", away: "Inter Milan", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "UEFA Champions League", odds: [2.30, 3.20, 2.80] },
        { id: 5, home: "LASK", away: "Fenerbahçe", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "UEFA Champions League", odds: [2.70, 3.30, 2.30] },
        { id: 6, home: "Liverpool", away: "Porto", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "UEFA Champions League", odds: [1.75, 3.60, 4.30] },
        { id: 7, home: "Lens", away: "Bodø/Glimt", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "UEFA Champions League", odds: [1.90, 3.70, 3.60] },
        { id: 8, home: "PSV Eindhoven", away: "Atlético Madrid", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "UEFA Champions League", odds: [2.55, 3.20, 2.55] },
        { id: 9, home: "Stuttgart", away: "Lille", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "UEFA Champions League", odds: [2.05, 3.40, 3.30] }
    ],
    Basketball: [],
    Tennis: [
        { id: 10, home: "Moise Kouame", away: "Pierluigi Basile", date: "Wed, 9 Dec 2026", time: "16:00 EAT", competition: "Next Gen ATP Finals · Group Stage", odds: [1.65, 2.20] },
        { id: 11, home: "Rei Sakamoto", away: "Jan Kumstat", date: "Wed, 9 Dec 2026", time: "17:30 EAT", competition: "Next Gen ATP Finals · Group Stage", odds: [1.90, 1.90] },
        { id: 12, home: "Federico Cina", away: "Darwin Blanch", date: "Wed, 9 Dec 2026", time: "21:30 EAT", competition: "Next Gen ATP Finals · Group Stage", odds: [2.10, 1.75] },
        { id: 13, home: "Martin Landaluce", away: "Joel Josef Schwaerzler", date: "Wed, 9 Dec 2026", time: "23:00 EAT", competition: "Next Gen ATP Finals · Group Stage", odds: [1.80, 2.00] }
    ],
    Rugby: []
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

    if (matches[currentSport].length === 0) {
        matchList.innerHTML = `<div class="match-card"><h3>No verified ${currentSport.toLowerCase()} fixtures today</h3><p>There are no scheduled matches in this demo's fixture snapshot for Wednesday, 9 December 2026.</p></div>`;
        return;
    }

    matches[currentSport].forEach(match => {
        const card = document.createElement("div");
        card.className = "match-card";

        const outcomes = match.odds.length === 3
            ? ["Home", "Draw", "Away"]
            : ["Home", "Away"];

        card.innerHTML = `
            <h3>${match.home} vs ${match.away}</h3>
            <p>${match.competition}</p>
            <p class="match-time"><strong>${match.date}</strong> · ${match.time}</p>
            <p class="market-note">Demo odds only · fixture times shown in East Africa Time (EAT, UTC+3)</p>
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

// The wheel is a free demo interaction; it does not affect the betting balance.
const spinWheel = document.getElementById("spinWheel");
const spinButton = document.getElementById("spinButton");
const spinResult = document.getElementById("spinResult");
const spinPrizes = [10, null, 25, 0, 50, 10, 100, 5];
let wheelRotation = 0;
let wheelBusy = false;
let dragState = null;

function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
}

function prizeAtPointer(rotation) {
    return Math.floor(normalizeAngle(-rotation) / 45) % spinPrizes.length;
}

function finishWheelSpin() {
    wheelBusy = false;
    spinButton.disabled = false;
    const prize = spinPrizes[prizeAtPointer(wheelRotation)];

    if (prize === null) {
        spinResult.textContent = "Try again — give it another spin!";
        return;
    }

    const total = Number(localStorage.getItem("betzoneDemoPoints") || 0) + prize;
    localStorage.setItem("betzoneDemoPoints", String(total));
    spinResult.textContent = prize === 0
        ? `No points this time · Demo points: ${total}`
        : `You won ${prize} demo points · Total: ${total}`;
}

function animateTo(rotation, duration) {
    wheelBusy = true;
    spinButton.disabled = true;
    spinWheel.style.transition = `transform ${duration}ms cubic-bezier(.12,.72,.12,1)`;
    wheelRotation = rotation;
    spinWheel.style.transform = `rotate(${wheelRotation}deg)`;
    window.setTimeout(finishWheelSpin, duration + 80);
}

spinButton.addEventListener("click", () => {
    if (wheelBusy) return;
    spinResult.textContent = "The wheel is spinning…";
    const prizeIndex = Math.floor(Math.random() * spinPrizes.length);
    const current = normalizeAngle(wheelRotation);
    const target = normalizeAngle(360 - (prizeIndex * 45 + 22.5));
    const adjustment = normalizeAngle(target - current);
    animateTo(wheelRotation + 360 * 6 + adjustment, 4600);
});

function angleFromPointer(event) {
    const bounds = spinWheel.getBoundingClientRect();
    const x = event.clientX - (bounds.left + bounds.width / 2);
    const y = event.clientY - (bounds.top + bounds.height / 2);
    return normalizeAngle(Math.atan2(y, x) * 180 / Math.PI + 90);
}

spinWheel.addEventListener("pointerdown", event => {
    if (wheelBusy) return;
    event.preventDefault();
    spinWheel.setPointerCapture(event.pointerId);
    spinWheel.style.transition = "none";
    dragState = {
        pointerId: event.pointerId,
        lastAngle: angleFromPointer(event),
        lastTime: performance.now(),
        velocity: 0,
        moved: 0
    };
    spinResult.textContent = "Drag, then let go to spin.";
});

spinWheel.addEventListener("pointermove", event => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const angle = angleFromPointer(event);
    let delta = angle - dragState.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const now = performance.now();
    const elapsed = Math.max(1, now - dragState.lastTime);
    wheelRotation += delta;
    dragState.moved += Math.abs(delta);
    dragState.velocity = delta / elapsed;
    dragState.lastAngle = angle;
    dragState.lastTime = now;
    spinWheel.style.transform = `rotate(${wheelRotation}deg)`;
});

function releaseWheel(event) {
    if (!dragState || (event && event.pointerId !== dragState.pointerId)) return;
    const drag = dragState;
    dragState = null;
    if (drag.moved < 4) {
        spinWheel.style.transition = "";
        return;
    }
    spinResult.textContent = "Your spin is slowing down…";
    const direction = drag.velocity < 0 ? -1 : 1;
    const extra = direction * (360 * 2 + Math.min(900, Math.abs(drag.velocity) * 900));
    animateTo(wheelRotation + extra, 2200);
}

spinWheel.addEventListener("pointerup", releaseWheel);
spinWheel.addEventListener("pointercancel", releaseWheel);

