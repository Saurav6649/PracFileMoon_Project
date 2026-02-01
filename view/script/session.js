axios.defaults.baseURL = SERVER

const Checksession = async () => {
  try {
    const sess = localStorage.getItem("authToken");

    if (!sess) {
      return null;
    }

    const payload = {
      token: sess,
    };

    const { data } = await axios.post(
      "/api/verify/token",
      payload
    );
    return data;
  } catch (err) {
    if (err.response && err.response.status === 401) {
      localStorage.clear();
      location.href = "login";
    } else {
      console.error("Network/Server error:", err.message);
    }
  }
};
