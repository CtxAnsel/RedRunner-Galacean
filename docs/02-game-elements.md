# RedRunner 游戏元素信息收集

## 1. 角色元素

### 1.1 主角色 (RedCharacter)

**基本属性：**
| 属性 | 默认值 | 说明 |
|------|--------|------|
| MaxRunSpeed | 8.0 | 最大奔跑速度 |
| RunSmoothTime | 5.0 | 速度平滑时间 |
| RunSpeed | 5.0 | 基础奔跑速度 |
| WalkSpeed | 1.75 | 行走速度 |
| JumpStrength | 10.0 | 跳跃力度 |
| RollForce | 10.0 | 翻滚力度 |

**组件依赖：**
- Rigidbody2D: 物理模拟
- Collider2D: 碰撞检测
- Animator: 动画控制
- Skeleton: 死亡布娃娃效果
- GroundCheck: 地面检测
- AudioSource x3: 主音效、脚步、跳跃/着地

**粒子系统：**
- RunParticleSystem: 奔跑时的尘土效果
- JumpParticleSystem: 跳跃/着地时的效果
- WaterParticleSystem: 落水效果
- BloodParticleSystem: 死亡血液效果

**动画状态：**
- Idle: 待机
- Run: 奔跑
- Jump: 跳跃
- Fall: 下落
- Land: 着地
- Dead: 死亡
- Roll: 翻滚
- Guard: 防御
- Attack: 攻击

### 1.2 骨骼系统 (Skeleton)

**骨骼部件：**
- Body: 身体（主刚体）
- RightFoot / LeftFoot: 右脚/左脚
- RightHand / LeftHand: 右手/左手
- RightArm / LeftArm: 右臂/左臂
- RightEye / LeftEye: 右眼/左眼

## 2. 敌人元素

### 2.1 尖刺 (Spike)

**预制体：** `Spike Up.prefab`

**行为：**
- 静态障碍物
- 角色从上方接触时触发死亡
- 死亡时播放血液粒子效果
- 使用 FixedJoint2D 将角色固定在尖刺上

**组件：**
- Collider2D: 碰撞检测
- FixedJoint2D: 固定关节

### 2.2 水 (Water)

**预制体：** `Water.prefab`

**行为：**
- 使用触发器检测
- 角色进入时触发死亡
- 播放水花粒子效果
- 播放水花音效

**组件：**
- Collider2D (IsTrigger): 触发器检测

### 2.3 锯子 (Saw)

**预制体变体：**
- `Saw.prefab`: 基础锯子
- `Saw 1.prefab`: 变体1
- `Saw 512.prefab`: 大型锯子
- `Saw 512 With Circle.prefab`: 带圆形轨道的锯子
- `Saw with circle.prefab`: 带圆形轨道
- `Saw Semicircular Left.prefab`: 半圆形左
- `Saw Semicircular Right.prefab`: 半圆形右

**行为：**
- 旋转动画
- 接触即死
- 可沿路径移动

### 2.4 锤子 (Mace)

**预制体：**
- `Mace.prefab`: 标准锤子
- `Mace 256.prefab`: 256像素版本

**行为：**
- 沿预定义路径移动
- 接触即死
- 播放撞击音效

**组件：**
- PathFollower: 路径跟随
- PathDefinition: 路径定义

### 2.5 眼睛 (Eye)

**行为：**
- 追踪角色
- 视觉效果元素

## 3. 收集物元素

### 3.1 金币 (Coin)

**预制体：**
- `Coin.prefab`: 标准金币（触发器）
- `Coin Rigidbody2D.prefab`: 物理金币

**行为：**
- 角色接触时收集
- 播放收集动画
- 播放粒子效果
- 播放音效
- 增加金币计数

**组件：**
- SpriteRenderer: 精灵渲染
- Collider2D: 碰撞/触发检测
- Animator: 动画控制
- ParticleSystem: 收集粒子

**动画：**
- Idle: 旋转动画
- Collect: 收集动画

### 3.2 宝箱 (Chest)

**预制体：**
- `Chest.prefab`: 小宝箱
- `Chest Big.prefab`: 大宝箱
- `Chest Big Blue.prefab`: 蓝色大宝箱

**行为：**
- 角色接触时打开
- 释放多个金币
- 播放开启动画
- 播放音效

## 4. 地形元素

### 4.1 地形块 (Block)

**基类属性：**
| 属性 | 说明 |
|------|------|
| Width | 块宽度 |
| Probability | 生成概率权重 |

**预制体列表：**
- `Start.prefab`: 起始块
- `Middle.prefab` ~ `Middle_15.prefab`: 中间块（16种变体）

**块类型：**
- StartBlocks: 游戏开始时生成
- MiddleBlocks: 主要游戏区域
- EndBlocks: 游戏结束区域

### 4.2 背景块 (BackgroundBlock)

**属性：**
| 属性 | 说明 |
|------|------|
| MinWidth | 最小宽度 |
| MaxWidth | 最大宽度 |
| Width | 实际宽度 |

**背景层 (BackgroundLayer)：**
- 多层视差背景
- 每层有不同的移动速度
- 支持随机生成

### 4.3 地面 (Ground)

**预制体目录：** `Prefabs/Grounds/`

**特性：**
- 使用 "Ground" 标签
- 使用 "Ground" 层
- 支持物理碰撞

## 5. UI 元素

### 5.1 屏幕 (Screens)

**LoadingScreen (加载屏幕)：**
- 显示加载动画
- 游戏启动时显示

**StartScreen (开始屏幕)：**
- 游戏标题
- 开始按钮
- 设置按钮
- 社交分享按钮

**InGameScreen (游戏中屏幕)：**
- 当前分数显示
- 金币数量显示
- 暂停按钮

**PauseScreen (暂停屏幕)：**
- 继续按钮
- 重新开始按钮
- 主菜单按钮
- 音效开关

**EndScreen (结束屏幕)：**
- 最终分数
- 最高分
- 金币数量
- 重新开始按钮
- 分享按钮

### 5.2 UI 组件

**UIScreen：**
- Animator: 显示/隐藏动画
- CanvasGroup: 交互控制
- ScreenInfo: 屏幕类型枚举

**UIButton：**
- 点击音效
- 悬停效果

**UIText 变体：**
- UIScoreText: 当前分数
- UIHighScoreText: 最高分
- UILastScoreText: 上次分数
- UICoinText: 金币数量

**UICoinImage：**
- 金币图标显示

**UISoundButton：**
- 音效开关按钮
- 状态图标切换

**UIShareButtons：**
- Twitter 分享
- Facebook 分享
- Google+ 分享

### 5.3 光标

**光标纹理：**
- m_CursorDefaultTexture: 默认光标
- m_CursorClickTexture: 点击光标

**光标行为：**
- 自动隐藏（3秒无操作）
- 移动时显示
- 点击时切换样式

## 6. 音频元素

### 6.1 背景音乐

**音乐剪辑：**
- m_MusicClip: 主背景音乐

### 6.2 音效

| 音效 | 说明 |
|------|------|
| m_CoinSound | 金币收集 |
| m_ChestSound | 宝箱开启 |
| m_WaterSplashSound | 水花溅起 |
| m_SpikeSound | 尖刺刺中 |
| m_GroundedSounds[] | 着地音效（多个） |
| m_JumpSound | 跳跃音效 |
| m_FootstepSounds[] | 脚步音效（多个） |
| m_MaceSlamSound | 锤子撞击 |
| m_ButtonClickSound | 按钮点击 |

### 6.3 音频源配置

| 音频源 | 用途 |
|--------|------|
| MusicAudioSource | 背景音乐（循环） |
| SoundAudioSource | 通用音效 |
| CoinAudioSource | 金币/宝箱音效 |
| DieAudioSource | 死亡相关音效 |
| MaceSlamAudioSource | 锤子音效 |
| UIAudioSource | UI 音效 |

## 7. 粒子系统

### 7.1 角色粒子

| 粒子系统 | 说明 |
|----------|------|
| RunParticleSystem | 奔跑尘土 |
| JumpParticleSystem | 跳跃/着地效果 |
| WaterParticleSystem | 落水水花 |
| BloodParticleSystem | 死亡血液 |

### 7.2 收集物粒子

| 粒子系统 | 说明 |
|----------|------|
| Coin ParticleSystem | 金币收集闪光 |

## 8. 精灵资源

### 8.1 角色精灵

**目录：** `Sprites/RedRunner/Characters/`

**内容：**
- 角色各部位精灵
- 动画帧序列

### 8.2 敌人精灵

**目录：** `Sprites/RedRunner/Enemies/`

**内容：**
- 锯子精灵
- 尖刺精灵
- 锤子精灵
- 水面精灵

### 8.3 环境精灵

**目录：** `Sprites/RedRunner/Environment/`

**内容：**
- 地面瓦片
- 平台精灵
- 装饰元素

### 8.4 背景精灵

**目录：** `Sprites/RedRunner/Background/`

**内容：**
- 多层背景图
- 云朵
- 山脉
- 树木

### 8.5 UI 精灵

**目录：** `Sprites/RedRunner/GUI/`

**内容：**
- 按钮精灵
- 图标精灵
- 面板背景

### 8.6 收集物精灵

**目录：**
- `Sprites/RedRunner/Coin/`: 金币精灵
- `Sprites/RedRunner/Chest/`: 宝箱精灵

## 9. 动画资源

### 9.1 角色动画

**目录：** `Animations/Characters/`

**动画剪辑：**
- Idle
- Run
- Jump
- Fall
- Land
- Dead
- Roll
- Guard
- Attack 系列

### 9.2 收集物动画

**目录：**
- `Animations/Coin/`: 金币旋转、收集
- `Animations/Chest/`: 宝箱开启
- `Animations/Chest Big/`: 大宝箱
- `Animations/Chest Big Blue/`: 蓝色大宝箱

### 9.3 敌人动画

**目录：**
- `Animations/Mace/`: 锤子动画
- `Animations/Water/`: 水面波动

### 9.4 UI 动画

**目录：**
- `Animations/Screens/`: 屏幕显示/隐藏
- `Animations/UI/`: UI 元素动画
- `Animations/Loading/`: 加载动画

## 10. 物理材质

### 10.1 2D 物理材质

**目录：** `Physics Materials 2D/`

**材质类型：**
- 地面材质（摩擦力、弹性）
- 角色材质
- 敌人材质

## 11. 配置参数

### 11.1 地形生成配置 (TerrainGenerationSettings)

| 参数 | 说明 |
|------|------|
| StartBlocks[] | 起始块数组 |
| StartBlocksCount | 起始块数量 |
| MiddleBlocks[] | 中间块数组 |
| MiddleBlocksCount | 中间块数量 |
| EndBlocks[] | 结束块数组 |
| EndBlocksCount | 结束块数量 |
| BackgroundLayers[] | 背景层配置 |
| LevelLength | 关卡长度（0为无限） |

### 11.2 相机配置

| 参数 | 说明 |
|------|------|
| MinY | 最小 Y 位置 |
| MinX | 最小 X 位置 |
| Speed | 跟随速度 |
| FastMoveSpeed | 快速移动速度 |

### 11.3 相机震动配置

| 参数 | 说明 |
|------|------|
| MoveSpeed | 移动速度 |
| SnapDistance | 吸附距离 |
| Intensity | 震动强度 |
| Shakes | 震动次数 |
| Speed | 震动速度 |

## 12. 存档数据

### 12.1 持久化数据

| 键名 | 类型 | 说明 |
|------|------|------|
| coin | int | 金币总数 |
| lastScore | float | 上次分数 |
| highScore | float | 最高分 |
| audioEnabled | bool | 音频开关 |

## 13. 输入映射

### 13.1 游戏输入

| 输入名称 | 说明 |
|----------|------|
| Horizontal | 水平移动轴 |
| Jump | 跳跃按钮 |
| Guard | 防御按钮 |
| Fire | 攻击按钮 |
| Roll | 翻滚按钮 |
| Cancel | 暂停按钮 |

## 14. 标签和层

### 14.1 标签 (Tags)

| 标签 | 用途 |
|------|------|
| Ground | 地面检测 |
| Player | 玩家角色 |
| Enemy | 敌人 |
| Collectable | 收集物 |

### 14.2 层 (Layers)

| 层名 | 用途 |
|------|------|
| Ground | 地面物理层 |
| Player | 玩家物理层 |
| Enemy | 敌人物理层 |

## 15. 总结

RedRunner 游戏包含以下主要元素：
- 1 个可控角色（带骨骼系统）
- 5 种敌人类型
- 3 种收集物类型
- 17 种地形块变体
- 5 个 UI 屏幕
- 10+ 种音效
- 多层视差背景
- 完整的粒子效果系统

这些元素将在 Galacean 重构中被逐一实现。
