// 默认 4 条历史记录
var defaultRuns = [
    { date: "2026-12-01", distance: 2.4, duration: "14 min", pace: "5'50\"/km" },
    { date: "2026-12-04", distance: 2.0, duration: "11 min", pace: "5'30\"/km" },
    { date: "2026-12-07", distance: 4.2, duration: "23 min", pace: "5'28\"/km" },
    { date: "2026-12-10", distance: 3.6, duration: "19 min", pace: "5'18\"/km" }
];

// 读取本地记录
function getRuns() {
    var data = localStorage.getItem("cleanrun_history");
    return data ? JSON.parse(data) : defaultRuns.slice();
}

// 1. 首页计时器
var startBtn = document.getElementById("start-btn");
if (startBtn) {
    var timeText = document.getElementById("run-time");
    var statusText = document.getElementById("run-status");
    var sec = 0, timer = null;

    startBtn.onclick = function () {
        if (!timer) {
            startBtn.textContent = "PAUSE";
            startBtn.className = "start-circle running";
            statusText.textContent = "Running...";
            timer = setInterval(function () {
                sec++;
                var m = Math.floor(sec / 60), s = sec % 60;
                timeText.textContent = (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
            }, 1000);
        } else {
            clearInterval(timer);
            timer = null;
            startBtn.textContent = "CONTINUE";
            startBtn.className = "start-circle";
            statusText.textContent = "Paused.";
        }
    };

    document.getElementById("finish-btn").onclick = function () {
        clearInterval(timer);
        timer = null;
        if (sec > 0) {
            var runs = getRuns();
            var dur = sec < 60 ? (sec + " sec") : (Math.round(sec / 60) + " min");
            runs.unshift({ date: new Date().toISOString().slice(0, 10), distance: "-", duration: dur, pace: "-" });
            localStorage.setItem("cleanrun_history", JSON.stringify(runs));
            statusText.textContent = "Saved (" + dur + ").";
        }
        sec = 0;
        timeText.textContent = "00:00";
        startBtn.innerHTML = "START<br>RUN";
        startBtn.className = "start-circle";
    };
}

// 2. 历史记录页
var historyBody = document.getElementById("history-body");
if (historyBody) {
    var runs = getRuns(), html = "";
    for (var i = 0; i < runs.length; i++) {
        var r = runs[i];
        var dist = typeof r.distance === "number" ? r.distance.toFixed(1) + " km" : "-";
        html += "<tr><td>" + r.date + "</td><td>" + dist + "</td><td>" + r.duration + "</td><td>" + r.pace + "</td></tr>";
    }
    historyBody.innerHTML = html;
}

// 3. 个人页统计
var statKm = document.getElementById("stat-total-km");
if (statKm) {
    var runs = getRuns(), total = 0, best = 0;
    for (var i = 0; i < runs.length; i++) {
        if (typeof runs[i].distance === "number") {
            total += runs[i].distance;
            if (runs[i].distance > best) best = runs[i].distance;
        }
    }
    statKm.textContent = total.toFixed(1) + " km";
    document.getElementById("stat-total-runs").textContent = runs.length;
    document.getElementById("stat-best-km").textContent = best.toFixed(1) + " km";
    document.getElementById("stat-best-pace").textContent = "5'18\"/km";
}

// 4. 反馈页表单检查
var form = document.getElementById("feedback-form");
if (form) {
    form.onsubmit = function (e) {
        e.preventDefault();
        var name = document.getElementById("fullname").value.trim();
        var email = document.getElementById("email").value.trim();
        var msg = document.getElementById("message").value.trim();
        var tip = document.getElementById("form-msg");
        if (name === "" || email.indexOf("@") === -1 || msg.length < 5) {
            tip.className = "error-text";
            tip.textContent = "Please fill in name, valid email, and at least 5 characters.";
        } else {
            tip.className = "status-text";
            tip.textContent = "Thank you, " + name + "! Submitted.";
            form.reset();
        }
    };
}
