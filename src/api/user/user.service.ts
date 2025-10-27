import { Op } from 'sequelize';
import db from '../../db';
import { UserCreationAttributes, UserAttributes } from '../../types';
import logger from '../../utils/winston';

const { User } = db;

/**
 * 创建新用户
 * @param userData - 用户数据
 * @returns 创建的用户对象
 */
export const createUser = async (
  userData: UserCreationAttributes
): Promise<UserAttributes> => {
  try {
    logger.debug('开始创建用户', {
      username: userData.username,
      email: userData.email,
      action: 'CREATE_USER',
    });

    const newUser = await User.create(userData);

    logger.info('用户创建成功', {
      userId: newUser.id,
      username: newUser.username,
      action: 'CREATE_USER',
    });

    return newUser.toJSON() as UserAttributes;
  } catch (error: any) {
    logger.error('创建用户失败', {
      username: userData.username,
      error: error.message,
      stack: error.stack,
      action: 'CREATE_USER',
    });
    throw new Error('创建用户失败，请检查您的输入。');
  }
};

/**
 * 根据主键 ID 查找用户
 * @param id - 用户的主键 ID
 * @returns 找到的用户对象，如果未找到则返回 null
 */
export const findUserById = async (id: number): Promise<UserAttributes | null> => {
  const user = await User.findByPk(id);
  return user ? (user.toJSON() as UserAttributes) : null;
};

/**
 * 根据用户名或邮箱查找用户（用于登录）
 * @param identifier - 用户名或邮箱地址
 * @returns 找到的用户对象（包含密码哈希），用于登录验证
 */
export const findUserForLogin = async (
  identifier: string
): Promise<UserAttributes | null> => {
  const user = await User.scope('withPassword').findOne({
    where: {
      [Op.or]: [{ username: identifier }, { email: identifier }],
    },
  });
  return user ? (user.toJSON() as UserAttributes) : null;
};

/**
 * 获取用户列表，支持分页
 * @param options - 查询选项，例如 { limit, offset }
 * @returns 用户总数和当前页的用户列表
 */
export const findAllUsers = async (options: {
  limit?: number;
  offset?: number;
}): Promise<{ count: number; rows: UserAttributes[] }> => {
  const { limit = 10, offset = 0 } = options;
  const result = await User.findAndCountAll({
    limit,
    offset,
    order: [['createdAt', 'DESC']], // 按创建时间降序排序
  });

  return {
    count: result.count,
    rows: result.rows.map((user: any) => user.toJSON() as UserAttributes),
  };
};

/**
 * 更新指定 ID 的用户信息
 * @param id - 要更新的用户的主键 ID
 * @param updateData - 包含要更新的字段的对象
 * @returns 更新后的用户对象，如果用户不存在则返回 null
 */
export const updateUser = async (
  id: number,
  updateData: Partial<UserAttributes>
): Promise<UserAttributes | null> => {
  const user = await User.findByPk(id);
  if (!user) {
    return null;
  }
  // 更新用户信息，会自动触发 beforeUpdate 钩子（如果密码被修改）
  await user.update(updateData);
  return user.toJSON() as UserAttributes;
};

/**
 * 删除（软删除）指定 ID 的用户
 * @param id - 要删除的用户的主键 ID
 * @returns 如果成功删除返回 true，如果用户不存在返回 false
 */
export const deleteUser = async (id: number): Promise<boolean> => {
  const user = await User.findByPk(id);
  if (!user) {
    return false;
  }
  // 由于模型中设置了 paranoid: true，这将执行软删除
  await user.destroy();
  return true;
};
