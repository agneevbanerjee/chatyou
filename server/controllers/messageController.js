const Messages = require("../models/messageModel");
const {
  getPersonaById,
  generatePersonaReply,
} = require("../services/aiPersonas");

module.exports.getMessages = async (req, res, next) => {
  try {
    const { from, to } = req.body;

    const messages = await Messages.find({
      users: {
        $all: [from, to],
      },
    }).sort({ updatedAt: 1 });

    const projectedMessages = messages.map((msg) => {
      return {
        _id: msg._id,
        fromSelf: msg.sender.toString() === from,
        message: msg.message.text,
        createdAt: msg.createdAt,
      };
    });
    res.json(projectedMessages);
  } catch (ex) {
    next(ex);
  }
};

module.exports.addMessage = async (req, res, next) => {
  try {
    const { from, to, message } = req.body;
    const data = await Messages.create({
      message: { text: message },
      users: [from, to],
      sender: from,
    });

    if (data) {
      const persona = getPersonaById(to);
      if (persona) {
        triggerPersonaReply({ from, to, persona });
      }
      return res.json({ msg: "Message added successfully." });
    } else return res.json({ msg: "Failed to add message to the database" });
  } catch (ex) {
    next(ex);
  }
};

async function triggerPersonaReply({ from, to, persona }) {
  const userSocketId = global.onlineUsers?.get(from);
  try {
    if (global.io && userSocketId) {
      global.io.to(userSocketId).emit("typing", { from: to });
    }

    const recentMessages = await Messages.find({
      users: { $all: [from, to] },
    })
      .sort({ createdAt: -1 })
      .limit(10);

    const history = recentMessages.reverse().map((m) => ({
      fromPersona: m.sender.toString() === to,
      text: m.message.text,
    }));

    const replyText = await generatePersonaReply({ persona, history });
    const savedReply = await Messages.create({
      message: { text: replyText },
      users: [to, from],
      sender: to,
    });

    const latestSocketId = global.onlineUsers?.get(from) || userSocketId;
    if (global.io && latestSocketId) {
      global.io.to(latestSocketId).emit("stop-typing", { from: to });
      global.io.to(latestSocketId).emit("msg-recieve", {
        _id: savedReply._id,
        msg: replyText,
        from: to,
        createdAt: savedReply.createdAt,
      });
    }
  } catch (err) {
    console.error("AI persona reply error:", err.message);
    if (global.io && userSocketId) {
      global.io.to(userSocketId).emit("stop-typing", { from: to });
    }
  }
}
