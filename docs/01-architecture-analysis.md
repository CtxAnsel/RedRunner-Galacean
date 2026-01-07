# RedRunner Unity3D 技术架构分析文档

## 1. 项目概述

RedRunner 是一个使用 Unity 6 (6000.2.6f2) 开发的开源 2D 横版跑酷平台游戏。玩家控制一个红色角色在程序化生成的地形上奔跑、跳跃、收集金币，同时躲避各种障碍物和敌人。

### 1.1 游戏特点
- 无尽跑酷模式
- 程序化地形生成
- 多种敌人类型（尖刺、水、锯子、锤子）
- 收集系统（金币、宝箱）
- 分数系统和存档功能
- 视差背景效果

## 2. 项目结构

```
RedRunner/
├── Assets/
│   ├── Animations/          # 动画控制器和动画剪辑
│   ├── Editor/              # Unity 编辑器扩展
│   ├── Fonts/               # 字体资源
│   ├── Materials/           # 材质
│   ├── Physics Materials 2D/ # 2D 物理材质
│   ├── Prefabs/             # 预制体
│   │   ├── Audio Manager.prefab
│   │   ├── Background Blocks/
│   │   ├── Blocks/          # 地形块
│   │   ├── Collectables/    # 收集物
│   │   ├── Enemies/         # 敌人
│   │   ├── Grounds/
│   │   └── Particles/
│   ├── Resources/           # 运行时加载资源
│   ├── SaveGameFree/        # 存档系统
│   ├── Scenes/              # 场景文件
│   │   ├── Creation.unity
│   │   └── Play.unity
│   ├── Scripts/             # 脚本代码
│   ├── Shaders/             # 着色器
│   ├── Sounds/              # 音频文件
│   ├── Sprites/             # 精灵图片
│   └── Standard Assets/     # Unity 标准资源
├── Packages/
└── ProjectSettings/
```

## 3. 核心架构设计

### 3.1 设计模式

#### 3.1.1 单例模式 (Singleton Pattern)
游戏中大量使用单例模式来管理全局状态和系统：

```
GameManager.Singleton      - 游戏状态管理
UIManager.Singleton        - UI 管理
AudioManager.Singleton     - 音频管理
TerrainGenerator.Singleton - 地形生成
CameraController.Singleton - 相机控制
```

#### 3.1.2 组件模式 (Component Pattern)
遵循 Unity 的组件化架构，每个游戏对象由多个组件组成：
- Character 需要 Rigidbody2D, Collider2D, Animator, Skeleton
- Collectable 需要 SpriteRenderer, Collider2D, Animator

#### 3.1.3 观察者模式 (Observer Pattern)
使用委托和事件进行解耦通信：
- `GameManager.OnReset` - 游戏重置事件
- `GameManager.OnScoreChanged` - 分数变化事件
- `GameManager.OnAudioEnabled` - 音频开关事件
- `GroundCheck.OnGrounded` - 着地事件
- `Skeleton.OnActiveChanged` - 骨骼激活状态变化

#### 3.1.4 属性观察模式 (Property Observer)
自定义的 `Property<T>` 类实现响应式属性：
- 自动管理回调的订阅/取消订阅
- 支持 MonoBehaviour 生命周期绑定
- 防止内存泄漏

### 3.2 核心系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                      GameManager                             │
│  - 游戏状态 (Started, Running)                               │
│  - 分数系统 (Score, HighScore, LastScore)                    │
│  - 金币系统 (Coin)                                           │
│  - 存档系统 (SaveGame)                                       │
│  - 音频控制                                                  │
└─────────────────────────────────────────────────────────────┘
           │                    │                    │
           ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   UIManager     │  │  AudioManager   │  │ TerrainGenerator│
│  - 屏幕管理      │  │  - 背景音乐      │  │  - 地形生成      │
│  - 窗口管理      │  │  - 音效播放      │  │  - 块管理        │
│  - 光标控制      │  │  - 音频源管理    │  │  - 背景层管理    │
└─────────────────┘  └─────────────────┘  └─────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────┐
│                      UI Screens                              │
│  LoadingScreen | StartScreen | InGameScreen | PauseScreen   │
│                      EndScreen                               │
└─────────────────────────────────────────────────────────────┘
```

## 4. 详细系统分析

### 4.1 GameManager (游戏管理器)

**职责：**
- 管理游戏生命周期（开始、暂停、恢复、结束）
- 管理分数系统
- 管理金币收集
- 处理存档/读档
- 控制音频开关
- 管理角色重生

**关键属性：**
```csharp
- m_MainCharacter: Character    // 主角色引用
- m_GameStarted: bool           // 游戏是否已开始
- m_GameRunning: bool           // 游戏是否正在运行
- m_Score: float                // 当前分数
- m_HighScore: float            // 最高分
- m_LastScore: float            // 上次分数
- m_Coin: Property<int>         // 金币数量（响应式）
- m_AudioEnabled: bool          // 音频是否启用
```

**关键方法：**
```csharp
- StartGame()           // 开始游戏
- StopGame()            // 暂停游戏
- ResumeGame()          // 恢复游戏
- EndGame()             // 结束游戏
- Reset()               // 重置游戏
- RespawnCharacter()    // 重生角色
- SetAudioEnabled()     // 设置音频状态
```

### 4.2 UIManager (UI管理器)

**职责：**
- 管理所有 UI 屏幕的显示/隐藏
- 处理屏幕切换逻辑
- 管理光标显示和样式
- 处理暂停菜单逻辑

**UI 屏幕类型：**
```csharp
enum UIScreenInfo {
    LOADING_SCREEN,   // 加载屏幕
    START_SCREEN,     // 开始屏幕
    END_SCREEN,       // 结束屏幕
    PAUSE_SCREEN,     // 暂停屏幕
    IN_GAME_SCREEN    // 游戏中屏幕
}
```

**关键方法：**
```csharp
- OpenScreen(UIScreen)      // 打开屏幕
- CloseScreen(UIScreen)     // 关闭屏幕
- CloseAllScreens()         // 关闭所有屏幕
- OpenWindow(UIWindow)      // 打开窗口
- CloseWindow(UIWindow)     // 关闭窗口
```

### 4.3 AudioManager (音频管理器)

**职责：**
- 播放背景音乐
- 播放各种音效
- 管理多个音频源

**音频源：**
```csharp
- m_MusicAudioSource      // 背景音乐
- m_SoundAudioSource      // 通用音效
- m_CoinAudioSource       // 金币音效
- m_DieAudioSource        // 死亡音效
- m_MaceSlamAudioSource   // 锤子音效
- m_UIAudioSource         // UI 音效
```

**音效类型：**
- 金币收集音效
- 宝箱开启音效
- 水花溅起音效
- 尖刺刺中音效
- 跳跃音效
- 脚步音效
- 着地音效
- 按钮点击音效

### 4.4 TerrainGenerator (地形生成器)

**职责：**
- 程序化生成游戏地形
- 管理地形块的创建和销毁
- 管理背景层的视差效果

**地形块类型：**
```csharp
- StartBlocks[]    // 起始块
- MiddleBlocks[]   // 中间块
- EndBlocks[]      // 结束块
```

**关键参数：**
```csharp
- m_DestroyRange: float           // 销毁范围
- m_GenerateRange: float          // 生成范围
- m_BackgroundGenerateRange: float // 背景生成范围
```

**生成算法：**
1. 根据角色位置判断是否需要生成新块
2. 使用概率权重选择块类型
3. 按顺序生成：起始块 → 中间块 → 结束块
4. 定期清理超出范围的旧块

### 4.5 Character System (角色系统)

**类层次结构：**
```
Character (抽象基类)
    └── RedCharacter (具体实现)
```

**Character 抽象属性：**
```csharp
- MaxRunSpeed: float          // 最大奔跑速度
- RunSmoothTime: float        // 速度平滑时间
- RunSpeed: float             // 奔跑速度
- WalkSpeed: float            // 行走速度
- JumpStrength: float         // 跳跃力度
- Speed: Vector2              // 当前速度
- IsDead: Property<bool>      // 是否死亡（响应式）
- GroundCheck: GroundCheck    // 地面检测组件
- Rigidbody2D                 // 刚体组件
- Collider2D                  // 碰撞器组件
- Animator                    // 动画控制器
- Skeleton                    // 骨骼系统
```

**角色行为：**
```csharp
- Move(float horizontalAxis)  // 移动
- Jump()                      // 跳跃
- Die()                       // 死亡
- Die(bool blood)             // 死亡（带血液效果）
- Reset()                     // 重置状态
- EmitRunParticle()           // 发射奔跑粒子
```

**Skeleton (骨骼系统)：**
用于角色死亡时的布娃娃效果：
- Body, RightFoot, LeftFoot
- RightHand, LeftHand
- RightArm, LeftArm
- LeftEye, RightEye

### 4.6 Enemy System (敌人系统)

**类层次结构：**
```
Enemy (抽象基类)
    ├── Spike (尖刺)
    ├── Water (水)
    ├── Saw (锯子)
    ├── Mace (锤子)
    └── Eye (眼睛)
```

**敌人行为：**
- Spike: 角色从上方接触时触发死亡，带血液效果
- Water: 角色进入触发器时触发死亡，带水花效果
- Saw: 旋转锯子，接触即死
- Mace: 沿路径移动的锤子

### 4.7 Collectable System (收集物系统)

**类层次结构：**
```
Collectable (抽象基类)
    ├── Coin (金币)
    ├── CoinRigidbody2D (物理金币)
    └── Chest (宝箱)
```

**收集行为：**
- 触发收集动画
- 播放粒子效果
- 播放音效
- 增加金币计数
- 销毁收集物

### 4.8 Camera System (相机系统)

**CameraController：**
- 跟随角色移动
- 支持快速移动模式
- 视差效果回调

**CameraControl：**
- 相机移动动画
- 相机震动效果
- 主轴和震动轴分离

## 5. 数据流

### 5.1 游戏启动流程
```
1. GameManager.Awake()
   └── 加载存档数据 (coin, audioEnabled, lastScore, highScore)
2. GameManager.Start()
   └── 初始化 UI
3. UIManager.Init()
   └── 显示 LoadingScreen
4. 等待 3 秒
5. 显示 StartScreen
6. 用户点击开始
7. GameManager.StartGame()
   └── 显示 InGameScreen
```

### 5.2 游戏循环
```
GameManager.Update()
├── 检查游戏是否运行
├── 更新分数（基于角色 X 位置）
└── 触发 OnScoreChanged 事件

TerrainGenerator.Update()
├── 定期清理旧块
└── 生成新块

Character.Update()
├── 检查是否掉落
├── 处理输入
├── 移动和跳跃
└── 更新动画参数
```

### 5.3 死亡流程
```
1. Character.Die()
2. IsDead.Value = true
3. 激活 Skeleton 布娃娃效果
4. GameManager.UpdateDeathEvent()
5. 等待 1.5 秒
6. GameManager.EndGame()
7. 显示 EndScreen
```

## 6. 物理系统

### 6.1 2D 物理配置
- 使用 Rigidbody2D 进行物理模拟
- 使用 Collider2D 进行碰撞检测
- 使用 Physics Materials 2D 控制摩擦和弹性

### 6.2 地面检测
GroundCheck 组件使用射线检测：
- 从角色底部发射 3 条射线（左、中、右）
- 检测 "Ground" 层和标签
- 触发 OnGrounded 事件

### 6.3 碰撞处理
- OnCollisionEnter2D / OnCollisionStay2D: 实体碰撞
- OnTriggerEnter2D: 触发器碰撞（用于收集物和水）

## 7. 动画系统

### 7.1 角色动画参数
```csharp
- Speed: float        // 速度
- VelocityX: float    // X 轴速度
- VelocityY: float    // Y 轴速度
- IsGrounded: bool    // 是否着地
- IsDead: bool        // 是否死亡
- Block: bool         // 是否格挡
- Guard: bool         // 是否防御
- Jump: trigger       // 跳跃触发器
- Roll: trigger       // 翻滚触发器
```

### 7.2 UI 动画
- 屏幕使用 Animator 控制显示/隐藏动画
- "Open" 布尔参数控制动画状态

## 8. 存档系统

使用 SaveGameFree 库进行数据持久化：
```csharp
SaveGame.Save<int>("coin", value)
SaveGame.Save<float>("lastScore", value)
SaveGame.Save<float>("highScore", value)
SaveGame.Save<bool>("audioEnabled", value)

SaveGame.Load<int>("coin")
SaveGame.Load<float>("lastScore")
SaveGame.Load<float>("highScore")
SaveGame.Load<bool>("audioEnabled")
```

## 9. 输入系统

使用 Unity CrossPlatformInput：
```csharp
CrossPlatformInputManager.GetAxis("Horizontal")  // 水平移动
CrossPlatformInputManager.GetButtonDown("Jump")  // 跳跃
CrossPlatformInputManager.GetButtonDown("Guard") // 防御
CrossPlatformInputManager.GetButtonDown("Fire")  // 攻击
Input.GetButtonDown("Roll")                      // 翻滚
Input.GetButtonDown("Cancel")                    // 暂停
```

## 10. 性能优化

### 10.1 对象池化
- 地形块动态创建和销毁
- 超出范围的块被销毁以节省内存

### 10.2 视差背景
- 多层背景以不同速度移动
- 基于相机移动的回调系统

### 10.3 粒子系统
- 奔跑粒子
- 跳跃粒子
- 水花粒子
- 血液粒子
- 金币收集粒子

## 11. 总结

RedRunner 是一个结构清晰、设计良好的 Unity 2D 游戏项目。它采用了：
- 单例模式管理全局系统
- 组件化设计实现功能模块化
- 观察者模式实现松耦合通信
- 抽象类和继承实现代码复用
- 程序化生成实现无尽关卡

这些设计模式和架构决策使得代码易于理解和维护，也为重构到 Galacean 引擎提供了清晰的蓝图。
