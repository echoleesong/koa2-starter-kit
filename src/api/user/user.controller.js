// src/api/user/user.controller.js
"use strict";

const userService = require("./user.service");

/**
 * Controller: 创建新用户
 */
const createUser = async (ctx) => {
  try {
    // 1. 从请求体中获取数据
    const userData = ctx.request.body;

    // 可以在这里增加参数校验层，例如使用 Joi 或 a-rule-engine

    // 2. 调用 service 层来创建用户
    const newUser = await userService.createUser(userData);

    // 3. 设置成功的响应
    ctx.status = 201; // 201 Created
    ctx.body = {
      code: 201,
      message: "用户创建成功",
      data: newUser,
    };
  } catch (error) {
    // 4. 处理 service 层抛出的错误
    ctx.status = 400; // 400 Bad Request
    ctx.body = {
      code: 400,
      message: error.message || "创建用户失败",
    };
  }
};

/**
 * Controller: 获取用户列表（分页）
 */
const listUsers = async (ctx) => {
  try {
    // 从查询参数中获取分页信息，并设置默认值
    const page = parseInt(ctx.query.page, 10) || 1;
    const limit = parseInt(ctx.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const { count, rows } = await userService.findAllUsers({ limit, offset });

    ctx.body = {
      code: 200,
      message: "查询成功",
      data: {
        total: count,
        page,
        limit,
        users: rows,
      },
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "查询用户列表失败",
    };
  }
};

/**
 * Controller: 根据 ID 获取单个用户
 */
const getUserById = async (ctx) => {
  try {
    const { id } = ctx.params;
    const user = await userService.findUserById(id);

    if (user) {
      ctx.body = { code: 200, message: "查询成功", data: user };
    } else {
      ctx.status = 404;
      ctx.body = { code: 404, message: "用户不存在" };
    }
  } catch (error) {
    ctx.status = 500;
    ctx.body = { code: 500, message: "查询用户失败" };
  }
};

/**
 * Controller: 根据 ID 更新用户信息
 */
const updateUserById = async (ctx) => {
  try {
    const { id } = ctx.params;
    const updateData = ctx.request.body;

    // 不允许通过此接口更新密码
    if (updateData.password) {
      delete updateData.password;
    }

    const updatedUser = await userService.updateUser(id, updateData);

    if (updatedUser) {
      ctx.body = { code: 200, message: "更新成功", data: updatedUser };
    } else {
      ctx.status = 404;
      ctx.body = { code: 404, message: "用户不存在" };
    }
  } catch (error) {
    ctx.status = 500;
    ctx.body = { code: 500, message: "更新用户失败" };
  }
};

/**
 * Controller: 根据 ID 删除用户
 */
const deleteUserById = async (ctx) => {
  try {
    const { id } = ctx.params;
    const success = await userService.deleteUser(id);

    if (success) {
      ctx.status = 204; // 204 No Content，表示成功处理，但响应体为空
    } else {
      ctx.status = 404;
      ctx.body = { code: 404, message: "用户不存在" };
    }
  } catch (error) {
    ctx.status = 500;
    ctx.body = { code: 500, message: "删除用户失败" };
  }
};

module.exports = {
  createUser,
  listUsers,
  getUserById,
  updateUserById,
  deleteUserById,
};
