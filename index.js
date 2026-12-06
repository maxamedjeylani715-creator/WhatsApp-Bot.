
require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("MAXAMED JEYLAANI BOT is running!");
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" &&
      token === process.env.VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

function reply(text) {
  if (text.toLowerCase() === "menu") {
    return "MAXAMED JEYLAANI BOT\n1. Adeegyada\n2. Caawimaad";
  }
  return "Ku soo dhawoow MAXAMED JEYLAANI BOT! Qor MENU.";
}

app.post("/webhook", async (req, res) => {
  res.sendStatus(200);

  const message = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

  if (!message || message.type !== "text") return;

  try {
    await axios.post(
      `https://graph.facebook.com/${process.env.GRAPH_API_VERSION}/${process.env.PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: message.from,
        type: "text",
        text: { body: reply(message.text.body) }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`
        }
      }
    );
  } catch (error) {
    console.log(error.response?.data || error.message);
  }
});

app.listen(process.env.PORT || 3000);
