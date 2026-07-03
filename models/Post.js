const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: [true, "userId là bắt buộc"],
  },
  content: {
    type: String,
    required: [true, "content là bắt buộc"],
  },
  createdAt: {
    type: Date,
    default: Date.now, // mặc định là thời gian tạo
  },
  updatedAt: {
    type: Date,
    default: Date.now, // mặc định là thời gian tạo, cập nhật lại mỗi lần sửa
  },
});

module.exports = mongoose.model("Post", postSchema);
