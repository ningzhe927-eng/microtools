package com.tools.microtools.service;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class UuidService {

    public Map<String, Object> generate(int count) {
        Map<String, Object> result = new LinkedHashMap<>();
        
        if (count < 1) count = 1;
        if (count > 100) count = 100; // 限制最大数量
        
        List<String> uuids = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            uuids.add(UUID.randomUUID().toString());
        }
        
        result.put("success", true);
        result.put("count", count);
        result.put("uuids", uuids);
        
        return result;
    }
}