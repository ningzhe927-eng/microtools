package com.tools.microtools.controller;

import com.tools.microtools.service.ExchangeRateService;
import com.tools.microtools.service.UuidService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ToolsController {

    @Autowired
    private ExchangeRateService exchangeRateService;

    @Autowired
    private UuidService uuidService;

    /**
     * 汇率转换
     */
    @GetMapping("/exchange")
    public Map<String, Object> exchangeRate(@RequestParam String from, @RequestParam String to, @RequestParam double amount) {
        return exchangeRateService.convert(from, to, amount);
    }

    /**
     * 生成 UUID
     */
    @GetMapping("/uuid")
    public Map<String, Object> generateUuid(@RequestParam(defaultValue = "1") int count) {
        return uuidService.generate(count);
    }

    /**
     * 获取支持的货币列表
     */
    @GetMapping("/currencies")
    public Map<String, String> getCurrencies() {
        return exchangeRateService.getSupportedCurrencies();
    }
}