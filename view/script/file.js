axios.defaults.baseURL = SERVER; // HUMLOG KO http://localhost:7000 likhne ka jarurat ni padta hai

window.onload = () => {
  CheckUserDetails();
  fetchFile();
};

var notyf = new Notyf({
  position: { x: "right", y: "top" },
});

const drawer = document.getElementById("drawer");
// let defValue = drawer.style.right;
const toggleDrawer = () => {
  if (drawer.style.right === "-33.33%" || drawer.style.right === "") {
    drawer.style.right = "0%";
  } else {
    drawer.style.right = "-33.33%";
  }
};

const closeDrawer = () => {
  drawer.style.right = "-33.33%";
};

const getTokenes = () => {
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

// represent the ui

const getSizes = (size) => {
  const mb = size / 1000 / 1000;
  return mb.toFixed(2);
};

const fetchFile = async () => {
  try {
    const { data } = await axios.get("/api/getFile", getTokenes());
    console.log(data);

    const table = document.getElementById("files-table");
    table.innerHTML = "";

    // console.log(data);
    for (let file of data) {
      console.log(file);

      let ui = `
        <tr class="hover:bg-gray-50">
                  <td class="p-4">${file.filename}</td>
                  <td class="p-4">${file.type}</td>
                  <td class="p-4 capatilize">${getSize(file.size)} Mb</td>
                  <td class="p-4">${moment(file.createdAt).format(
                    "DD MMM YYYY, hh mm ss"
                  )}</td>
                  
                  <td class="p-4 flex gap-2">
                    <button id="btn" class="text-blue-600 hover:bg-blue-50 p-2 rounded" onclick="downloadFile('${
                      file._id
                    }','${file.filename}', this)">
                      <i class="ri-download-line"></i>
                    </button>
                    <button
                    onclick="openModel('${file._id}','${file.filename}')"
                      class="text-green-600 hover:bg-green-50 p-2 rounded"
                    >
                      <i class="ri-share-forward-line"></i>
                    </button>
                    <button id="btn"  class="text-red-600 hover:bg-red-50 p-2 rounded" onclick="deleteFile('${
                      file._id
                    }',this)">
                      <i class="ri-delete-bin-line"></i>
                    </button>
                  </td>
                </tr>
    `;
      table.innerHTML += ui;
    }
  } catch (err) {
    notyf.error(err.reponse ? err.response.data.messaage : err.message);
  }
};

// submit the form

const uploadFile = async (e) => {
  const uploadBtn = document.getElementById("upload-btn");
  e.preventDefault();
  try {
    const form = e.target;
    const formdata = new FormData(form);

    // validation for file size
    const file = formdata.get("file");
    const size = getSizes(file.size);

    if (size > 200)
      return notyf.error("File size too large max size 200mb allowed");

    // progress bar
    const progresss = document.getElementById("progress-bar");

    const progress_text = document.getElementById("progress-text");
    const options = {
      onUploadProgress: (e) => {
        const loaded = e.loaded;
        const total = e.total;
        // console.log(loaded, total);
        const percentageValue = Math.floor((loaded * 100) / total);
        progresss.style.width = percentageValue + "%";
        progress_text.innerHTML = percentageValue + "%";
      },
      ...getToken(), // dekho hum log esko ynha spread operator me esleya deye hain qnki ye ek object return kar rha hai or ye phle se bhi object ke aander hai
    };
    uploadBtn.disabled = true;

    // api call
    const { data } = await axios.post("/api/upload", formdata, options);
    uploadBtn.disabled = false;
    notyf.success(`${data.filename} is successfull uploaded`);
    fetchFile();
    progresss.style.width = 0;
    progress_text.innerHTML = "";
    form.reset();
    closeDrawer();
  } catch (err) {
    notyf.error(err.response ? err.response.data.message : err.message);
  }
};

const deleteFile = async (id, button) => {
  try {
    // const button = document.getElementById("btn");
    button.innerHTML = '<i class="fa fa-spinner  fa-spin"></i>';
    button.disabled = true;
    await axios.delete(`/api/del/${id}`, getToken());
    notyf.success("file deleted");
    fetchFile();
  } catch (err) {
    notyf.error(err.response ? err.response.data.message : err.message);
  } finally {
    button.innerHTML = '<i class="fa fa-spinner  fa-spin"></i>';
    button.disabled = false;
  }
};

const downloadFile = async (id, filename, button) => {
  try {
    // const button = document.getElementById("btn");
    button.innerHTML = '<i class="fa fa-spinner  fa-spin"></i>';
    button.disabled = true;
    const option = {
      responseType: "blob",
      ...getToken(),
    };
    const { data } = await axios.get(`/api/down/${id}`, option);
    const extension = data.type.split("/").pop();
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.${extension}`;
    a.click();
    a.remove();
    // console.log(url, extension);
  } catch (err) {
    const error = await err.response.data.text();
    const { message } = JSON.parse(error);
    notyf.error(message);
  } finally {
    button.innerHTML = '<i class="ri-download-line"></i>';
    button.disabled = false;
  }
};

const openModel = (id, filename) => {
  Swal.fire({
    showConfirmButton: false,
    html: `<div class="w-full flex flex-col gap-3">
     
        <form class="text-left flex flex-col gap-4 w-full" onsubmit="shareFile('${id}','${filename}',event)">

        <h1 class="font-medium text-black">Email</h1>
        <input class="border outline-none rounded-lg w-full py-2 px-4"  type="text" placeholder="Enter Email Here" name="email"/>
        <button id="Share-btn" class="px-9 py-2 rounded bg-indigo-500 hover:bg-indigo-700 text-white w-fit">Submit</button>
      </form>
      <div class="flex gap-2 items-center">
      <p>You are Sharing - </p><p class="font-bold text-blue-500"> ${filename}</p></div>
    </div>`,
  });
};

const shareFile = async (id, filename, e) => {
  e.preventDefault();
  const button = document.getElementById("Share-btn");

  button.innerHTML = '<i class="fa fa-spinner  fa-spin mr-2"></i> Processing';
  button.disabled = true;
  try {
    const form = e.target;
    const Val = form.elements.email.value.trim();
    const payload = {
      fileId: id,
      email: Val,
    };
    await axios.post(`/api/share`, payload, getToken());
    notyf.success("Email Sent");
    form.reset();
    Swal.close();
  } catch (err) {
    notyf.error(err.response ? err.response.data.message : err.message);
  } finally {
    button.innerHTML = "Submit";
    button.disabled = true;
  }
};
