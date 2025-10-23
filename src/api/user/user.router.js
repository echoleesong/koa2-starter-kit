// src/api/user/user.router.js
"use strict";

const Router = require("koa-router");
const userController = require("./user.controller");

const router = new Router({ prefix: "/users" });

// POST /users - 创建新用户
router.post("/", userController.createUser);

// GET /users - 获取用户列表（支持分页 ?page=1&limit=10）
router.get("/", userController.listUsers);

// GET /users/:id - 获取单个用户
router.get("/:id", userController.getUserById);

// PATCH /users/:id - 更新单个用户（使用 PATCH 表示部分更新）
router.patch("/:id", userController.updateUserById);

// DELETE /users/:id - 删除单个用户
router.delete("/:id", userController.deleteUserById);

module.exports = router;
