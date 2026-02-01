axios.defaults.baseURL = SERVER; // HUMLOG KO http://localhost:7000 likhne ka jarurat ni padta hai

window.onload = () => {
  CheckUserDetails();
  fetchFile();
};

var notyf = new Notyf({
  position: { x: "right", y: "top" },
});

const getTokens = () => {
  const options = {
    headers: {
      authorization: `Bearer ${localStorage.getItem("authToken")}`,
    },
  };
  return options;
};

const CheckUserDetails = async () => {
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

const fetchFile = async () => {
  try {
    const { data } = await axios.get("/api/shared", getTokens());
    // console.log(data);

    const table = document.getElementById("history-table");
    table.innerHTML = "";

    if (data.length === 0) {
      table.innerHTML = `
        <div class="w-full">
            <h1 class="p-9 font-semibold text-black text-center">No any history found</h1>
        </div>
      `;
      return;
    }

    for (let file of data) {
      console.log(file);
      const ui = `
       <tr class="hover:bg-gray-50">
                    <td class="p-4">${file.file.filename}</td>
                    <td class="p-4">${file.receiverEmail}</td>
                    <td class="p-4">${moment(file.createdAt).format(
                      "DD MMM YYYY, hh mm "
                    )}</td>
                  </tr>
    `;
      table.innerHTML += ui;
    }
  } catch (err) {
    notyf.error(err.reponse ? err.response.data.messaage : err.message);
  }
};
