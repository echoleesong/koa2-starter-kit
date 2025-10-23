// src/api/user/user.service.js
"use strict";

const { User, sequelize } = require("../../db");
const { Op } = require("sequelize"); // 导入 Sequelize 操作符，用于复杂查询

/**
 * 创建一个新用户。
 * @param {object} userData - 包含新用户信息的对象 (e.g., { username, email, password })。
 * @returns {Promise<object>} 返回创建的用户对象 (不含密码)。
 */
const createUser = async (userData) => {
  try {
    const newUser = await User.create(userData);
    return newUser;
  } catch (error) {
    // 可以进行更详细的错误处理，例如处理唯一键冲突
    console.error("创建用户时出错:", error);
    throw new Error("创建用户失败，请检查您的输入。");
  }
};

/**
 * 根据主键 ID 查找用户。
 * @param {number} id - 用户的主键 ID。
 * @returns {Promise<object|null>} 返回找到的用户对象，如果未找到则返回 null。
 */
const findUserById = async (id) => {
  const user = await User.findByPk(id);
  return user;
};

/**
 * 根据用户名或邮箱查找用户。
 * @param {string} identifier - 用户名或邮箱地址。
 * @returns {Promise<object|null>} 返回找到的用户对象（包含密码哈希），用于登录验证。
 */
const findUserForLogin = async (identifier) => {
  const user = await User.scope("withPassword").findOne({
    where: {
      [Op.or]: [{ username: identifier }, { email: identifier }],
    },
  });
  return user;
};

/**
 * 获取用户列表，支持分页。
 * @param {object} options - 查询选项，例如 { limit, offset }。
 * @returns {Promise<{count: number, rows: object[]}>} 返回用户总数和当前页的用户列表。
 */
const findAllUsers = async (options = {}) => {
  const { limit = 10, offset = 0 } = options;
  const result = await User.findAndCountAll({
    limit,
    offset,
    order: [["createdAt", "DESC"]], // 按创建时间降序排序
  });
  return result;
};

/**
 * 更新指定 ID 的用户信息。
 * @param {number} id - 要更新的用户的主键 ID。
 * @param {object} updateData - 包含要更新的字段的对象。
 * @returns {Promise<object|null>} 返回更新后的用户对象，如果用户不存在则返回 null。
 */
const updateUser = async (id, updateData) => {
  const user = await User.findByPk(id);
  if (!user) {
    return null; // 或者可以抛出一个 "Not Found" 错误
  }
  // 更新用户信息，会自动触发 beforeUpdate 钩子（如果密码被修改）
  await user.update(updateData);
  return user;
};

/**
 * 删除（软删除）指定 ID 的用户。
 * @param {number} id - 要删除的用户的主键 ID。
 * @returns {Promise<boolean>} 如果成功删除返回 true，如果用户不存在返回 false。
 */
const deleteUser = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    return false;
  }
  // 由于模型中设置了 paranoid: true，这将执行软删除
  await user.destroy();
  return true;
};

module.exports = {
  createUser,
  findUserById,
  findUserForLogin,
  findAllUsers,
  updateUser,
  deleteUser,
};
