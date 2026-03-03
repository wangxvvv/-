## 一、项目概述

这是一个基于 **Spring Boot + Maven** 构建的轻量级 Web 示例项目，包含：

- 后端：Spring Boot REST API
- 前端：静态 HTML + JavaScript（放在 `resources/static`）
- 构建：Maven（`pom.xml`）
- 运行：内置 Tomcat（Spring Boot 默认）

整体定位更像是一个「前后端交互 Demo」，而不是一个完整的“自动化测试平台/框架”。

---

## 二、目录结构与分层

项目采用标准 Maven 目录结构，关键模块长这样：

- `src/main/java`：后端代码
  - `Main.java`：启动入口
  - `controller/`：接口控制器
  - `model/`：数据结构（统一返回体等）
  - `config/`：Web 配置（CORS、拦截器等）
- `src/main/resources`
  - `application.properties`：配置文件
  - `static/`：前端静态资源（页面、JS）
- `src/test`：测试目录（目前项目里通常是空）
- `pom.xml`：依赖与构建配置

---

## 三、核心模块职责

### 1）Main.java（启动类）

职责：

- 启动 Spring Boot 应用
- 初始化 Spring 容器
- 启动内置 Tomcat
- 自动扫描并注册 Controller、Config 等组件

典型结构：

```
@SpringBootApplication
public class Main {
    public static void main(String[] args) {
        SpringApplication.run(Main.class, args);
    }
}
```

---

### 2）ApiController.java（接口层）

职责：

- 提供 REST API
- 接收请求 / 返回 JSON
- 作为前端 `app.js` 的数据来源

典型结构（示例）：

```
@RestController
@RequestMapping("/api")
public class ApiController {
    @GetMapping("/hello")
    public ApiResponse hello() {
        return new ApiResponse("success", "Hello World");
    }
}
```

---

### 3）ApiResponse.java（统一返回体）

职责：

- 统一接口返回格式，降低前端解析成本
- 为后续扩展（`code/data/traceId` 等）打基础

典型结构（示例）：

```
public class ApiResponse {
    private String status;
    private String message;

    // getter / setter
}
```

---

### 4）WebConfig.java（Web 配置）

常见职责：

- CORS 跨域配置（如果前端/测试工具从不同域访问接口）
- 静态资源映射
- 拦截器、过滤器注册

典型 CORS 配置（示例）：

```
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("*")
                .allowedMethods("*");
    }
}
```

---

### 5）前端 static（index.html + app.js）

位置：`src/main/resources/static/`

特点：

- Spring Boot 会自动把 `static` 下的资源映射为可访问静态文件
- `index.html` 负责页面结构
- `app.js` 负责调用后端接口并渲染结果（通常用 `fetch`）

这部分决定了：该项目具备“最小可跑通的前后端交互闭环”。

---

## 四、整体架构

这是一个单体 Web Demo 的典型链路：

1. 浏览器访问页面（`index.html`）
2. 页面 JS 发起 API 请求（例如 `/api/hello`）
3. Controller 返回 JSON（`ApiResponse`）
4. 前端渲染显示

简化结构图：

```
Browser (index.html/app.js)
        |
        v
Spring Boot (Controller)
        |
        v
Response(JSON)
```

---

## 五、改造成“可用的自动化测试项目”的方向

### 方向 A：接口自动化测试框架（推荐最贴近 AutoTest）

技术组合建议：

- JUnit5 / TestNG（二选一）
- RestAssured（偏黑盒）
- 或 MockMvc（偏白盒/集成测试）
- Allure（报告）
- Maven Surefire（测试执行）

建议测试目录结构：

```
src/test/java
  ├── base/        # 基类、通用初始化
  ├── testcases/   # 用例集合
  ├── utils/       # 工具类（数据构造、断言封装）
  └── config/      # 测试环境配置
```

---

### 方向 B：接入 CI/CD

目标：提交代码后自动构建 + 自动跑测试 + 产出报告

可选：

- GitHub Actions
- Jenkins
- 产出 Allure HTML 报告并作为构建产物保存

---

## 六、结论

这个项目的本质是一个 **Spring Boot 前后端交互 Demo**，工程骨架很标准，但“自动化测试”能力目前并不成立。
