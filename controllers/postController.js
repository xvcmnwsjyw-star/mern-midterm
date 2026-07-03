const Post = require("../models/Post");

// POST /posts?apiKey=...  (3đ)
// Body: { userId, content } - cả hai đều bắt buộc
// createdAt / updatedAt tự động lấy thời gian hiện tại
// Yêu cầu apiKey hợp lệ (đã được verifyApiKey middleware xác thực trước đó)
const createPost = async (req, res) => {
  try {
    const { userId, content } = req.body;

    if (!userId || !content) {
      return res.status(400).json({ message: "userId và content đều là bắt buộc" });
    }

    const now = new Date();
    const post = await Post.create({
      userId,
      content,
      createdAt: now,
      updatedAt: now,
    });

    return res.status(201).json({
      message: "Tạo bài post thành công",
      data: post,
    });
  } catch (err) {
    return res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};

// PUT /posts/:id?apiKey=...  (3đ)
// Cập nhật content của bài post theo id trên params
// Yêu cầu apiKey hợp lệ, post phải tồn tại, updatedAt được cập nhật lại
const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Không tìm thấy bài post" });
    }

    if (content !== undefined) {
      post.content = content;
    }
    post.updatedAt = new Date();

    await post.save();

    return res.status(200).json({
      message: "Cập nhật bài post thành công",
      data: post,
    });
  } catch (err) {
    // ObjectId sai định dạng cũng rơi vào đây -> coi như không tồn tại
    if (err.name === "CastError") {
      return res.status(404).json({ message: "Không tìm thấy bài post" });
    }
    return res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};

module.exports = { createPost, updatePost };
