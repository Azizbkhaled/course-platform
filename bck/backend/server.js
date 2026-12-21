import "dotenv/config"; // loads .env, must be first
import mongoose from "mongoose";
import app from "./src/app.js";

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connecté");
    app.listen(PORT, () => console.log(`API démarrée sur http://localhost:${PORT}`));
  })
  .catch((err) => console.error("Erreur MongoDB :", err.message));