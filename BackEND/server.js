const express = require("express");
const mqtt = require("mqtt");
const mysql = require("mysql2/promise");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
const port = 7000;
const JWT_SECRET = "123456";   // ✅ secret

app.use(express.json());
app.use(cors());

// MySQL connection
const db = mysql.createPool({
  host: "127.0.0.1",
  user: "root",
  password: "123456",
  database: "IoT-E1",
});

// MQTT setup
const MQTT_SERVER = "mqtt://broker.hivemq.com";
const tempTopic = "ploymanee/temp";
const humiTopic = "ploymanee/humi";
const deviceControl = "ploymanee/sw1"; 
const responseTopic = "reploymanee/sw1"; 

const mqtt_id = "ploymanee_" + Math.random().toString(16).substr(2, 8);
console.log(`กำลังเชื่อมต่อไปยัง MQTT Broker ที่: ${MQTT_SERVER}`);

const client = mqtt.connect(MQTT_SERVER, { clientId: mqtt_id });

let sensorData = { temperature: 0, humidity: 0 };
let deviceState = false;

client.on("connect", () => {
  console.log("เชื่อมต่อกับ MQTT Broker สำเร็จแล้ว!");
  client.subscribe([tempTopic, humiTopic, responseTopic], (err) => {
    if (!err) {
      console.log(
        `ตอนนี้กำลังฟังข้อมูลจากหัวข้อ: '${tempTopic}', '${humiTopic}', '${responseTopic}'`
      );
    } else {
      console.error("เกิดข้อผิดพลาดในการสมัครฟังหัวข้อ:", err);
    }
  });
});

client.on("message", (topic, message) => {
  const msg = message.toString();
  if (topic === tempTopic) {
    sensorData.temperature = deviceState ? parseFloat(msg) : 0;
  } else if (topic === humiTopic) {
    sensorData.humidity = deviceState ? parseFloat(msg) : 0;
  } else if (topic === responseTopic) {
    console.log(`[ESP32 ตอบกลับ]: ${msg}`);
    deviceState = msg === "1";
  }
});

app.get("/sensor", (req, res) => {
  res.json({ sensorData, deviceState });
});

app.post("/device", (req, res) => {
  const { state } = req.body;
  const message = state ? "1" : "0";
  client.publish(deviceControl, message, (err) => {
    if (err) {
      return res.status(500).json({ status: "error", message: err.message });
    }
    console.log(`ส่งคำสั่งไปที่ ESP32: ${message}`);
    res.json({ status: "ok", message: "ส่งคำสั่งสำเร็จ รอ ESP32 ยืนยัน" });
  });
});

// MQTT error handling
client.on("error", (err) => {
  console.error("เกิดข้อผิดพลาดกับ MQTT:", err);
});
client.on("disconnect", () => {
  console.log("ตัดการเชื่อมต่อจาก MQTT Broker แล้ว.");
});

// ✅ Middleware ตรวจสอบ JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ message: "กรุณาเข้าสู่ระบบก่อน" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Token ไม่ถูกต้องหรือหมดอายุ" });
    }
    req.user = user;
    next();
  });
}

// CRUD USER APIs
app.delete("/delete-user/:id", async (req, res) => {
  const userId = req.params.id;
  try {
    const [result] = await db.query("DELETE FROM user WHERE id = ?", [userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "ไม่พบผู้ใช้ที่ต้องการลบ" });
    }
    res.status(200).json({ message: "ลบข้อมูลผู้ใช้สำเร็จ" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

app.post("/edit-user/:id", async (req, res) => {
  const userId = req.params.id;
  const { email, password, status, dep } = req.body;
  try {
    const [result] = await db.query(
      "UPDATE user SET email = ?, password = ?, status = ?, dep = ? WHERE id = ?",
      [email, password, status, dep, userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "ไม่พบผู้ใช้ที่ต้องการแก้ไข" });
    }
    res.status(200).json({ message: "แก้ไขข้อมูลผู้ใช้สำเร็จ" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

app.post("/insert", async (req, res) => {
  const { email, password, status, dep } = req.body;
  const [result] = await db.query(
    "INSERT INTO user (email, password, status, dep) VALUES (?, ?, ?, ?)",
    [email, password, status, dep]
  );
  res.status(200).json({ status: "ok", result });
});

app.post("/login", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM user WHERE email = ? AND password = ?",
      [req.body.email, req.body.password]
    );
    if (rows.length === 0) {
      return res
        .status(401)
        .json({ status: "error", message: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" });
    }
    const user = rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.status(200).json({ status: "ok", data: rows, token });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// ✅ ต้องมี token ถึงจะเข้าถึงได้
app.get("/", authenticateToken, async (req, res) => {
  const [rows] = await db.query("SELECT * FROM user");
  res.json(rows);
});

// Query test
app.get("/list", (req, res) => {
  res.send({ data: req.query.fname, status: true });
});

// Start server
app.listen(port, () => {
  console.log(`✅ Server listening on http://localhost:${port}`);
});
