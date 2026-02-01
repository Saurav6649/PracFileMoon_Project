// const { response } = require("express");
axios.defaults.baseURL = SERVER

var notyf = new Notyf({
  position: { x: "right", y: "top" },
});





window.signup = async (e) => {
  e.preventDefault();

  const form = e.target;

  const el = form.elements;
  const payload = {
    fullname: el.fullname.value,
    email: el.email.value,
    mobile: el.mobile.value,
    password: el.password.value,
  };
  //   console.log(payload);
  try {
    const { data } = await axios.post("/api/create", payload);
    // console.log("signup response",);

    notyf.success(data.message);
    form.reset();
    setTimeout(() => {
      location.href = "login";
    //   location.href = "/login.html";
    }, 3000);
  } catch (err) {
    notyf.error(err.response.data.message);
  }
};
