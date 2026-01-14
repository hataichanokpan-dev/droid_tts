package com.robot.tts;

import android.content.Context;
import android.util.Log;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import org.nanohttpd.nanohttpd.NanoHTTPD;

import java.io.IOException;
import java.util.Map;

/**
 * HttpServerModule - React Native Native Module for HTTP Server
 *
 * Provides REST API server using NanoHTTPD to receive Thai text commands
 */
public class HttpServerModule extends ReactContextBaseJavaModule {

    private static final String TAG = "HttpServerModule";
    private static final String MODULE_NAME = "HttpServerModule";
    private static final int DEFAULT_PORT = 8080;

    private ReactApplicationContext reactContext;
    private HttpServer server;
    private int port = DEFAULT_PORT;
    private boolean isRunning = false;

    public HttpServerModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return MODULE_NAME;
    }

    /**
     * Start the HTTP server
     */
    @ReactMethod
    public void start(int port, Promise promise) {
        if (isRunning) {
            promise.reject("SERVER_ALREADY_RUNNING", "Server is already running on port " + this.port);
            return;
        }

        this.port = port > 0 ? port : DEFAULT_PORT;

        try {
            server = new HttpServer(this.port);
            server.start();

            isRunning = true;
            Log.i(TAG, "HTTP Server started on port " + this.port);

            WritableMap response = Arguments.createMap();
            response.putBoolean("success", true);
            response.putString("message", "Server started");
            response.putInt("port", this.port);
            response.putString("url", "http://0.0.0.0:" + this.port);

            promise.resolve(response);

        } catch (IOException e) {
            Log.e(TAG, "Failed to start server: " + e.getMessage());
            promise.reject("START_FAILED", "Failed to start server: " + e.getMessage());
        }
    }

    /**
     * Stop the HTTP server
     */
    @ReactMethod
    public void stop(Promise promise) {
        if (!isRunning || server == null) {
            promise.reject("SERVER_NOT_RUNNING", "Server is not running");
            return;
        }

        try {
            server.stop();
            isRunning = false;
            Log.i(TAG, "HTTP Server stopped");

            WritableMap response = Arguments.createMap();
            response.putBoolean("success", true);
            response.putString("message", "Server stopped");

            promise.resolve(response);

        } catch (Exception e) {
            Log.e(TAG, "Failed to stop server: " + e.getMessage());
            promise.reject("STOP_FAILED", "Failed to stop server: " + e.getMessage());
        }
    }

    /**
     * Check if server is running
     */
    @ReactMethod
    public void isRunning(Promise promise) {
        promise.resolve(isRunning);
    }

    /**
     * Get server status
     */
    @ReactMethod
    public void getStatus(Promise promise) {
        WritableMap status = Arguments.createMap();
        status.putBoolean("running", isRunning);
        status.putInt("port", this.port);

        if (isRunning && server != null) {
            status.putInt("requestCount", server.getRequestCount());
        }

        promise.resolve(status);
    }

    /**
     * Internal HTTP Server implementation using NanoHTTPD
     */
    private class HttpServer extends NanoHTTPD {

        private int requestCount = 0;

        public HttpServer(int port) {
            super(port);
        }

        @Override
        public Response serve(IHTTPSession session) {
            requestCount++;

            String uri = session.getUri();
            Method method = session.getMethod();

            Log.d(TAG, "Request: " + method + " " + uri);

            try {
                // Handle CORS preflight
                if (method == Method.OPTIONS) {
                    Response response = newFixedLengthResponse(Response.Status.OK, "text/plain", "");
                    response.addHeader("Access-Control-Allow-Origin", "*");
                    response.addHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
                    response.addHeader("Access-Control-Allow-Headers", "Content-Type");
                    return response;
                }

                // Health check endpoint
                if (uri.equals("/health") || uri.equals("/api/health")) {
                    return jsonResponse(200, createHealthResponse());
                }

                // Status endpoint
                if (uri.equals("/status") || uri.equals("/api/status")) {
                    return jsonResponse(200, createStatusResponse());
                }

                // Speak endpoint
                if (uri.equals("/tts") || uri.equals("/api/tts/speak")) {
                    if (method == Method.POST) {
                        return handleSpeakRequest(session);
                    } else {
                        return jsonResponse(405, createError("Method not allowed", "METHOD_NOT_ALLOWED"));
                    }
                }

                // Stop endpoint
                if (uri.equals("/stop") || uri.equals("/api/tts/stop")) {
                    if (method == Method.POST) {
                        return handleStopRequest(session);
                    } else {
                        return jsonResponse(405, createError("Method not allowed", "METHOD_NOT_ALLOWED"));
                    }
                }

                // 404 Not Found
                return jsonResponse(404, createError("Endpoint not found", "NOT_FOUND"));

            } catch (Exception e) {
                Log.e(TAG, "Error handling request: " + e.getMessage());
                return jsonResponse(500, createError("Internal server error", "INTERNAL_ERROR"));
            }
        }

        /**
         * Handle POST /tts request
         */
        private Response handleSpeakRequest(IHTTPSession session) {
            try {
                // Parse request body
                Map<String, String> body = new java.util.HashMap<>();
                session.parseBody(body);

                String postData = body.get("postData");
                if (postData == null || postData.isEmpty()) {
                    return jsonResponse(400, createError("Missing request body", "MISSING_BODY"));
                }

                // Parse JSON (simple implementation)
                String text = extractJsonValue(postData, "text");
                String rateStr = extractJsonValue(postData, "rate");
                String pitchStr = extractJsonValue(postData, "pitch");

                if (text == null || text.isEmpty()) {
                    return jsonResponse(400, createError("Missing 'text' parameter", "MISSING_TEXT"));
                }

                float rate = rateStr != null ? Float.parseFloat(rateStr) : 1.0f;
                float pitch = pitchStr != null ? Float.parseFloat(pitchStr) : 1.0f;

                // Emit event to React Native
                WritableMap params = Arguments.createMap();
                params.putString("text", text);
                params.putDouble("rate", rate);
                params.putDouble("pitch", pitch);

                reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit("onTtsRequest", params);

                Log.i(TAG, "TTS request: " + text);

                return jsonResponse(200, createSuccessResponse("Speech queued", 1));

            } catch (Exception e) {
                Log.e(TAG, "Error parsing TTS request: " + e.getMessage());
                return jsonResponse(400, createError("Invalid request: " + e.getMessage(), "INVALID_REQUEST"));
            }
        }

        /**
         * Handle POST /stop request
         */
        private Response handleStopRequest(IHTTPSession session) {
            try {
                // Emit stop event to React Native
                WritableMap params = Arguments.createMap();

                reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit("onStopRequest", params);

                return jsonResponse(200, createSuccessResponse("Speech stopped", 0));

            } catch (Exception e) {
                return jsonResponse(500, createError("Failed to stop: " + e.getMessage(), "STOP_FAILED"));
            }
        }

        /**
         * Create JSON response
         */
        private Response jsonResponse(int status, String jsonBody) {
            Response response = newFixedLengthResponse(
                    status >= 400 ? Response.Status.valueOf(status) : Response.Status.OK,
                    "application/json",
                    jsonBody
            );
            response.addHeader("Access-Control-Allow-Origin", "*");
            return response;
        }

        /**
         * Create health response JSON
         */
        private String createHealthResponse() {
            return "{\"status\":\"healthy\",\"timestamp\":\"" + System.currentTimeMillis() + "\"}";
        }

        /**
         * Create status response JSON
         */
        private String createStatusResponse() {
            return "{\"server\":\"running\",\"port\":" + port + ",\"requestCount\":" + requestCount + "}";
        }

        /**
         * Create success response JSON
         */
        private String createSuccessResponse(String message, int queueLength) {
            return "{\"success\":true,\"message\":\"" + message + "\",\"queueLength\":" + queueLength + "}";
        }

        /**
         * Create error response JSON
         */
        private String createError(String message, String code) {
            return "{\"success\":false,\"error\":\"" + message + "\",\"code\":\"" + code + "\"}";
        }

        /**
         * Extract JSON value (simple implementation)
         */
        private String extractJsonValue(String json, String key) {
            String pattern = "\"" + key + "\"\\s*:\\s*\"?([^,}\\\"]+)\"?";
            java.util.regex.Pattern p = java.util.regex.Pattern.compile(pattern);
            java.util.regex.Matcher m = p.matcher(json);
            if (m.find()) {
                return m.group(1).trim();
            }
            return null;
        }

        public int getRequestCount() {
            return requestCount;
        }
    }
}
