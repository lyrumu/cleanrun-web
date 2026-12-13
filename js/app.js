// CleanRun 基础交互脚本

// 默认的历史跑步记录（保存在浏览器 localStorage 中，首页点 Finish 后会自动新增）
var defaultRuns = [
    { date: "2026-12-01", distance: 2.4, duration: 14, pace: "5'50\"/km" },
    { date: "2026-12-04", distance: 2.0, duration: 11, pace: "5'30\"/km" },
    { date: "2026-12-07", distance: 4.2, duration: 23, pace: "5'28\"/km" },
    { date: "2026-12-10", distance: 3.6, duration: 19, pace: "5'18\"/km" }
];

function loadRuns() {
    var saved = localStorage.getItem("cleanrun_history");
    if (!saved) {
        localStorage.setItem("cleanrun_history", JSON.stringify(defaultRuns));
        return defaultRuns.slice();
    }
    return JSON.parse(saved);
}

function saveRuns(list) {
    localStorage.setItem("cleanrun_history", JSON.stringify(list));
}

// 1. 首页：真实计时器 (START RUN -> 红色 PAUSE -> CONTINUE -> Finish 自动保存时长)
var startBtn = document.getElementById("start-btn");
if (startBtn) {
    var finishBtn = document.getElementById("finish-btn");
    var timeText = document.getElementById("run-time");
    var statusText = document.getElementById("run-status");

    var seconds = 0;
    var timer = null;

    function formatTime(sec) {
        var mins = Math.floor(sec / 60);
        var secs = sec % 60;
        if (mins < 10) mins = "0" + mins;
        if (secs < 10) secs = "0" + secs;
        return mins + ":" + secs;
    }

    startBtn.addEventListener("click", function () {
        if (timer === null) {
            startBtn.textContent = "PAUSE";
            startBtn.className = "start-circle running";
            statusText.textContent = "Running...";

            timer = setInterval(function () {
                seconds = seconds + 1;
                timeText.textContent = formatTime(seconds);
            }, 1000);
        } else {
            clearInterval(timer);
            timer = null;
            startBtn.textContent = "CONTINUE";
            startBtn.className = "start-circle";
            statusText.textContent = "Paused at " + formatTime(seconds) + ".";
        }
    });

    finishBtn.addEventListener("click", function () {
        clearInterval(timer);
        timer = null;

        if (seconds > 0) {
            var runs = loadRuns();
            var today = new Date().toISOString().slice(0, 10);
            var durationLabel = seconds < 60 ? (seconds + " sec") : (Math.round(seconds / 60) + " min");
            runs.unshift({
                date: today,
                distance: "-",
                duration: durationLabel,
                pace: "-"
            });
            saveRuns(runs);
            statusText.textContent = "Run saved (" + durationLabel + "). Check History or Profile.";
        } else {
            statusText.textContent = "Press Start Run first before finishing.";
        }

        seconds = 0;
        timeText.textContent = "00:00";
        startBtn.innerHTML = "START<br>RUN";
        startBtn.className = "start-circle";
    });
}

// 2. 历史记录页：展示记录 + 按距离筛选
var historyBody = document.getElementById("history-body");
if (historyBody) {
    var filterAll = document.getElementById("filter-all");
    var filterShort = document.getElementById("filter-short");
    var filterLong = document.getElementById("filter-long");
    var historyMsg = document.getElementById("history-msg");

    function showHistory(mode) {
        var runs = loadRuns();
        historyBody.innerHTML = "";
        var count = 0;

        for (var i = 0; i < runs.length; i++) {
            var r = runs[i];
            var distNum = Number(r.distance);
            if (mode === "short" && (isNaN(distNum) || distNum > 3.0)) continue;
            if (mode === "long" && (isNaN(distNum) || distNum <= 3.0)) continue;

            var distText = isNaN(distNum) ? "-" : (distNum.toFixed(2) + " km");
            var durationText = typeof r.duration === "number" ? (r.duration + " min") : r.duration;
            var tr = document.createElement("tr");
            tr.innerHTML =
                "<td>" + r.date + "</td>" +
                "<td>" + distText + "</td>" +
                "<td>" + durationText + "</td>" +
                "<td>" + r.pace + "</td>";
            historyBody.appendChild(tr);
            count = count + 1;
        }

        historyMsg.textContent = "Showing " + count + " run(s).";
    }

    filterAll.addEventListener("click", function () { showHistory("all"); });
    filterShort.addEventListener("click", function () { showHistory("short"); });
    filterLong.addEventListener("click", function () { showHistory("long"); });

    showHistory("all");
}

// 3. 个人页：自动统计累计距离、总次数、最佳距离、最佳配速
var statTotalKm = document.getElementById("stat-total-km");
if (statTotalKm) {
    var runs = loadRuns();
    var totalKm = 0;
    var bestKm = 0;
    var bestPace = "5'18\"/km";

    for (var i = 0; i < runs.length; i++) {
        var d = Number(runs[i].distance);
        if (!isNaN(d)) {
            totalKm = totalKm + d;
            if (d > bestKm) {
                bestKm = d;
            }
        }
    }

    statTotalKm.textContent = totalKm.toFixed(1) + " km";
    document.getElementById("stat-total-runs").textContent = String(runs.length);
    document.getElementById("stat-best-km").textContent = bestKm.toFixed(1) + " km";
    document.getElementById("stat-best-pace").textContent = bestPace;
}

// 4. 反馈页：简单表单验证
var feedbackForm = document.getElementById("feedback-form");
if (feedbackForm) {
    feedbackForm.addEventListener("submit", function (event) {
        event.preventDefault();

        var name = document.getElementById("fullname").value.trim();
        var email = document.getElementById("email").value.trim();
        var message = document.getElementById("message").value.trim();
        var formMsg = document.getElementById("form-msg");

        if (name === "") {
            formMsg.className = "error-text";
            formMsg.textContent = "Please enter your name.";
            return;
        }

        if (email === "" || email.indexOf("@") === -1) {
            formMsg.className = "error-text";
            formMsg.textContent = "Please enter a valid email address.";
            return;
        }

        if (message.length < 5) {
            formMsg.className = "error-text";
            formMsg.textContent = "Please write at least 5 characters in your message.";
            return;
        }

        formMsg.className = "status-text";
        formMsg.textContent = "Thank you, " + name + "! Your feedback has been submitted.";
        feedbackForm.reset();
    });
}
