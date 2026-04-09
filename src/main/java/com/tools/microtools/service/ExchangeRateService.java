package com.tools.microtools.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class ExchangeRateService {

    private static final Map<String, String> CURRENCIES = new LinkedHashMap<>();
    private static final Map<String, Double> RATES = new LinkedHashMap<>();

    static {
        // 支持的货币
        CURRENCIES.put("CNY", "人民币 (CNY)");
        CURRENCIES.put("USD", "美元 (USD)");
        CURRENCIES.put("EUR", "欧元 (EUR)");
        CURRENCIES.put("GBP", "英镑 (GBP)");
        CURRENCIES.put("JPY", "日元 (JPY)");
        CURRENCIES.put("KRW", "韩元 (KRW)");
        CURRENCIES.put("HKD", "港币 (HKD)");
        CURRENCIES.put("TWD", "新台币 (TWD)");
        CURRENCIES.put("SGD", "新加坡元 (SGD)");
        CURRENCIES.put("AUD", "澳元 (AUD)");
        CURRENCIES.put("CAD", "加元 (CAD)");
        CURRENCIES.put("CHF", "瑞士法郎 (CHF)");

        // 模拟汇率 (实际项目可接入 API)
        RATES.put("CNY", 1.0);
        RATES.put("USD", 7.25);
        RATES.put("EUR", 7.85);
        RATES.put("GBP", 9.15);
        RATES.put("JPY", 0.048);
        RATES.put("KRW", 0.0054);
        RATES.put("HKD", 0.93);
        RATES.put("TWD", 0.23);
        RATES.put("SGD", 5.38);
        RATES.put("AUD", 4.65);
        RATES.put("CAD", 5.28);
        RATES.put("CHF", 8.12);
    }

    public Map<String, Object> convert(String from, String to, double amount) {
        Map<String, Object> result = new LinkedHashMap<>();
        
        Double fromRate = RATES.get(from.toUpperCase());
        Double toRate = RATES.get(to.toUpperCase());

        if (fromRate == null || toRate == null) {
            result.put("success", false);
            result.put("message", "不支持的货币类型");
            return result;
        }

        // 转换为中间值 (CNY) 再转换目标货币
        double cnyAmount = amount * fromRate;
        double resultAmount = cnyAmount / toRate;

        result.put("success", true);
        result.put("from", from);
        result.put("to", to);
        result.put("amount", amount);
        result.put("result", Math.round(resultAmount * 100.0) / 100.0);
        result.put("rate", Math.round((toRate / fromRate) * 10000.0) / 10000.0);

        return result;
    }

    public Map<String, String> getSupportedCurrencies() {
        return CURRENCIES;
    }
}