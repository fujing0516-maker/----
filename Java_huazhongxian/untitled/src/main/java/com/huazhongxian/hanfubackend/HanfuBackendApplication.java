package com.huazhongxian.hanfubackend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class HanfuBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(HanfuBackendApplication.class, args);
    }
}