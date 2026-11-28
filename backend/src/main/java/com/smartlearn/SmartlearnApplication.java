package com.smartlearn;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@org.springframework.cache.annotation.EnableCaching
public class SmartlearnApplication {

	public static void main(String[] args) {
		SpringApplication.run(SmartlearnApplication.class, args);
	}

}
