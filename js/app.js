// 1. 首页跑步计时器
var startBtn = document.getElementById("start-btn");
if (startBtn) {
    var finishBtn = document.getElementById("finish-btn");
    var timeText = document.getElementById("run-time");
    var statusText = document.getElementById("run-status");
    var seconds = 0;
    var timer = null;

    startBtn.onclick = function () {
        if (timer === null) {
            startBtn.textContent = "PAUSE";
            startBtn.className = "start-circle running";
            statusText.textContent = "Running...";
            timer = setInterval(function () {
                seconds = seconds + 1;
                timeText.textContent = seconds + " s";
            }, 1000);
        } else {
            clearInterval(timer);
            timer = null;
            startBtn.textContent = "CONTINUE";
            startBtn.className = "start-circle";
            statusText.textContent = "Paused.";
        }
    };

    finishBtn.onclick = function () {
        clearInterval(timer);
        timer = null;
        if (seconds > 0) {
            statusText.textContent = "Finished! Time: " + seconds + " s.";
        }
        seconds = 0;
        timeText.textContent = "0 s";
        startBtn.innerHTML = "START<br>RUN";
        startBtn.className = "start-circle";
    };
}

// 2. 反馈页表单检查
var form = document.getElementById("feedback-form");
if (form) {
    form.onsubmit = function (event) {
        event.preventDefault();
        var name = document.getElementById("fullname").value;
        var email = document.getElementById("email").value;
        var msg = document.getElementById("message").value;
        var tip = document.getElementById("form-msg");

        if (name === "" || email.indexOf("@") === -1 || msg.length < 5) {
            tip.className = "error-text";
            tip.textContent = "Please enter your name, a valid email, and at least 5 characters.";
        } else {
            tip.className = "status-text";
            tip.textContent = "Thank you, " + name + "! Submitted.";
            form.reset();
        }
    };
}
