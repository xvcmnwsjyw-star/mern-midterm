const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { buildApiKey } = require("../utils/apiKey");

// POST /users/register  (2đ)
// Body: { userName, email, password } - tất cả bắt buộc, email duy nhất
const register = async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    if (!userName || !email || !password) {
      return res.status(400).json({
        message: "userName, email và password đều là bắt buộc",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: "email đã được sử dụng" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      userName,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "Đăng ký thành công",
      data: {
        _id: newUser._id,
        userName: newUser.userName,
        email: newUser.email,
      },
    });
  } catch (err) {
    // Bắt luôn lỗi trùng email do race-condition (unique index ở DB)
    if (err.code === 11000) {
      return res.status(409).json({ message: "email đã được sử dụng" });
    }
    return res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};

// POST /users/login  (2đ)
// Body: { email, password }
// Trả về apiKey mới, và ghi đè apiKey cũ của user (mỗi lần login apiKey đều đổi)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email và password đều là bắt buộc" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "email hoặc password không đúng" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "email hoặc password không đúng" });
    }

    const apiKey = buildApiKey(user._id.toString(), user.email);
    user.apiKey = apiKey; // apiKey cũ (nếu có) sẽ bị vô hiệu hoá ngay lập tức
    await user.save();

    return res.status(200).json({
      message: "Đăng nhập thành công",
      data: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        apiKey,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};

module.exports = { register, login };
