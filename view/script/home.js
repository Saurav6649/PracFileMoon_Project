axios.defaults.baseURL = SERVER; // HUMLOG KO http://localhost:7000 likhne ka jarurat ni padta hai

window.onload = () => {
  fetchDashReport();
  CheckUsersDetails();
  fetchRecentUpload();
  fetchRecentHistory();
};

var notyf = new Notyf({
  position: { x: "right", y: "top" },
});

const getToken = () => {
  const options = {
    headers: {
      authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
  };
  return options;
};

const toggleSlider = () => {
  const sideNav = document.getElementById("sidenav");
  const nav = document.getElementById("nav");

  const defaultwidth = sideNav.style.width;
  if (defaultwidth === "0px") {
    sideNav.style.width = "280px";
    nav.style.marginLeft = "280px";
  } else {
    sideNav.style.width = "0px";
    nav.style.marginLeft = "0px";
  }
};

const menuItems = document.querySelectorAll(".menu-item");

menuItems.forEach((item) => {
  item.addEventListener("click", () => {
    // sabse pehle sab se active class hata do
    menuItems.forEach((i) => i.classList.remove("active"));
    // jispe click hua usme active lagao
    item.classList.add("active");
  });
});

// const Getsession = async () => {
//   const session = await Checksession();
//   console.log(session);

// };

// Getsession();

window.logout = () => {
  localStorage.clear();
  location.href = "login";
};

const CheckUsersDetails = async () => {
  const session = await Checksession();
  console.log(session);

  if (!session) {
    // location.href = "../login.html";
    location.href = "login";
  }

  const fullname = document.getElementById("fullname");
  const email = document.getElementById("email");
  fullname.innerHTML = session.fullname;
  email.innerHTML = session.email;
};

const getSize = (size) => {
  const mb = size / 1000 / 1000;
  return mb.toFixed(2);
};

const fetchRecentUpload = async () => {
  const RecentUpl = document.getElementById("RecentUpl");
  if (!RecentUpl) return; // element agar nahi mila to exit

  RecentUpl.innerHTML = "";
  try {
    const { data } = await axios.get("/api/getFile?limit=3", getToken());

    for (let file of data) {
      let ui = `
      <div class="w-full flex items-start justify-between">
        <div class="">
          <h1 class="font-medium">${file.filename}</h1>
          <p class="text-[13px]">${getSize(file.size)}</p>
        </div>
        <h1 class="text-[15px]">${moment(file.createdAt).format(
          "DD MMM YYYY, hh mm ss"
        )}</h1>
      </div>
      `;
      RecentUpl.innerHTML += ui;
    }
  } catch (err) {
    notyf.error(err.response ? err.response.data.message : err.message);
  }
};

const fetchRecentHistory = async () => {
  const RecentHis = document.getElementById("RecentHis");
  if (!RecentHis) return; // element agar nahi mila to exit

  RecentHis.innerHTML = "";
  try {
    const { data } = await axios.get("/api/shared?limit=3", getToken());

    for (let file of data) {
      let ui = `
      <div class="w-full flex items-start justify-between">
        <div class="">
          <h1 class="font-medium">${file.file.filename}</h1>
          <p class="text-[13px]">${file.receiverEmail}</p>
        </div>
        <h1 class="text-[15px]">${moment(file.createdAt).format(
          "DD MMM YYYY, hh mm ss"
        )}</h1>
      </div>
      `;
      RecentHis.innerHTML += ui;
    }
  } catch (err) {
    notyf.error(err.response ? err.response.data.message : err.message);
  }
};

const fetchDashReport = async () => {
  const Report = document.getElementById("DashReport");
  // Report.innerHTML = "";
  try {
    const { data } = await axios.get("/api/dash", getToken());

    for (let item of data) {
      console.log(item);

      const ui = `
    <div
              class="bg-white rounded-xl shadow hover:shadow-lg transition p-5 flex items-center gap-4"
            >
              <div class="bg-blue-100 text-blue-600 p-4 rounded-full">
                <i class="ri-video-line text-2xl"></i>
              </div>
              <div>
                <p class="text-sm text-gray-500">${item._id.split("/")[0]}</p>
                <h2 class="text-2xl font-bold">${item.total}</h2>
              </div>
            </div>
    `;
      Report.innerHTML += ui;
    }
  } catch (err) {
    notyf.error(err.response ? err.response.data.message : err.message);
  }
};

// upload profile picture

const UploadImage = () => {
  const input = document.createElement("input");
  const pic = document.getElementById("pic");

  (input.type = "file"), (input.accept = "image/*");
  input.click();

  input.onchange = () => {
    const file = input.files[0];
    const url = URL.createObjectURL(file);
    pic.src = url;
  };
};
