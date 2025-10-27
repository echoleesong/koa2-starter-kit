'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '主键ID',
      },
      uuid: {
        type: Sequelize.UUID,
        unique: true,
        comment: '用户的唯一标识UUID',
      },
      username: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
        comment: '用户名, 用于登录',
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
        comment: '电子邮箱, 用于找回密码等',
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false,
        comment: '加密后的密码哈希',
      },
      phone_number: {
        type: Sequelize.STRING(20),
        unique: true,
        comment: '手机号码',
      },
      nickname: {
        type: Sequelize.STRING(80),
        allowNull: false,
        defaultValue: '',
        comment: '用户昵称',
      },
      avatar_url: {
        type: Sequelize.STRING,
        defaultValue: '',
        comment: '用户头像URL',
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'banned'),
        allowNull: false,
        defaultValue: 'active',
        comment: '用户状态: active-启用, inactive-禁用, banned-封禁',
      },
      last_login_at: {
        type: Sequelize.DATE,
        comment: '最后登录时间',
      },
      // 时间戳字段（使用蛇形命名）
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      // 软删除字段
      deleted_at: {
        type: Sequelize.DATE,
      },
    });

    // 单独创建索引，确保兼容性
    await queryInterface.addIndex('users', ['username'], {
      name: 'uk_username',
      unique: true,
    });
    await queryInterface.addIndex('users', ['email'], {
      name: 'uk_email',
      unique: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('users');
  },
};
