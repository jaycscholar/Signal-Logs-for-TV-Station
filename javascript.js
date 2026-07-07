document.getElementById("testingElements").style.display = "none";
  


let testing = false;

const buildDateTime = "2026-06-15 1:00AM";

function showTestElements () {
  document.getElementById("testingElements").style.display = "";
    console.log(document.getElementById("testingElements").style.display);

}

if (testing) {
  showTestElements ();
  renderBuildDateTime();
}

function renderBuildDateTime() {
  if (!testing) return;

  const versionInfoEl = document.getElementById("versionInfo");
  if (!versionInfoEl) return;

  versionInfoEl.textContent = `Build Date/Time: ${buildDateTime}`;
}
      
      // =====================
      // CONFIG
      // =====================
      const checkIntervalMinutes = 30; //interval check in minutes - Should be 30
let tallyRecord = 0;
let warningAlarmPlayedInCycle = false;


tallyRecord = Number(localStorage.getItem("storedTallyRecord"));
console.log(tallyRecord);



      // =====================
      // INTERVAL TRACKING
      // =====================
      function getIntervalId(date = new Date()) {
        const day = date.toISOString().slice(0, 10); // YYYY-MM-DD
        const hour = date.getHours();
        const interval = Math.floor(date.getMinutes() / checkIntervalMinutes);

if(hour === 1 || hour === 10 || hour === 5) {
document.getElementById('lunchBox').style.display = "";
}
console.log("this is the hour in the interval ID" + hour)

        return `${day}-${hour}-${interval}`;
      }

      let lastCheckedIntervalId = localStorage.getItem("lastCheckedIntervalId");
      let lastCheck = "";


      // =====================
      // COUNTDOWN
      // =====================
      let remainingSeconds = 0;
      let countdownTargetEpochMs = 0;
      let signalCheckMissed = false;
      let checkedForInterval = false; //maybe set it to true

      function setCountdownFromSeconds(totalSeconds) {
        remainingSeconds = Math.max(0, Math.floor(totalSeconds));
        countdownTargetEpochMs = Date.now() + remainingSeconds * 1000;
      }

      function getLiveRemainingSeconds() {
        if (!countdownTargetEpochMs) return remainingSeconds;
        return Math.max(0, Math.ceil((countdownTargetEpochMs - Date.now()) / 1000));
      }

      function updateTestTime() {
        console.log(remainingSeconds);
        setCountdownFromSeconds(document.getElementById("testtime").value * 60);
        warningAlarmPlayedInCycle = false;
        console.log(remainingSeconds);
      }

      function lunchTime() {
        console.log(remainingSeconds);
        setCountdownFromSeconds(getLiveRemainingSeconds() + 30 * 60);
        warningAlarmPlayedInCycle = false;
        console.log(remainingSeconds);
        const lunchBtn = document.getElementById('lunchBox');
        lunchBtn.textContent = "en Almuerzo 🍽";
        lunchBtn.disabled = true;
      }

      const countdownEl = document.getElementById("countdown");
      const warningBoxEl = document.getElementById("warningBox");
      const soundToggleBtn = document.getElementById("soundToggleBtn");
      const warningAudio = new Audio("assets/simple-ringtone.mp3");
      const timeoutAudio = new Audio("assets/short-buzzer2.mp3");

      [warningAudio, timeoutAudio].forEach((audio) => {
        audio.preload = "auto";
        audio.playsInline = true;
        audio.setAttribute("playsinline", "");
        audio.setAttribute("webkit-playsinline", "");
      });

      let audioUnlocked = false;
      let soundEnabled = localStorage.getItem("soundEnabled");

      function isIOSOrAndroidDevice() {
        const userAgent = navigator.userAgent || navigator.vendor || "";
        const isAndroid = /android/i.test(userAgent);
        const isIOS = /iphone|ipad|ipod/i.test(userAgent);
        const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;

        return isAndroid || isIOS || isIPadOS;
      }

      if (soundEnabled === null) {
        soundEnabled = !isIOSOrAndroidDevice();
        localStorage.setItem("soundEnabled", String(soundEnabled));
      } else {
        soundEnabled = soundEnabled === "true";
      }

      function renderSoundToggle() {
        if (!soundToggleBtn) return;

        soundToggleBtn.textContent = soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
        soundToggleBtn.classList.remove("good", "bad");
        soundToggleBtn.classList.add(soundEnabled ? "good" : "bad");
      }

      function setSoundEnabled(enabled) {
        soundEnabled = enabled;
        localStorage.setItem("soundEnabled", String(soundEnabled));
        renderSoundToggle();

        if (!soundEnabled) {
          [warningAudio, timeoutAudio].forEach((audio) => {
            audio.pause();
            audio.currentTime = 0;
          });
          status("Sound alarms muted.");
          return;
        }

        status("Sound alarms enabled.");
        unlockAudio();
      }

      function toggleSoundEnabled() {
        setSoundEnabled(!soundEnabled);
      }

      async function unlockAudio() {
        if (audioUnlocked) return;

        try {
          for (const audio of [warningAudio, timeoutAudio]) {
            audio.muted = true;
            await audio.play();
            audio.pause();
            audio.currentTime = 0;
            audio.muted = false;
          }

          audioUnlocked = true;
          console.log("Audio unlocked for iOS.");
        } catch (error) {
          console.log("Audio unlock blocked until user interaction.", error);
        }
      }

      function playAlarm(audio) {
        if (!soundEnabled) {
          status("Alarm suppressed: Sound is OFF.");
          return;
        }

        audio.currentTime = 0;
        const playPromise = audio.play();

        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch((error) => {
            console.log("Alarm playback blocked:", error);
          });
        }
      }

      ["touchstart", "pointerdown", "click", "keydown"].forEach((eventName) => {
        document.addEventListener(eventName, unlockAudio, { once: true, passive: true });
      });

      if (soundToggleBtn) {
        soundToggleBtn.addEventListener("click", toggleSoundEnabled);
      }

      renderSoundToggle();

      function initializeCountdown() {
        const now = new Date();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();

        let nextIntervalMinute =
          (Math.floor(minutes / checkIntervalMinutes) + 1) *
          checkIntervalMinutes;

        if (nextIntervalMinute >= 60) nextIntervalMinute = 0;

        let minutesUntil = nextIntervalMinute - minutes - 1;
        let secondsUntil = 60 - seconds;

        if (minutesUntil < 0) minutesUntil += 60;

        setCountdownFromSeconds(minutesUntil * 60 + secondsUntil);
        warningAlarmPlayedInCycle = false;

        console.log(remainingSeconds);
      }

      function restoreIntervalStateOnLoad() {
        const currentIntervalId = getIntervalId();

        if (lastCheckedIntervalId === currentIntervalId) {
          checkedForInterval = true;
          signalCheckMissed = false;
          countdownEl.style.display = "none";
          warningBoxEl.style.display = "none";
          warningBoxEl.classList.remove("show");
          warningBoxEl.classList.remove("yellow");
          console.log("Restored checked interval from localStorage.");
          return;
        }

        checkedForInterval = false;
      }

      function updateCountdown() {

        remainingSeconds = getLiveRemainingSeconds();

        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = remainingSeconds % 60;

        countdownEl.textContent = `Revisar en ${minutes}:${seconds
          .toString()
          .padStart(2, "0")}`;

          // So the timer can turn at 25 minutes
if (minutes === 24) {

           //option A
          //Option B
 warningBoxEl.style.display = "none";
          
       
         if (!checkedForInterval) {
          
         
          }  

//everything gets reset at min 25
countdownEl.style.display = ""; 
checkedForInterval = false;
signalCheckMissed = false;

             
}

        if (remainingSeconds <= 300 && remainingSeconds > 1 && !checkedForInterval ) {
          warningBoxEl.textContent = soundEnabled
            ? "⚠ SIGNAL CHECK NOW ⚠"
            : "⚠ SIGNAL CHECK NOW (SOUND OFF) ⚠";
          warningBoxEl.classList.add("yellow");
          warningBoxEl.style.display = "" ;

          if (!warningAlarmPlayedInCycle){ 
            playAlarm(warningAudio);
            warningAlarmPlayedInCycle = true;
          }
        }

        //timer ends
        if (remainingSeconds <= 0) {
          const currentIntervalId = getIntervalId();



          if (!checkedForInterval) {
            signalCheckMissed = true;

          }

          countdownEl.style.display = "";

          //if signal was missed

          if (signalCheckMissed) {
            warningBoxEl.textContent = soundEnabled
              ? "⚠ SIGNAL CHECK OVERDUE ⚠"
              : "⚠ SIGNAL CHECK OVERDUE (SOUND OFF) ⚠";
            playAlarm(timeoutAudio);
            
            warningBoxEl.style.display = "" ;
            
            warningBoxEl.classList.remove("yellow");
            warningBoxEl.classList.add("show");
            console.log("warningbox on");

            tallyRecord = 0;
        updateRecord();
     // optional beep

 

          } else {
            countdownEl.textContent = "✔ Interval completed";
            countdownEl.classList.remove("alert");
            warningBoxEl.classList.remove("show");
            warningBoxEl.classList.remove("yellow");
            warningBoxEl.style.display = "" ;

            console.log("warningbox off");
          }

          checkedForInterval = false;
          initializeCountdown();

document.getElementById('lunchBox').style.display = "";
          return;
        }
        // console.log("4remainig seconds", remainingSeconds);
        //  console.log("4TcheckedForInterval ", checkedForInterval);
        //  console.log("4TsignalCheckMissed", signalCheckMissed);
      }

      // =====================
      // CLOCK
      // =====================
      function updateClock() {
        document.getElementById("timeDisplay").innerText =
          "Tiempo actual: " + new Date().toLocaleString();
      }
      setInterval(updateClock, 1000);
      updateClock();

      //let midnight = [0, 0, 0];
      //if( timeToSeconds( nextCheckTime) ===  timeToSeconds(midnight)){
      //console.log("it's midnight")
      //nextCheckTime = [24, 0, 0]
      //}

      let logs = JSON.parse(localStorage.getItem("signalLogs") || "[]");

      // =========================
      // Logging
      // =========================

      function showVerificationModal() {
        const modal = document.getElementById("verificationModal");
        if (modal) {
          modal.style.display = "flex";
        }
      }

      function closeVerificationModal() {
        const modal = document.getElementById("verificationModal");
        if (modal) {
          modal.style.display = "none";
        }
      }

      function confirmSubmit() {
        closeVerificationModal();
        submitChecks();
      }

      function submitChecks() {
        const operator = document.getElementById("operator").value;

        if (!operator) {
          alert("Por favor, seleccione un operador.");
          return;
        }

    const anyChecked = document.querySelectorAll('#signals input:checked').length > 0;

    console.log("anyChecked", anyChecked);

if (!anyChecked) {
  alert("Por favor, marque al menos una señal.");
  return;
}

        const now = new Date();
        const entry = {
          date: now.toLocaleDateString(),
          time: now.toLocaleTimeString(),
          operator: operator,
          notes: document.getElementById("notes").value,
        };

        signalList.forEach((sigObj) => {
          if (sigObj.spacer || !sigObj.name) return;

          const mainId = sigObj.name.replace(/\s/g, "_");
          entry[sigObj.name] = document.getElementById(mainId).checked;

          if (sigObj.subChecks) {
            sigObj.subChecks.forEach((sub) => {
              const subId = `${mainId}_${sub.replace(/\s/g, "_")}`;
              entry[`${sigObj.name} ${sub}`] =
                document.getElementById(subId).checked;
            });
          }
        });

        logs.push(entry);
        localStorage.setItem("signalLogs", JSON.stringify(logs));

        sendToSheets(entry, "Log");
        console.log(entry);

        clearAllChecks();
        updateTimerAndWarnings();
        initializeCountdown();
      }

      function updateTimerAndWarnings() {
        countdownEl.style.display = "none";


        console.log("checked for interval = ", checkedForInterval);

        if (!checkedForInterval) {
          
           tallyRecord += 1;
           
          updateRecord();
          //countdownEl.style.display = "";
          //countdownEl.classList.remove("alert");
          //warningBoxEl.classList.remove("yellow");
        }



        warningBoxEl.style.display = "none" ;
        checkedForInterval = true;
        signalCheckMissed = false;

        warningBoxEl.classList.remove("show");

        const currentIntervalId = getIntervalId();
        lastCheckedIntervalId = currentIntervalId;
        localStorage.setItem("lastCheckedIntervalId", currentIntervalId);

        console.log("lastCheckedIntervalId = ", lastCheckedIntervalId);
        console.log("currentIntervalId = ", currentIntervalId);

        signalCheckMissed = false;
        warningAlarmPlayedInCycle = false;
      }

      function clearAllChecks() {
        signalList.forEach((sigObj) => {
          if (sigObj.spacer) return;

          const mainId = sigObj.name.replace(/\s/g, "_");
          document.getElementById(mainId).checked = false;

          if (sigObj.subChecks) {
            sigObj.subChecks.forEach((sub) => {
              const subId = `${mainId}_${sub.replace(/\s/g, "_")}`;
              document.getElementById(subId).checked = false;
            });
          }
        });

        const notesBox = document.getElementById("notes");
        notesBox.classList.remove("redNotesBox");
        notesBox.value = "";
        notesBox.placeholder = "Notes"

      }

      const signalList = [
        { name: "RX SPECTRUM", subChecks: ["CC"] },
        { name: "RX KDOC", subChecks: ["CC"] },
        { name: "RX DIRECTV", subChecks: ["CC"] },
        { name: "RX SAT" },
        { name: "RX DISH NETWORK", subChecks: ["CC"] },
        { name: "TX SPECTRUM" },
        { name: "TX DIRECTV" },
        { name: "TX DISH NETWORK" },
        { name: "TX VEGAS PHOENIX" },
        { name: "TX COMCAST" },
        { name: "TX KDOC" },
        { name: "TX SAT" },
        { name: "TX PRIMARY STREA" },
        { name: "TX BACK-UP STREA" },
        { name: "TX WEB APPS" },
        { spacer: true },
        { name: "ROKU" },
        { name: "FIRE TV" },
        { name: "APPLE TV" },
        { name: "WEB PAGE" },
      ];

      function renderSignals() {
        const container = document.getElementById("signals");
        container.innerHTML = "";

        signalList.forEach((sigObj) => {
          if (sigObj.spacer) {
            container.innerHTML += `<div class="signal-item signal-item-spacer"></div>`;
            return;
          }

          const mainId = sigObj.name.replace(/\s/g, "_");

          let html = `
<div class="signal-item">
<label>
<input type="checkbox" id="${mainId}">
${sigObj.name}
</label>
`;

          // Add sub checks (like CC)
          if (sigObj.subChecks) {
            sigObj.subChecks.forEach((sub) => {
              const subId = `${mainId}_${sub.replace(/\s/g, "_")}`;

              html += `
<div style="margin-left:20px; margin-top:5px;">
<label>
<input type="checkbox" id="${subId}">
${sub}
</label>
</div>
`;
            });
          }

          html += `</div>`;

          container.innerHTML += html;
        });
      }

      function checkAllSignals() {
        signalList.forEach((sigObj) => {
          if (sigObj.spacer) return;

          const mainId = sigObj.name.replace(/\s/g, "_");
          document.getElementById(mainId).checked = true;

          if (sigObj.subChecks) {
            sigObj.subChecks.forEach((sub) => {
              const subId = `${mainId}_${sub.replace(/\s/g, "_")}`;
              document.getElementById(subId).checked = true;
            });
          }
        });
      }

      renderSignals();
      // =========================
      // Report Error
      // =========================

      function submitError() {
        const operator = document.getElementById("operator").value;

        if (!operator) {
          alert("Please select operator.");
          return;
        }

        const userNotes = document.getElementById("notes").value;
        const notesBox = document.getElementById("notes");
        console.log("userNotes");

        if (!userNotes) {
          //alert("Please add notes.");
          notesBox.placeholder = "-- Por favor escriba cual es el error --"
          notesBox.classList.add("redNotesBox");
          return;
        }

        const now = new Date();
        const entry = {
          date: now.toLocaleDateString(),
          time: now.toLocaleTimeString(),
          operator: operator,
          notes: "Error: " + userNotes,
        };

        logs.push(entry);
        localStorage.setItem("signalLogs", JSON.stringify(logs));

        sendToSheets(entry, "Error");
        console.log(entry);

        notesBox.classList.remove("redNotesBox");
        console.log("Report Sent");

        document.getElementById("notes").value = "";
        notesBox.placeholder = "Notes "

      }

      // =========================
      // Google Sheets POST
      // Requires Apps Script endpoint
      // =========================
      async function sendToSheets(entry, sentStatus = "Something") {
        const endpoint =
          "https://script.google.com/macros/s/AKfycbx1f3dIyJrWjQSU5RVFZz7ja7wFz0IxivrLzAD2YxJ-LRInoryp08zqIqVlikHujLl_VA/exec";

        console.log("async function activated");
        //counting = false;

        try {
          await fetch(endpoint, {
            method: "POST",
            body: JSON.stringify(entry),
            mode: "no-cors",
          });

          const sentAt = entry.timestamp
            ? new Date(entry.timestamp)
            : new Date();
          status(`${sentStatus} sent to Sheets at ${sentAt.toLocaleString()}`);
          
        


          lastCheck = sentAt;
               const lastCheckB = document.getElementById("lastCheckBox");
lastCheckB.textContent = " --- Ultimo Reviso a  " +  lastCheck.toLocaleString([], {hour:'numeric', minute: 'numeric', second: '2-digit' });
//lastCheckB.textContent = ""
          
        } catch (e) {
          console.error(e);
          status("Sheets send failed.");
        }
      }

      function status(msg) {
        document.getElementById("statusMsg").innerText = msg;
      }

              function updateRecord() {
                

                document.getElementById("tallyBox").innerText =
    `Período de señal continua: ${tallyRecord} registros.`;

    //document.getElementById("integrityLabel").innerText =   `Signal Integrity: ${tallyRecord}`;

  const maxWidth = 100; 
  const growth = Math.min(tallyRecord * 10, maxWidth);

  document.getElementById("integrityFill").style.width = growth + "%";
        localStorage.setItem("storedTallyRecord", tallyRecord);

          }

          updateRecord();

      // =====================
      // ACTIONS
      // =====================
      restoreIntervalStateOnLoad();
      initializeCountdown();
      updateCountdown();
      setInterval(updateCountdown, 1000);

      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
          updateCountdown();
        }
      });

      // =====================
      // NOTES PANEL
      // =====================
      const notesApiEndpoint = "https://script.google.com/macros/s/AKfycbwVYNtMK7c31E7_nQkFD9nu7JaUHp2MBLA4MbvMot-FR5GmIyNXDKTCLKYcXAeOZFJjrw/exec";
      let notesCurrentDate = new Date();
      let notesData = {}; // This will be populated from the API

      async function fetchNotes() {
        const notesLoadingText = document.getElementById("notesLoadingText");
        if (notesLoadingText) notesLoadingText.style.display = "block";
        try {
          const response = await fetch(notesApiEndpoint);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          notesData = await response.json();
          console.log("Fetched Notes Data:", notesData);
          renderNotesPanel(); // Re-render with fetched data
        } catch (error) {
          console.error("Could not fetch notes:", error);
          const notesListContainer = document.getElementById("notesTableBody");
          notesListContainer.innerHTML = `<div class="note-entry" style="color: #ffb3b3;">Failed to load notes. Check console for details.</div>`;
        } finally {
          if (notesLoadingText) notesLoadingText.style.display = "none";
        }
      }

      function formatDateMMDDYY(date) {
        const y = date.getFullYear().toString().slice(2);
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${m}-${d}-${y}`;
      }

      function getDayOfWeekES(date) {
        const days = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];
        return days[date.getDay()];
      }

      function renderNotesPanel() {
        const dateStr = formatDateMMDDYY(notesCurrentDate);
        const dayOfWeek = getDayOfWeekES(notesCurrentDate);
        
        // Display date and day
        document.getElementById("currentDayDisplay").textContent = `${dateStr} - ${dayOfWeek}`;
        
        // Display day header
        document.getElementById("dayHeaderText").textContent = `${dateStr} - ${dayOfWeek}`;
        
        // Get entries for this day from the fetched data
        const dayData = notesData[dateStr];
        const notesListContainer = document.getElementById("notesTableBody");
        notesListContainer.innerHTML = "";

        if (!dayData || !dayData.entries || dayData.entries.length === 0) {
          notesListContainer.innerHTML = `<div class="note-entry" style="text-align: center;">No entries for this day.</div>`;
          // Still show an empty row to add a new one if needed
          addNewNoteEntry(true); // Pass a flag to prevent it from being added to data yet
          return;
        }
        
        dayData.entries.forEach((entry, idx) => {
          const entryCard = document.createElement("div");
          entryCard.className = "note-entry";
          entryCard.dataset.entryId = idx; // Keep track of the entry index

          entryCard.innerHTML = `
            <div class="note-entry-view">
              <div class="note-top-row">
                <div class="note-field-inline">
                  <label>Hora</label>
                  <div class="value">${entry.time || 'N/A'}</div>
                </div>
                <div class="note-field-inline">
                  <label>Programa</label>
                  <div class="value">${entry.program || 'N/A'}</div>
                </div>
                <div class="note-field-inline">
                  <label>Autorizado</label>
                  <div class="value">${entry.authorizedBy || 'N/A'}</div>
                </div>
                <div class="note-field-inline">
                  <label>Quien Recibio</label>
                  <div class="value">${entry.receivedBy || 'N/A'}</div>
                </div>
                <button class="note-edit-btn">Edit</button>
              </div>
              <div class="note-notas-row">
                <label>Notas</label>
                <div class="value">${entry.note || 'N/A'}</div>
              </div>
            </div>
            <div class="note-entry-edit" style="display: none;">
              <div class="note-row">
                <div class="note-field">
                  <label>Hora</label>
                  <input type="text" class="hora-input" value="${entry.time || ''}" placeholder="HH:MM AM/PM">
                </div>
                <div class="note-field">
                  <label>Programa</label>
                  <input type="text" class="programa-input" value="${entry.program || ''}" placeholder="Programa">
                </div>
              </div>
              <div class="note-field full-width">
                <label>Notas</label>
                <textarea class="nota-input">${entry.note || ''}</textarea>
              </div>
              <div class="note-row">
                <div class="note-field">
                  <label>Autorizado por</label>
                  <input type="text" class="aprobado-input" value="${entry.authorizedBy || ''}" placeholder="Autorizado por">
                </div>
                <div class="note-field">
                  <label>Quien Recibio</label>
                  <input type="text" class="operador-input" value="${entry.receivedBy || ''}" placeholder="Quien Recibio">
                </div>
              </div>
              <div class="note-actions">
                <button class="note-save-btn">Save</button>
                <button class="note-cancel-btn">Cancel</button>
              </div>
            </div>
          `;
          notesListContainer.appendChild(entryCard);
        });
      }

      function goToPreviousDay() {
        notesCurrentDate.setDate(notesCurrentDate.getDate() - 1);
        renderNotesPanel();
      }

      function goToNextDay() {
        notesCurrentDate.setDate(notesCurrentDate.getDate() + 1);
        renderNotesPanel();
      }

      function addNewNoteEntry(isPlaceholder = false) {
        const notesListContainer = document.getElementById("notesTableBody");
        
        if (!isPlaceholder) {
            const dateStr = formatDateMMDDYY(notesCurrentDate);
            if (!notesData[dateStr]) {
              notesData[dateStr] = { dayOfWeek: getDayOfWeekES(notesCurrentDate), entries: [] };
            }
            notesData[dateStr].entries.push({ time: "", program: "", note: "", authorizedBy: "", receivedBy: "" });
            renderNotesPanel();
        } else {
            const entryCard = document.createElement("div");
            entryCard.className = "note-entry";
            entryCard.innerHTML = `
              <div class="note-entry-field">
                <label>Hora</label>
                <input type="text" class="hora-input" value="" placeholder="HH:MM AM/PM">
              </div>
              <div class="note-entry-field">
                <label>Programa</label>
                <input type="text" class="programa-input" value="" placeholder="Programa">
              </div>
              <div class="note-entry-field nota-field">
                <label>Notas</label>
                <textarea class="nota-input"></textarea>
              </div>
              <div class="note-entry-field">
                <label>Autorizado por</label>
                <input type="text" class="aprobado-input" value="" placeholder="Autorizado por">
              </div>
              <div class="note-entry-field">
                <label>Quien Recibio el Programa</label>
                <input type="text" class="operador-input" value="" placeholder="Quien Recibio">
              </div>
            `;
            if(notesListContainer.querySelector('.note-entry')?.textContent === "No entries for this day."){
                notesListContainer.innerHTML = "";
            }
            notesListContainer.appendChild(entryCard);
        }
      }

      // Event listeners
      document.getElementById("prevDayBtn").addEventListener("click", goToPreviousDay);
      document.getElementById("nextDayBtn").addEventListener("click", goToNextDay);
      document.getElementById("addNoteBtn").addEventListener("click", () => addNewNoteEntry(false));

      document.getElementById("notesTableBody").addEventListener("click", function(e) {
        const target = e.target;
        const entryCard = target.closest(".note-entry");
        if (!entryCard) return;

        const viewMode = entryCard.querySelector(".note-entry-view");
        const editMode = entryCard.querySelector(".note-entry-edit");

        if (target.classList.contains("note-edit-btn")) {
          viewMode.style.display = "none";
          editMode.style.display = "flex";
        }

        if (target.classList.contains("note-cancel-btn")) {
          viewMode.style.display = "flex";
          editMode.style.display = "none";
        }

        if (target.classList.contains("note-save-btn")) {
          console.log("Saving data for entry...");
          viewMode.style.display = "flex";
          editMode.style.display = "none";
        }
      });

      // Initialize Daily Notes lazily (collapsed by default)
      const dailyNotesSection = document.getElementById("dailyNotesSection");
      let notesLoadedOnce = false;

      if (dailyNotesSection) {
        dailyNotesSection.addEventListener("toggle", () => {
          if (dailyNotesSection.open && !notesLoadedOnce) {
            const notesLoadingText = document.getElementById("notesLoadingText");
            if (notesLoadingText) notesLoadingText.style.display = "block";
            fetchNotes();
            notesLoadedOnce = true;
          }
        });
      }
