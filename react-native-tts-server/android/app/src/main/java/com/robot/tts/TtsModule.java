package com.robot.tts;

import android.content.Context;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.Locale;
import java.util.HashMap;
import java.util.Map;

/**
 * TtsModule - React Native Native Module for Android Text-to-Speech
 *
 * Provides bridge between React Native (TypeScript) and Android TTS API
 */
public class TtsModule extends ReactContextBaseJavaModule implements TextToSpeech.OnInitListener {

    private static final String TAG = "TtsModule";
    private static final String MODULE_NAME = "TtsModule";

    private TextToSpeech tts;
    private ReactApplicationContext reactContext;
    private boolean isInitialized = false;
    private boolean isSpeaking = false;

    public TtsModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;

        // Initialize TTS
        tts = new TextToSpeech(reactContext, this);
    }

    @Override
    public String getName() {
        return MODULE_NAME;
    }

    /**
     * TTS Initialization callback
     */
    @Override
    public void onInit(int status) {
        if (status == TextToSpeech.SUCCESS) {
            int result = tts.setLanguage(Locale.forLanguageTag("th-TH"));

            if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                Log.w(TAG, "Thai TTS not supported, trying default locale");
                tts.setLanguage(Locale.getDefault());
            }

            tts.setSpeechRate(1.0f);
            tts.setPitch(1.0f);

            // Set utterance progress listener
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override
                public void onStart(String utteranceId) {
                    isSpeaking = true;
                    emitSpeakingStatus(true);
                }

                @Override
                public void onDone(String utteranceId) {
                    isSpeaking = false;
                    emitSpeakingStatus(false);
                }

                @Override
                public void onError(String utteranceId) {
                    isSpeaking = false;
                    emitSpeakingStatus(false);
                    Log.e(TAG, "TTS Error for utterance: " + utteranceId);
                }
            });

            isInitialized = true;
            Log.i(TAG, "TTS Initialized successfully with Thai language");
        } else {
            Log.e(TAG, "TTS Initialization failed");
        }
    }

    /**
     * Speak text
     * @param text Text to speak
     * @param rate Speech rate (0.5 - 2.0)
     * @param pitch Speech pitch (0.5 - 2.0)
     * @param promise Promise for async result
     */
    @ReactMethod
    public void speak(String text, float rate, float pitch, Promise promise) {
        if (!isInitialized) {
            promise.reject("TTS_NOT_INITIALIZED", "TTS not initialized yet");
            return;
        }

        if (text == null || text.isEmpty()) {
            promise.reject("INVALID_TEXT", "Text cannot be empty");
            return;
        }

        try {
            // Set speech parameters
            tts.setSpeechRate(rate);
            tts.setPitch(pitch);

            // Set utterance ID for progress tracking
            HashMap<String, String> params = new HashMap<>();
            params.put(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, "utterance_" + System.currentTimeMillis());

            // Speak
            int result = tts.speak(text, TextToSpeech.QUEUE_ADD, params);

            if (result == TextToSpeech.SUCCESS) {
                promise.resolve(createSuccessResponse("Speech queued"));
            } else {
                promise.reject("SPEAK_FAILED", "Failed to speak text");
            }
        } catch (Exception e) {
            promise.reject("SPEAK_ERROR", e.getMessage());
        }
    }

    /**
     * Stop current speech
     */
    @ReactMethod
    public void stop(Promise promise) {
        if (!isInitialized) {
            promise.reject("TTS_NOT_INITIALIZED", "TTS not initialized");
            return;
        }

        try {
            tts.stop();
            isSpeaking = false;
            promise.resolve(createSuccessResponse("Speech stopped"));
        } catch (Exception e) {
            promise.reject("STOP_ERROR", e.getMessage());
        }
    }

    /**
     * Check if TTS is speaking
     */
    @ReactMethod
    public void isSpeaking(Promise promise) {
        promise.resolve(isSpeaking);
    }

    /**
     * Set speech rate
     */
    @ReactMethod
    public void setSpeechRate(float rate, Promise promise) {
        if (!isInitialized) {
            promise.reject("TTS_NOT_INITIALIZED", "TTS not initialized");
            return;
        }

        int result = tts.setSpeechRate(rate);
        if (result == TextToSpeech.SUCCESS) {
            promise.resolve(createSuccessResponse("Speech rate set"));
        } else {
            promise.reject("SET_RATE_FAILED", "Failed to set speech rate");
        }
    }

    /**
     * Set speech pitch
     */
    @ReactMethod
    public void setPitch(float pitch, Promise promise) {
        if (!isInitialized) {
            promise.reject("TTS_NOT_INITIALIZED", "TTS not initialized");
            return;
        }

        int result = tts.setPitch(pitch);
        if (result == TextToSpeech.SUCCESS) {
            promise.resolve(createSuccessResponse("Pitch set"));
        } else {
            promise.reject("SET_PITCH_FAILED", "Failed to set pitch");
        }
    }

    /**
     * Set language
     */
    @ReactMethod
    public void setLanguage(String languageTag, Promise promise) {
        if (!isInitialized) {
            promise.reject("TTS_NOT_INITIALIZED", "TTS not initialized");
            return;
        }

        try {
            Locale locale = Locale.forLanguageTag(languageTag);
            int result = tts.setLanguage(locale);

            if (result == TextToSpeech.LANG_AVAILABLE || result == TextToSpeech.LANG_COUNTRY_AVAILABLE) {
                promise.resolve(createSuccessResponse("Language set to " + languageTag));
            } else {
                promise.reject("LANGUAGE_NOT_AVAILABLE", "Language not available: " + languageTag);
            }
        } catch (Exception e) {
            promise.reject("SET_LANGUAGE_ERROR", e.getMessage());
        }
    }

    /**
     * Get available languages
     */
    @ReactMethod
    public void getAvailableLanguages(Promise promise) {
        // Note: getAvailableLanguages() is API 21+, but for simplicity
        // we'll return common languages
        promise.resolve(Arguments.fromJava(new String[]{"th-TH", "en-US", "ja-JP"}));
    }

    /**
     * Get TTS status
     */
    @ReactMethod
    public void getStatus(Promise promise) {
        WritableMap status = Arguments.createMap();
        status.putBoolean("initialized", isInitialized);
        status.putBoolean("speaking", isSpeaking);
        status.putString("language", "th-TH");
        status.putDouble("rate", tts.getSpeechRate());
        status.putDouble("pitch", tts.getPitch());
        promise.resolve(status);
    }

    /**
     * Cleanup when module is destroyed
     */
    @Override
    public void onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy();

        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
    }

    /**
     * Emit speaking status event to React Native
     */
    private void emitSpeakingStatus(boolean speaking) {
        WritableMap params = Arguments.createMap();
        params.putBoolean("speaking", speaking);

        reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit("onSpeakingStatusChanged", params);
    }

    /**
     * Create success response map
     */
    private WritableMap createSuccessResponse(String message) {
        WritableMap response = Arguments.createMap();
        response.putBoolean("success", true);
        response.putString("message", message);
        return response;
    }
}
