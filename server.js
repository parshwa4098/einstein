require("dotenv").config();
const express = require("express");
const app = express();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sequelize = require("./database/db");
const verifyToken = require("./middlewares/jwt.middleware");
app.use(express.json());
const verifyConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log("connection success");
  } catch (err) {
    console.log("unable to connect");
  }
};
verifyConnection();
const users = [];
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(300).json({ message: "all fields are required" });
    }
    const hash = await bcrypt.hash(password, 10);
    const newUser = {
      id: Date.now(),
      name,
      email,
      password: hash,
    };
    users.push(newUser);
    res.status(201).json({ message: "user created successfully" });
  } catch (err) {
    return res.status(500).json({ message: "register failed" });
  }
});
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email and password required" });
    }

    const user = users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ message: "invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: "invalid credentials" });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({
      message: "login successful",
      token,
      userId: user.id,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "login failed" });
  }
});
app.post("/users", verifyToken, (req, res) => {
  try {
    const body = req.body;
    const newUser = {
      id: Date.now(),
      ...body,
    };
    users.push(newUser);
    res.status(201).json({ message: "user created successfully" });
  } catch (err) {
    res.status(500).json({ message: "user creation failed" });
  }
});
app.get("/users", (req, res) => {
  res.json(users);
});
app.get("/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const find = users.find((user) => user.id === id);
  if (!find) {
    return res.status(404).json({ message: "user not found" });
  }
  return res.json(find);
});
app.put("/users/:id", verifyToken, (req, res) => {
  const id = Number(req.params.id);
  const find = users.findIndex((user) => user.id === id);
  if (find === -1) {
    return res.status(404).json({ message: "user not found" });
  }
  const { name, email } = req.body;
  users[find] = { id, name, email };
  res.json(users[find]);
});
app.delete("/users/:id", verifyToken, (req, res) => {
  const id = Number(req.params.id);
  const find = users.findIndex((user) => user.id === id);
  if (find === -1) {
    return res.status(404).json({ message: "user not found" });
  }
  const deltedUser = users.splice(find, 1)[0];
  res.json({ message: "user deleted successfully" });
});

app.listen(3000, () => {
  console.log("server running on port 3000");
});
