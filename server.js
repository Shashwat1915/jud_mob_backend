const express = require('express');
const cors = require('cors');
require('dotenv').config();
const Groq = require('groq-sdk');

const app = express();
// --- THIS IS THE FIX ---
// Use the port provided by the deployment environment (like Render),
// or default to 3000 for local development.
const port = process.env.PORT || 3000;
// ----------------------

app.use(cors());
app.use(express.json());

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// Helper function to make API calls to Groq
const getGroqReply = async (systemContent, userContent) => {
    const completion = await groq.chat.completions.create({
        messages: [
            { role: "system", content: systemContent },
            { role: "user", content: userContent },
        ],
        model: "llama-3.1-8b-instant",
    });
    return completion.choices[0]?.message?.content || "Sorry, I couldn't get a response.";
};

// --- CHATBOT ENDPOINT ---
app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });
    const systemPrompt = `You are JudicIO, a helpful AI legal assistant. Provide clear answers. Always start with the disclaimer: "Disclaimer: I am an AI assistant and this is not legal advice. Please consult with a qualified attorney."`;
    const reply = await getGroqReply(systemPrompt, message);
    res.json({ reply });
  } catch (error) {
    console.error("Error in /chat:", error);
    res.status(500).json({ error: 'Failed to get a response.' });
  }
});

// --- DOCUMENT ANALYZER ENDPOINT ---
app.post('/analyze', async (req, res) => {
    try {
        const { documentText } = req.body;
        if (!documentText) return res.status(400).json({ error: 'Document text is required' });
        const systemPrompt = "You are a legal document analysis expert. Analyze the following text and provide a concise summary, identify key clauses, and list any potential areas of concern. Format your response clearly with headings.";
        const userPrompt = `Please analyze this document:\n\n${documentText}`;
        const reply = await getGroqReply(systemPrompt, userPrompt);
        res.json({ analysis: reply });
    } catch (error) {
        console.error("Error in /analyze:", error);
        res.status(500).json({ error: 'Failed to analyze document.' });
    }
});

// --- CASE PREDICTOR ENDPOINT ---
app.post('/predict', async (req, res) => {
    try {
        const { caseFacts } = req.body;
        if (!caseFacts) return res.status(400).json({ error: 'Case facts are required' });
        const systemPrompt = `You are a legal analyst AI. Based on the provided facts, predict the likely outcome. Provide a percentage probability and a brief, well- reasoned explanation based on general legal principles. Start with the disclaimer: "This is a predictive analysis, not a guarantee, and does not constitute legal advice."`;
        const userPrompt = `Case Facts:\n\n${caseFacts}`;
        const reply = await getGroqReply(systemPrompt, userPrompt);
        res.json({ prediction: reply });
    } catch (error) {
        console.error("Error in /predict:", error);
        res.status(500).json({ error: 'Failed to predict outcome.' });
    }
});

// --- ARGUMENT GENERATOR ENDPOINT ---
app.post('/generate-argument', async (req, res) => {
    try {
        const { caseTopic } = req.body;
        if (!caseTopic) return res.status(400).json({ error: 'Case topic is required' });
        const systemPrompt = `You are a legal debate assistant. Generate a structured legal argument (for or against) the provided topic. Include an introduction, key points with supporting reasoning, and a conclusion. Start with the disclaimer: "This is a generated argument for educational purposes and is not legal advice."`;
        const userPrompt = `Generate an argument for the topic: "${caseTopic}"`;
        const reply = await getGroqReply(systemPrompt, userPrompt);
        res.json({ argument: reply });
    } catch (error) {
        console.error("Error in /generate-argument:", error);
        res.status(500).json({ error: 'Failed to generate argument.' });
    }
});

// --- CASE FLOW VISUALIZER ENDPOINT ---
app.post('/visualize-caseflow', async (req, res) => {
    try {
        const { caseType } = req.body;
        if (!caseType) return res.status(400).json({ error: 'Case type is required' });
        const systemPrompt = `You are a legal process expert. Generate a JSON array of the typical steps for a legal case. Each object in the array must have three keys: "icon" (a relevant Ionicons name from the list: 'document-attach-outline', 'reader-outline', 'search-circle-outline', 'chatbox-ellipses-outline', 'gavel-outline', 'checkmark-done-circle-outline', 'arrow-up-circle-outline'), "title" (a string), and "description" (a string). Do not output any text other than the raw JSON array.`;
        const userPrompt = `Case Type: "${caseType}"`;
        const reply = await getGroqReply(systemPrompt, userPrompt);
        const steps = JSON.parse(reply);
        res.json({ steps });
    } catch (error) {
        console.error("Error in /visualize-caseflow:", error);
        res.status(500).json({ error: 'Failed to visualize case flow.' });
    }
});

// --- THIS IS THE SECOND FIX ---
// The console log is updated to use the dynamic 'port' variable.
app.listen(port, () => {
  console.log(`JudicIO backend listening on port ${port}`);
});
// -----------------------------

