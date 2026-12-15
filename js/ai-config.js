// Local server default. For a separately deployed HTTPS backend, set endpoint to its origin + /api/ai.
// Never place an OpenAI API key in this file.
window.MC_AI_CONFIG = Object.freeze({endpoint:['localhost','127.0.0.1'].includes(location.hostname)?'/api/ai':'https://mission-control-bc1b.onrender.com/api/ai', timeoutMs:100000, wakeTimeoutMs:80000});
