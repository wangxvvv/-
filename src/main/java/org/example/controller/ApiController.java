package org.example.controller;

import org.example.model.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

import static java.sql.DriverManager.println;

@RestController
@RequestMapping("/api")
public class ApiController {

    @GetMapping("/test")
    public ApiResponse<Map<String, Object>> test() {
        Map<String, Object> data = new HashMap<>();
        data.put("timestamp", System.currentTimeMillis());
        data.put("type", "GET");
        return ApiResponse.success("测试接口调用成功", data);
    }

    @PostMapping("/test")
    public ApiResponse<Map<String, Object>> testPost(@RequestBody(required = false) Map<String, Object> body) {
        System.out.println("body:"+body);
        Map<String, Object> data = new HashMap<>();
        data.put("timestamp", System.currentTimeMillis());
        data.put("type", "POST");
        data.put("receivedData", body);
        return ApiResponse.success("POST请求测试成功", data);
    }
}
