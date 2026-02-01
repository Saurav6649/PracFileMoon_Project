axios.defaults.baseURL = SERVER;

var notyf = new Notyf({
  position: { x: "right", y: "top" },
});

const Getsession = async () => {
  const session = await Checksession();
  console.log(session);

  if (session) {
    //   location.href = "app/dashboard.html";
    location.href = "dashboard";
  }
};

Getsession();

window.login = async (e) => {
  e.preventDefault();
  const form = e.target;
  const el = form.elements;

  const payload = {
    email: el.email.value,
    password: el.password.value,
  };
  console.log(payload);

  try {
    const { data } = await axios.post("/api/login", payload);
    console.log("login response", data);

    localStorage.setItem("authToken", data.token);

    notyf.success(data.message);

    form.reset();

    setTimeout(() => {
      location.href = "dashboard";
      //   location.href = "/app/dashboard.html";
    }, 2000);
  } catch (err) {
    notyf.error(err.response.data.message);
  }
};
