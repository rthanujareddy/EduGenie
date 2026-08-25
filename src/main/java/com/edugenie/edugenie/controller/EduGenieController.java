package com.edugenie.edugenie.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class EduGenieController {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=";

    // =========================
    // ASK
    // =========================

    @PostMapping("/ask")
    public String ask(@RequestBody Map<String, String> request) {

        String question = request.get("question");

        String prompt =
                "You are EduGenie, an educational AI assistant. " +
                "Answer the following question clearly and accurately. " +
                "Use simple explanations and examples when useful.\n\n" +
                "Question: " + question;

        return callGemini(prompt);
    }


    // =========================
    // EXPLAIN
    // =========================

    @PostMapping("/explain")
    public String explain(@RequestBody Map<String, String> request) {

        String topic = request.get("question");

        String prompt =
                "Explain the following educational topic clearly " +
                "for a student. Start with a simple definition, " +
                "then explain the important concepts and give examples.\n\n" +
                "Topic: " + topic;

        return callGemini(prompt);
    }


    // =========================
    // SUMMARIZE
    // =========================

    @PostMapping("/summarize")
    public String summarize(@RequestBody Map<String, String> request) {

        String material = request.get("question");

        String prompt =
                "Summarize the following educational material. " +
                "Keep the important concepts, definitions and key points. " +
                "Use clear headings and bullet points.\n\n" +
                "Material:\n" + material;

        return callGemini(prompt);
    }


    // =========================
    // LEARNING PATH
    // =========================

    @PostMapping("/learning-path")
    public String learningPath(
            @RequestBody Map<String, String> request) {

        String topic = request.get("question");

        String prompt =
                "Create a structured learning roadmap for the topic below. " +
                "Divide it into Beginner, Intermediate and Advanced levels. " +
                "For each level include important topics and study guidance.\n\n" +
                "Topic: " + topic;

        return callGemini(prompt);
    }


    // =========================
    // QUIZ
    // =========================

    @PostMapping("/quiz")
public String quiz(
        @RequestBody Map<String, String> request) {

    String topic = request.get("question");

    String prompt =
            "You are EduGenie, an educational quiz generator.\n\n" +

            "Create exactly 5 multiple-choice questions " +
            "about this topic:\n" +

            topic + "\n\n" +

            "Each question must have exactly 4 options.\n" +

            "Return ONLY a JSON array.\n" +

            "Do not write Greetings.\n" +
            "Do not write explanations.\n" +
            "Do not use Markdown.\n" +
            "Do not use code fences.\n\n" +

            "The JSON must have exactly this format:\n\n" +

            "[\n" +
            "  {\n" +
            "    \"question\": \"Question text\",\n" +
            "    \"options\": [\n" +
            "      \"Option A\",\n" +
            "      \"Option B\",\n" +
            "      \"Option C\",\n" +
            "      \"Option D\"\n" +
            "    ],\n" +
            "    \"answer\": 0\n" +
            "  }\n" +
            "]\n\n" +

            "The answer value must be 0, 1, 2, or 3 " +
            "and represents the correct option.";

    String response = callGemini(prompt);

    // Remove Markdown code fences if Gemini adds them
    response = response
            .replace("```json", "")
            .replace("```", "")
            .trim();

    // Find the JSON array
    int start = response.indexOf("[");
    int end = response.lastIndexOf("]");

    if (start >= 0 && end > start) {

        return response.substring(
                start,
                end + 1
        );
    }

    return response;
}

    // =========================
    // GEMINI API
    // =========================

    private String callGemini(String prompt) {

        String url = GEMINI_URL + apiKey;

        Map<String, Object> textPart =
                new HashMap<>();

        textPart.put("text", prompt);

        Map<String, Object> content =
                new HashMap<>();

        content.put(
                "parts",
                Collections.singletonList(textPart)
        );

        Map<String, Object> body =
                new HashMap<>();

        body.put(
                "contents",
                Collections.singletonList(content)
        );


        HttpHeaders headers =
                new HttpHeaders();

        headers.setContentType(
                MediaType.APPLICATION_JSON
        );


        HttpEntity<Map<String, Object>> entity =
                new HttpEntity<>(
                        body,
                        headers
                );


        try {

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            url,
                            HttpMethod.POST,
                            entity,
                            Map.class
                    );


            Map responseBody =
                    response.getBody();


            if (responseBody == null) {

                return "No response received from Gemini.";
            }


            List candidates =
                    (List) responseBody.get(
                            "candidates"
                    );


            if (candidates == null ||
                candidates.isEmpty()) {

                return "Gemini did not return an answer.";
            }


            Map candidate =
                    (Map) candidates.get(0);


            Map contentResponse =
                    (Map) candidate.get(
                            "content"
                    );


            List parts =
                    (List) contentResponse.get(
                            "parts"
                    );


            if (parts == null ||
                parts.isEmpty()) {

                return "Gemini returned an empty response.";
            }


            Map firstPart =
                    (Map) parts.get(0);


            return String.valueOf(
                    firstPart.get("text")
            );

        }

        catch (Exception e) {

            e.printStackTrace();

            return "Error connecting to Gemini: "
                    + e.getMessage();
        }
    }
}