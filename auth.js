
document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const message = document.getElementById("message");
    const showRegister = document.getElementById("showRegister");

    if (!loginForm || !registerForm || !message || !showRegister) {
        alert("Login page setup error. Check auth.html.");
        return;
    }

    showRegister.addEventListener("click", function (event) {
        event.preventDefault();

        loginForm.hidden = !loginForm.hidden;
        registerForm.hidden = !registerForm.hidden;
        message.textContent = "";
    });

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("newName").value.trim();
        const email = document.getElementById("newEmail").value.trim();
        const password = document.getElementById("newPassword").value;

        const users = JSON.parse(localStorage.getItem("betzoneUsers") || "[]");

        if (password.length < 6) {
            message.textContent = "Password must be at least 6 characters.";
            return;
        }

        if (users.some(user => user.email === email)) {
            message.textContent = "Email already registered.";
            return;
        }

        users.push({ name, email, password });
        localStorage.setItem("betzoneUsers", JSON.stringify(users));

        message.textContent = "Account created! You can now log in.";
        registerForm.reset();
        registerForm.hidden = true;
        loginForm.hidden = false;
    });

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const users = JSON.parse(localStorage.getItem("betzoneUsers") || "[]");

        const user = users.find(item =>
            item.email === email && item.password === password
        );

        if (!user) {
            message.textContent = "Incorrect email or password.";
            return;
        }

        localStorage.setItem("betzoneCurrentUser", JSON.stringify({
            name: user.name,
            email: user.email
        }));

        window.location.assign("./dashboard.html");
    });
});
