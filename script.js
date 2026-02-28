// Arrays
let presetPlayers = [];
let activePlayers = [];
let currentTeams = [];
const teamColors = ["#FFB6C1", "#87CEFA", "#90EE90", "#FFD700", "#FFA500", "#DDA0DD"];

// -----------------------------
// Load saved data on page load
// -----------------------------
window.onload = function() {
    let savedPreset = localStorage.getItem("presetPlayers");
    let savedActive = localStorage.getItem("activePlayers");
    let savedTeams = localStorage.getItem("savedTeams");

    presetPlayers = savedPreset ? JSON.parse(savedPreset) : [];
    activePlayers = savedActive ? JSON.parse(savedActive) : [];
    currentTeams = savedTeams ? JSON.parse(savedTeams) : [];

    displayActivePlayers();
    displayTeams(currentTeams);
    updateNameSuggestions();
};

// -----------------------------
// Add / Update Player
// -----------------------------
function addPlayer() {
    let nameInput = document.getElementById("playerName").value.trim();
    let skillDropdown = document.getElementById("playerSkill");
    let skillValue = parseInt(skillDropdown.value) || 3;

    if (!nameInput) { alert("Enter a player name."); return; }

    let presetMatch = presetPlayers.find(p => p.name.toLowerCase() === nameInput.toLowerCase());
    if (presetMatch) skillValue = presetMatch.skill;

    activePlayers.push({name: nameInput, skill: skillValue});
    if (!presetMatch) presetPlayers.push({name: nameInput, skill: skillValue});

    document.getElementById("playerName").value = "";
    skillDropdown.value = 3;

    displayActivePlayers();
    updateNameSuggestions();
    autoSave();
}

function displayActivePlayers() {
    let ul = document.getElementById("playerList");
    ul.innerHTML = "";

    activePlayers.forEach((p, i) => {
        let li = document.createElement("li");
        li.innerHTML = `
            ${p.name} 
            <select onchange="updatePlayerSkill(${i}, this.value)">
                <option value="1" ${p.skill == 1 ? 'selected' : ''}>1</option>
                <option value="2" ${p.skill == 2 ? 'selected' : ''}>2</option>
                <option value="3" ${p.skill == 3 ? 'selected' : ''}>3</option>
                <option value="4" ${p.skill == 4 ? 'selected' : ''}>4</option>
                <option value="5" ${p.skill == 5 ? 'selected' : ''}>5</option>
            </select>
            <button onclick="removeActivePlayer(${i})">Remove</button>
        `;
        ul.appendChild(li);
    });
}

// -----------------------------
// Update Skill
// -----------------------------
function updatePlayerSkill(index, newSkill) {
    activePlayers[index].skill = parseInt(newSkill);
    let presetMatch = presetPlayers.find(p => p.name.toLowerCase() === activePlayers[index].name.toLowerCase());
    if (presetMatch) presetMatch.skill = parseInt(newSkill);

    updateNameSuggestions();
    autoSave();
}

// -----------------------------
// Remove Player
// -----------------------------
function removeActivePlayer(index) {
    activePlayers.splice(index, 1);
    displayActivePlayers();
    updateNameSuggestions();
    autoSave();
}

// -----------------------------
// Auto Save / Load Preset
// -----------------------------
function autoSave() {
    localStorage.setItem("presetPlayers", JSON.stringify(presetPlayers));
    localStorage.setItem("activePlayers", JSON.stringify(activePlayers));
}

// -----------------------------
// Datalist Autocomplete
// -----------------------------
function updateNameSuggestions() {
    let dataList = document.getElementById("playerNames");
    dataList.innerHTML = "";
    presetPlayers.forEach(p => {
        let option = document.createElement("option");
        option.value = p.name;
        dataList.appendChild(option);
    });
}

// Auto-fill skill when typing
document.getElementById("playerName").addEventListener("input", function() {
    let inputName = this.value.trim();
    let skillDropdown = document.getElementById("playerSkill");
    if (!inputName) return;

    let match = presetPlayers.find(p => p.name.toLowerCase() === inputName.toLowerCase());
    skillDropdown.value = match ? match.skill : 3;
});

// -----------------------------
// Load Active Roster from Preset
// -----------------------------
function loadActiveFromPreset() {
    activePlayers = [...presetPlayers];
    displayActivePlayers();
    updateNameSuggestions();
    autoSave();
}

// -----------------------------
// Teams: Generate / Shuffle / Display / Copy
// -----------------------------
function generateTeams() {
    let teamSize = parseInt(document.getElementById("teamSize").value);
    if (!teamSize) { alert("Enter team size."); return; }
    if (activePlayers.length === 0) { alert("Add players first."); return; }

    let sorted = [...activePlayers].sort((a,b) => b.skill - a.skill);
    let numTeams = Math.ceil(sorted.length / teamSize);
    let teams = Array.from({length: numTeams}, () => []);

    sorted.forEach(player => {
        let teamIndex = teams.map(t => t.reduce((sum,p)=>sum+p.skill,0))
                             .indexOf(Math.min(...teams.map(t => t.reduce((sum,p)=>sum+p.skill,0))));
        teams[teamIndex].push(player);
    });

    currentTeams = teams;
    displayTeams(teams);
    saveTeams();
}

function shuffleTeams() {
    if (!currentTeams.length) { alert("Generate teams first."); return; }

    let allPlayers = currentTeams.flat();
    currentTeams = [];

    let teamSize = parseInt(document.getElementById("teamSize").value);
    let numTeams = Math.ceil(allPlayers.length / teamSize);
    let teams = Array.from({length: numTeams}, () => []);

    allPlayers.sort(() => Math.random() - 0.5);

    allPlayers.forEach(player => {
        let teamIndex = teams.map(t => t.reduce((sum,p)=>sum+p.skill,0))
                             .indexOf(Math.min(...teams.map(t => t.reduce((sum,p)=>sum+p.skill,0))));
        teams[teamIndex].push(player);
    });

    currentTeams = teams;
    displayTeams(teams);
    saveTeams();
}

function displayTeams(teams) {
    let output = "";
    teams.forEach((team, i) => {
        let color = teamColors[i % teamColors.length];
        output += `
            <div style="background-color:${color}; padding:10px; margin-bottom:10px; border-radius:8px;">
                <h2>Team ${i+1}</h2>
                <p>${team.map(p => p.name + " (" + p.skill + ")").join(", ")}</p>
            </div>
        `;
    });
    document.getElementById("output").innerHTML = output;
}

function copyTeams() {
    if (!currentTeams.length) { alert("Generate teams first."); return; }
    let text = "";
    currentTeams.forEach((team, i) => {
        text += `Team ${i+1}: ${team.map(p => p.name + " (" + p.skill + ")").join(", ") }\n`;
    });
    navigator.clipboard.writeText(text)
        .then(() => alert("Teams copied to clipboard!"))
        .catch(() => alert("Failed to copy teams."));
}

// -----------------------------
// Save / Load Teams
// -----------------------------
function saveTeams() {
    if (!currentTeams.length) { alert("Generate teams first!"); return; }
    localStorage.setItem("savedTeams", JSON.stringify(currentTeams));
    alert("Teams saved!");
}

function loadSavedTeams() {
    let saved = localStorage.getItem("savedTeams");
    if (!saved) { alert("No saved teams found."); return; }
    currentTeams = JSON.parse(saved);
    displayTeams(currentTeams);
}
