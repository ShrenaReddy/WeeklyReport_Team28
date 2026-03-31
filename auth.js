window.login = function () {

  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;
  let role = document.getElementById("role").value;

  if (!email || !password) {
    alert("Enter email and password");
    return;
  }

  /* STORE USER INFO */
  localStorage.setItem("userEmail", email);
  localStorage.setItem("role", role);

  /* REDIRECT TO MAIN PAGE */
  window.location.href = "index.html";   // ✅ THIS IS IMPORTANT
};