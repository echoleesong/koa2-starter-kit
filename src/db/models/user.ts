import { Model, DataTypes, Sequelize } from 'sequelize';
import bcrypt from 'bcrypt';
import { UserAttributes, UserCreationAttributes, UserInstance } from '../../types';

export default (sequelize: Sequelize) => {
  class User
    extends Model<UserAttributes, UserCreationAttributes>
    implements UserInstance
  {
    public id!: number;
    public uuid!: string;
    public username!: string;
    public email!: string;
    public password!: string;
    public phoneNumber?: string;
    public nickname!: string;
    public avatarUrl?: string;
    public status!: 'active' | 'inactive' | 'banned';
    public lastLoginAt?: Date;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
    public readonly deletedAt?: Date;

    // 关联方法
    static associate(_models: any) {
      // 在这里定义与其他模型的关联
    }

    // 实例方法：比较密码
    async comparePassword(password: string): Promise<boolean> {
      return bcrypt.compare(password, this.password);
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '主键ID',
      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
        comment: '用户的唯一标识UUID',
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: { notEmpty: true, len: [4, 50] },
        comment: '用户名, 用于登录',
      },
      email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
        comment: '电子邮箱, 用于找回密码等',
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: '加密后的密码哈希',
      },
      phoneNumber: {
        type: DataTypes.STRING(20),
        field: 'phone_number', // 数据库字段映射（蛇形命名）
        unique: true,
        comment: '手机号码',
      },
      nickname: {
        type: DataTypes.STRING(80),
        allowNull: false,
        defaultValue: '',
        comment: '用户昵称',
      },
      avatarUrl: {
        type: DataTypes.STRING,
        field: 'avatar_url', // 数据库字段映射（蛇形命名）
        defaultValue: '',
        comment: '用户头像URL',
      },
      status: {
        type: DataTypes.ENUM('active', 'inactive', 'banned'),
        allowNull: false,
        defaultValue: 'active',
        comment: '用户状态: active-启用, inactive-禁用, banned-封禁',
      },
      lastLoginAt: {
        type: DataTypes.DATE,
        field: 'last_login_at', // 数据库字段映射（蛇形命名）
        comment: '最后登录时间',
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      paranoid: true,
      timestamps: true,
      underscored: true, // 自动将驼峰命名转换为蛇形命名
      hooks: {
        beforeCreate: async (user: User) => {
          if (user.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
          }
        },
        beforeUpdate: async (user: User) => {
          if (user.changed('password')) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
          }
        },
      },
      defaultScope: {
        attributes: { exclude: ['password'] },
      },
      scopes: {
        withPassword: {
          attributes: { include: ['password'] },
        },
      },
      indexes: [
        { name: 'uk_username', unique: true, fields: ['username'] },
        { name: 'uk_email', unique: true, fields: ['email'] },
      ],
    }
  );

  return User;
};
