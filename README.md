# 画中仙 Hanfu 项目说明

本项目包含一个最小可用的 Spring Boot 后端与静态前端页面（登录/注册、首页、款式页、购物车），实现前后端分离。图片以静态资源方式提供（后端 `/img/**` 路径），前端页面直接引用。

## 功能概览

- 用户注册与登录（最小化实现）：
  - 支持用户名或邮箱登录，密码使用 BCrypt 存储
  - 后端不启用复杂鉴权/授权逻辑，登陆成功返回占位 token（dummy-token）以兼容前端
- 静态图片服务：
  - Spring Boot 直接将 `resources/static/img/` 映射为 `/img/**`
  - 前端轮播图与商品/展示图可直接通过 `http://localhost:8080/img/<文件名>` 访问
- 前端页面：
  - 首页 `index.html`：导航栏、轮播图、关于、汉服介绍（图片画廊）
  - 款式页 `styles.html`：静态商品卡片
  - 购物车 `cart.html`
  - 登录状态显示统一由 `js/auth.js` 管理（基于 localStorage）

## 项目结构

```text
D:\毕业设计
├─ huazhongxian                 # 前端（静态页面）
│  ├─ index.html
│  ├─ styles.html
│  ├─ cart.html
│  ├─ js\auth.js
│  ├─ css\navar.css
│  └─ images\                   # 前端本地示例图片（可选）
└─ Java_huazhongxian\untitled   # 后端（Spring Boot）
   ├─ pom.xml
   └─ src\main\java\com\huazhongxian\hanfubackend
      ├─ HanfuBackendApplication.java
      ├─ config\
      │  ├─ SecurityConfig.java        # 放开所有请求，关闭复杂鉴权
      │  └─ WebConfig.java             # 静态资源映射 /img/** → classpath:/static/img/
      ├─ controller\AuthController.java
      ├─ dto\{LoginRequest, RegisterRequest, AuthResponse}.java
      ├─ entity\{User, UserRole}.java
      ├─ repository\UserRepository.java
      └─ service\UserService.java
```

> 说明：为简化 MVP，原先的图片数据库与对应 Controller/Repository 已移除，改为静态资源直出。

## 环境要求

- JDK 17（建议）
- Maven 3.8+
- Node/包管理器可选（前端为纯静态文件，可直接用浏览器打开或用任意静态服务器）
- 数据库：仅用于用户表（已通过 JPA 管理）；如无外部数据库，H2 或本地 MySQL 均可按需配置

## 后端运行

1) 进入后端目录：

```bash
cd Java_huazhongxian/untitled
mvn spring-boot:run
```

2) 启动成功后，后端监听：`http://localhost:8080`

3) 静态图片访问：

```text
http://localhost:8080/img/3.jpeg
http://localhost:8080/img/4.jpg
http://localhost:8080/img/7.jpg
http://localhost:8080/img/10.jpg
...（将图片放入后端 resources/static/img/ 目录即可被访问）
```

### 后端配置要点

- `SecurityConfig.java`
  - 放开所有请求：`.anyRequest().permitAll()`
  - 关闭方法级安全：`@EnableMethodSecurity(prePostEnabled = false)`
- `WebConfig.java`
  - `addResourceHandlers` 将 `/img/**` 映射到 `classpath:/static/img/`
- 用户密码使用 `BCryptPasswordEncoder` 存储与校验

### API 列表（最小化）

- 注册：`POST /api/auth/register`
  - Body: `{ username, email, password, nickname, phone }`
  - 成功返回：`{ success: true, message: "注册成功" }`
- 登录：`POST /api/auth/login`
  - Body: `{ usernameOrEmail, password }`
  - 成功返回：

```json
{
  "success": true,
  "data": {
    "token": "dummy-token",
    "username": "...",
    "email": "..."
  },
  "message": "登录成功"
}
```

> 说明：为前端兼容，返回 `dummy-token`。未启用 JWT 校验。

## 前端使用

前端位于 `huazhongxian/`，可直接用浏览器打开 `index.html` 预览；或使用任意静态服务器（如 `npx serve`、`python -m http.server` 等）托管该目录。

### 页面说明

- 导航栏：使用 `container-fluid`，`css/navar.css` 提供统一样式，`logo-text` 字体加粗放大。
- 首页轮播图：直接引用后端静态路径（示例）`http://localhost:8080/img/3.jpeg, 4.jpg, 7.jpg, 10.jpg`。
- 汉服介绍画廊：采用 CSS Grid 布局，桌面端 4 列，间距加大；图片使用等比例显示与适度裁剪（`object-fit: cover`）。
- 登录状态：`js/auth.js` 读取 `localStorage` 展示当前用户信息，在 `index.html / styles.html / cart.html` 三页保持一致。

> 注意：当前画廊部分的图片既可以使用前端目录下的 `huazhongxian/images`，也可以将图片复制到后端 `resources/static/img/` 后按 `/img/**` 路径引用。两种方式均可，根据实际部署选择其一保持一致。

## 将图片放入后端静态目录

1) 在后端创建目录（若不存在）：`src/main/resources/static/img/`

2) 将前端 `huazhongxian/images/` 中需要的图片复制到该目录。

3) 前端引用路径改为：`http://localhost:8080/img/<文件名>`。

## 开发小贴士

- 若需要真正的 JWT 登录态，可在后续恢复 `JwtAuthenticationFilter` 并在 `SecurityConfig` 中挂载。
- 若切换数据库，请在 `src/main/resources/application.properties` 中更新数据源配置。
- 为保证跨页用户信息一致，前端请始终通过 `auth.js` 读写 `localStorage`。

## 常见问题排查

- 导航栏样式不生效：
  - 确认 `css/navar.css` 引入路径无误，且文件不包含 `<style>` 标签（应为纯 CSS）。
- 轮播图/图片无法显示：
  - 若走后端静态路径，确认后端已启动、图片存在 `resources/static/img/` 中、URL 正确。
  - 若走前端相对路径，确认图片位于 `huazhongxian/images/` 且相对路径正确。
- 登录成功但其他页面未显示用户：
  - 确认三页均已引入 `js/auth.js`，且从 `localStorage` 读取用户信息。

## 运行示例

1) 启动后端：

```bash
cd Java_huazhongxian/untitled
mvn spring-boot:run
```

2) 打开前端：

```bash
# 方式一：直接双击 huazhongxian/index.html

# 方式二：使用静态服务器
cd huazhongxian
npx serve .   # 或 python -m http.server 8081
```

3) 访问：

- 首页：`http://localhost:3000`（取决于你的静态服务器端口）或直接本地文件
- 静态图片：`http://localhost:8080/img/3.jpeg` 等

---

如需进一步集成真实鉴权、数据库迁移、部署脚本等，请告知你的目标与环境，我会基于当前 MVP 继续完善。


