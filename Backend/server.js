const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const pool = require('./db');
const bcrypt = require('bcrypt');
const app = express();
const PORT = process.env.PORT || 3001;
const multer = require('multer');
const path = require('path');
const { sendWelcomeEmail } = require('./email');

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({ message: 'Hello from the Alignbox Chat Backend!' });
});

app.post('/api/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const [result] = await pool.query(
      'INSERT INTO users (username, email, password, verification_code, is_verified) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, verificationCode, false]
    );

    sendWelcomeEmail(email, verificationCode);

    res.status(201).json({
      message: 'User created successfully! Please check your email for a verification code.',
      userId: result.insertId
    });

  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username or email already exists.' });
    }
    console.error('Signup Error:', error);
    res.status(500).json({ message: 'An error occurred during signup.' });
  }
});

app.post('/api/verify', async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ message: 'Email and verification code are required.' });
    }

    const [userRows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (userRows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const user = userRows[0];

    if (user.verification_code === code && !user.is_verified) {
      await pool.query('UPDATE users SET is_verified = TRUE, verification_code = NULL WHERE id = ?', [user.id]);
      return res.status(200).json({ message: 'Email verified successfully! You can now log in.' });
    } else if (user.is_verified) {
      return res.status(400).json({ message: 'Email is already verified.' });
    } else {
      return res.status(400).json({ message: 'Invalid verification code.' });
    }
  } catch (error) {
    console.error('Verification Error:', error);
    res.status(500).json({ message: 'An error occurred during verification.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [userRows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (userRows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = userRows[0];

    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.status(200).json({
      message: 'Login successful!',
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'An error occurred during login.' });
  }
});

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

app.post('/api/rooms', async (req, res) => {
  try {
    const { created_by_user_id } = req.body;

    if (!created_by_user_id) {
      return res.status(400).json({ message: 'User ID is required to create a room.' });
    }

    const room_code = generateRoomCode();

    const [result] = await pool.query(
      'INSERT INTO chatrooms (room_code, created_by_user_id) VALUES (?, ?)',
      [room_code, created_by_user_id]
    );

    res.status(201).json({
      message: 'Chatroom created successfully!',
      roomId: result.insertId,
      roomCode: room_code
    });

  } catch (error) {
    console.error('Create Room Error:', error);
    res.status(500).json({ message: 'An error occurred while creating the chatroom.' });
  }
});

app.get('/api/rooms/:roomCode', async (req, res) => {
  try {
    const { roomCode } = req.params;

    const [rows] = await pool.query(
      'SELECT * FROM chatrooms WHERE room_code = ?',
      [roomCode]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Chatroom not found.' });
    }

    const room = rows[0];
    res.status(200).json(room);

  } catch (error) {
    console.error('Join Room Error:', error);
    res.status(500).json({ message: 'An error occurred while fetching the chatroom.' });
  }
});

app.get('/api/rooms/:roomCode/messages', async (req, res) => {
  try {
    const { roomCode } = req.params;

    const [roomRows] = await pool.query('SELECT id FROM chatrooms WHERE room_code = ?', [roomCode]);
    if (roomRows.length === 0) {
      return res.status(404).json({ message: 'Chatroom not found.' });
    }
    const roomId = roomRows[0].id;

    const [messages] = await pool.query(`
      SELECT
        m.id,
        m.message_text,
        m.attachment_url,
        m.created_at,
        CASE
          WHEN m.is_anonymous = TRUE THEN 'Anonymous'
          ELSE u.username
        END AS sender_username
      FROM messages m
      LEFT JOIN users u ON m.user_id = u.id
      WHERE m.room_id = ?
      ORDER BY m.created_at ASC
    `, [roomId]);

    res.status(200).json(messages);

  } catch (error) {
    console.error('Get Messages Error:', error);
    res.status(500).json({ message: 'An error occurred while fetching messages.' });
  }
});

app.post('/api/rooms/:roomCode/messages', async (req, res) => {
  try {
    const { roomCode } = req.params;
    const { user_id, message_text, is_anonymous } = req.body;

    if (!user_id || !message_text) {
      return res.status(400).json({ message: 'User ID and message text are required.' });
    }

    const [roomRows] = await pool.query('SELECT id FROM chatrooms WHERE room_code = ?', [roomCode]);
    if (roomRows.length === 0) {
      return res.status(404).json({ message: 'Chatroom not found.' });
    }
    const room_id = roomRows[0].id;

    const [result] = await pool.query(
      'INSERT INTO messages (room_id, user_id, message_text, is_anonymous) VALUES (?, ?, ?, ?)',
      [room_id, user_id, message_text, is_anonymous || false]
    );

    res.status(201).json({ message: 'Message posted successfully!', messageId: result.insertId });

  } catch (error) {
    console.error('Post Message Error:', error);
    res.status(500).json({ message: 'An error occurred while posting the message.' });
  }
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

app.post('/api/upload', upload.single('attachment'), async (req, res) => {
    try {
        const { room_id, user_id } = req.body;
        const is_anonymous = req.body.is_anonymous === 'true';
        const file = req.file;

        if (!file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }

        const attachment_url = `/uploads/${file.filename}`;

        const [result] = await pool.query(
            'INSERT INTO messages (room_id, user_id, attachment_url, is_anonymous) VALUES (?, ?, ?, ?)',
            [room_id, user_id, attachment_url, is_anonymous]
        );

        res.status(201).json({
            message: 'File uploaded successfully!',
            messageId: result.insertId,
            filePath: attachment_url
        });

    } catch (error) {
        console.error('File Upload Error:', error);
        res.status(500).json({ message: 'An error occurred during file upload.' });
    }
});

app.listen(PORT, () => {
  console.log(` Server is running on http://localhost:${PORT}`);
});