const express = require("express");
const router = express.Router();
const { createPost, updatePost } = require("../controllers/postController");
const verifyApiKey = require("../middleware/verifyApiKey");

router.post("/", verifyApiKey, createPost);
router.put("/:id", verifyApiKey, updatePost);

module.exports = router;
