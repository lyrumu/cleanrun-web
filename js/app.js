// CleanRun 极简交互脚本

// 预设 4 条历史记录
var defaultRuns = [
    { date: "2026-12-01", distance: 2.4, duration: "14 min", pace: "5'50\"/km" },
    { date: "2026-12-04", distance: 2.0, duration: "11 min", pace: "5'30\"/km" },
    { date: "2026-12-07", distance: 4.2, duration: "23 min", pace: "5'28\"/km" },
    { date: "2026-12-10", distance: 3.6, duration: "19 min", pace: "5'18\"/km" }
];

// 从浏览器读取记录（没有就写入默认记录）
function getRuns() {
    var data = localStorage.getItem("cleanrun_history");
    if (!data) {
        localStorage.setItem("cleanrun_history", JSON.stringify(defaultRuns));
        return defaultRuns.slice();
    }
    return JSON.parse(data);
}

// 1. 首页：计时器 (START RUN -> 红色 PAUSE -> CONTINUE -> Finish 保存)
var startBtn = document.getElementById("start-btn");
if (startBtn) {
    var finishBtn = document.getElementById("finish-btn");
    var timeText = document.getElementById("run-time");
    var statusText = document.getElementById("run-status");
    var seconds = 0;
    var timer = null;

    startBtn.addEventListener("click", function () {
        if (timer === null) {
            startBtn.textContent = "PAUSE";
            startBtn.className = "start-circle running";
            statusText.textContent = "Running...";
            timer = setInterval(function () {
                seconds = seconds + 1;
                var m = Math.floor(seconds / 60);
                var s = seconds % 60;
                timeText.textContent = (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
            }, 1000);
        } else {
            clearInterval(timer);
            timer = null;
            startBtn.textContent = "CONTINUE";
            startBtn.className = "start-circle";
            statusText.textContent = "Paused.";
        }
    });

    finishBtn.addEventListener("click", function () {
        clearInterval(timer);
        timer = null;
        if (seconds > 0) {
            var runs = getRuns();
            var today = new Date().toISOString().slice(0, 10);
            var dur = seconds < 60 ? (seconds + " sec") : (Math.round(seconds / 60) + " min");
            runs.unshift({ date: today, distance: "-", duration: dur, pace: "-" });
            localStorage.setItem("cleanrun_history", JSON.stringify(runs));
            statusText.textContent = "Run saved (" + dur + "). Check History or Profile.";
        }
        seconds = 0;
        timeText.textContent = "00:00";
        startBtn.innerHTML = "START<br>RUN";
        startBtn.className = "start-circle";
    });
}

// 2. 历史记录页：显示表格 + 筛选
var historyBody = document.getElementById("history-body");
if (historyBody) {
    function showHistory(mode) {
        var runs = getRuns();
        var html = "";
        var count = 0;
        for (var i = 0; i < runs.length; i++) {
            var r = runs[i];
            var d = Number(r.distance);
            if (mode === "short" && (isNaN(d) || d > 3.0)) continue;
            if (mode === "long" && (isNaN(d) || d <= 3.0)) continue;
            var distText = isNaN(d) ? "-" : d.toFixed(1) + " km";
            html += "<tr><td>" + r.date + "</td><td>" + distText + "</td><td>" + r.duration + "</td><td>" + r.pace + "</td></tr>";
            count++;
        }
        historyBody.innerHTML = html;
        document.getElementById("history-msg").textContent = "Showing " + count + " run(s).";
    }

    document.getElementById("filter-all").addEventListener("click", function () { showHistory("all"); });
    document.getElementById("filter-short").addEventListener("click", function () { showHistory("short"); });
    document.getElementById("filter-long").addEventListener("click", function () { showHistory("long"); });
    showHistory("all");
}

// 3. 个人页：自动统计数据
var statTotalKm = document.getElementById("stat-total-km");
if (statTotalKm) {
    var runs = getRuns();
    var totalKm = 0;
    var bestKm = 0;
    for (var i = 0; i < runs.length; i++) {
        var d = Number(runs[i].distance);
        if (!isNaN(d)) {
            totalKm += d;
            if (d > bestKm) bestKm = d;
        }
    }
    statTotalKm.textContent = totalKm.toFixed(1) + " km";
    document.getElementById("stat-total-runs").textContent = runs.length;
    document.getElementById("stat-best-km").textContent = bestKm.toFixed(1) + " km";
    document.getElementById("stat-best-pace").textContent = "5'18\"/km";
}

// 4. 反馈页：简单表单检查
var feedbackForm = document.getElementById("feedback-form");
if (feedbackForm) {
    feedbackForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var name = document.getElementById("fullname").value.trim();
        var email = document.getElementById("email").value.trim();
        var msg = document.getElementById("message").value.trim();
        var formMsg = document.getElementById("form-msg");

        if (name === "" || email.indexOf("@") === -1 || msg.length < 5) {
            formMsg.className = "error-text";
            formMsg.textContent = "Please enter your name, a valid email, and at least 5 characters.";
        } else {
            formMsg.className = "status-text";
            formMsg.textContent = "Thank you, " + name + "! Your feedback has been submitted.";
            feedbackForm.reset();
        }
    });
}
