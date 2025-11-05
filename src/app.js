import express from "express";
import path from "path";

const app = express();

app.use(express.static(path.join(__dirname, "../../latihan-frontend/build")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../../latihan-frontend/build", "index.html"));
});

app.listen(8080, () => console.log("Server running on port 8080"));
